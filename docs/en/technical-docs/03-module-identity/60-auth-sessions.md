# Auth Sessions, Recovery Credentials & Token Management

Deep-dive into Identity authentication, recovery, and credential entities: RefreshToken, OtpCode, PasswordResetToken, PasswordHistory, QrLoginSession, WebAuthnChallenge, AdminPasskey, and ExternalLogin.

SCRIPE supports multiple concurrent authentication and recovery mechanisms in the Identity module. RefreshToken manages rotating session families, OtpCode stores keyed HMAC-SHA256 verification tags, PasswordResetToken secures magic-link and single-use reset grants across tenants without global query filters, PasswordHistory prevents credential reuse, QrLoginSession enables atomic cross-device QR login, WebAuthnChallenge and AdminPasskey power FIDO2 passkeys, and ExternalLogin links federated IdPs.

## RefreshToken Entity

RefreshToken stores a long-lived opaque token issued alongside a JWT access token. Tokens are rotated on each use — the old token is revoked with a ReplacedByToken pointer, and a new token is issued. Impersonation sessions are tracked via ImpersonatorAdminId, enabling the StopImpersonation flow to restore the original admin's session.

| Field | Type | Notes |
| --- | --- | --- |
| UserId | Guid? | FK → User. Mutually exclusive with AdminId |
| AdminId | Guid? | FK → Admin. Mutually exclusive with UserId |
| ImpersonatorAdminId | Guid? | Set when this token represents an impersonation session; points to the admin who initiated it |
| Token | string (max 500) | Opaque refresh token value — cryptographically random |
| ExpiresAt | DateTime | Hard expiry timestamp |
| RevokedAt | DateTime? | Set when the token is explicitly revoked |
| ReplacedByToken | string? (max 500) | New token value that replaced this one on rotation |
| RevokedReason | string? (max 200) | Human-readable reason for revocation |
| DeviceInfo | string? (max 500) | User-agent / device string for the session |
| IpAddress | string? (max 50) | IP address at token issuance |
| StaySignedIn | bool | Whether the user opted into extended session duration |
| IsActive | bool (computed) | true when RevokedAt == null && ExpiresAt > UtcNow |

<!-- Identity.Domain/Entities/RefreshToken.cs -->
```csharp
public class RefreshToken : AuditableEntity<Guid>
{
    public Guid? UserId { get; set; }
    public Guid? AdminId { get; set; }

    /// If set, this token represents an impersonation session.
    /// Points to the admin who initiated the impersonation.
    public Guid? ImpersonatorAdminId { get; set; }

    [MaxLength(500)]
    public string Token { get; set; } = null!;

    public DateTime ExpiresAt { get; set; }
    public DateTime? RevokedAt { get; set; }

    [MaxLength(500)]
    public string? ReplacedByToken { get; set; }

    [MaxLength(200)]
    public string? RevokedReason { get; set; }

    public bool StaySignedIn { get; set; }

    public new bool IsActive => RevokedAt == null && ExpiresAt > DateTime.UtcNow;

    public void Revoke(string reason, string? ipAddress = null, string? replacedByToken = null)
    {
        RevokedAt = DateTime.UtcNow;
        RevokedReason = reason;
        IpAddress = ipAddress;
        ReplacedByToken = replacedByToken;
    }
}
```

## OtpCode Entity

OtpCode stores time-limited one-time challenges for users and admins without persisting plaintext passcodes: the Code column holds an HMAC-SHA256 verifier computed with Verification:VerifierKey. Failed submissions increment Attempts up to MaxAttempts (default 5) before invalidation.

| Field | Type | Notes |
| --- | --- | --- |
| UserId | Guid? | FK → User. Set for user-facing OTP flows |
| AdminId | Guid? | FK → Admin. Set for admin-facing OTP flows |
| Code | string (max 10) | Keyed HMAC-SHA256 verifier tag derived with Verification:VerifierKey (never plaintext OTP) |
| Purpose | int | Enum integer: identifies the OTP purpose (email verify, password reset, phone login, etc.) |
| ExpiresAt | DateTime | OTP expiry (10 min default ExpirationMinutes / PasswordResetExpirationMinutes; 30 min Prod reset) |
| Attempts | int | Number of failed validation attempts so far |
| MaxAttempts | int (default 5) | Maximum allowed failed attempts before invalidation (Verification:MaxVerificationAttempts) |
| IsUsed | bool | Atomically set to true inside the recovery/verification transaction via ExecuteUpdateAsync |
| Email | string (max 200) | Normalized lowercase trimmed email address the OTP was sent to |

> [!NOTE]
> Never store or log plaintext OTP digits. Password reset verifies the OTP without burning it in step 2 (`AdminVerifyResetOtp`), then consumes both the ResetGrantToken and the originating OtpCode inside one `ExecuteInTransactionAsync` unit of work after password complexity, breached-denylist, and history validation succeed.

## PasswordResetToken Entity

PasswordResetToken replaces untyped cache recovery strings with durable, pre-auth multi-tenant recovery records stored without global query filters. It backs email magic links (`PurposeMagicLink`), single-use step-3 reset grants (`PurposeResetGrant`) carrying `AllowedTenantIdsJson` and `SourceCredentialId`, and OTP tenant scope bindings, enforcing a 5-attempt cap (`MaxVerificationAttempts = 5`) and atomic single-use consumption.

| Field | Type | Notes |
| --- | --- | --- |
| NormalizedEmail | string (max 256) | Lowercase trimmed email bound to the recovery credential (`[AuditRedacted]`) |
| TokenHash | string (max 64) | Unique lowercase SHA-256 hex digest of the raw magic-link or reset-grant token |
| Purpose | string (max 32) | `magic-link`, `reset-grant`, or `otp-scope` recovery tenant binding |
| ScopedTenantId | Guid? | Optional single-tenant / portal scope requested at recovery initiation |
| AllowedTenantIdsJson | string (max 4000) | JSON array of authorized tenant IDs selectable in step 3 |
| SourceCredentialId | Guid? | Originating OtpCode or PasswordResetToken ID consumed atomically with the grant |
| FailedAttempts | int (max 5) | Failed verification attempts counter (`MaxVerificationAttempts = 5`) |
| IsConsumed | bool | Atomically flipped to true inside `ExecuteInTransactionAsync` |
| ExpiresAt / ConsumedAt | DateTime / DateTime? | UTC expiry and single-use consumption timestamps |

## PasswordHistory Entity

PasswordHistory persists salted `$s2$` password digests (`SHA-256` Base64 pre-hash + BCrypt work factor 12) per `(PrincipalType, PrincipalId)` ordered by `RecordedAtUtc`. Password mutation handlers reject candidates matching the last `PasswordHistoryCount` entries (default 5, configurable 0..24 in `TenantSettings`) before hashing or saving new credentials.

| Field | Type | Notes |
| --- | --- | --- |
| PrincipalType | PasswordPrincipalType | Admin or User principal discriminator |
| PrincipalId | Guid | Owning Admin or User identifier (composite index with `RecordedAtUtc`) |
| PasswordHash | string (max 200) | Salted `$s2$` SHA-256 pre-hash + BCrypt (work factor 12) digest (`[AuditRedacted]`) |
| RecordedAtUtc | DateTime | UTC timestamp preserved for enforcing `PasswordHistoryCount` (default 5, range 0..24) |

## QrLoginSession Entity

QrLoginSession orchestrates cross-device login: a desktop browser creates a session (status = Pending) and displays a QR code containing the SessionToken. An authenticated mobile device scans the QR (Scanned), the user approves (Approved), the backend generates tokens, and the polling desktop browser consumes them (Consumed). Sessions are cleaned up by QrSessionCleanupJob after the 5-minute TTL.

| Field | Type | Notes |
| --- | --- | --- |
| SessionToken | string (max 200) | 64-byte cryptographically random token embedded in the QR code (base64url) |
| Status | QrSessionStatus | Pending → Scanned → Approved → Consumed (or Rejected / Expired) |
| InitiatorIp | string? (max 50) | IP address of the desktop browser that generated the QR |
| InitiatorUserAgent | string? (max 500) | User-Agent of the initiating browser (shown to approver for verification) |
| ApprovedByAdminId | Guid? | Admin who approved the session from their authenticated mobile device |
| ApprovedAt | DateTime? | Timestamp of mobile approval |
| AccessToken | string? (max 2000) | JWT access token generated for the desktop after approval; consumed once |
| RefreshTokenValue | string? (max 500) | Refresh token value issued for the new desktop session |
| TokenExpiresAt | DateTime? | Expiry of the issued JWT access token |
| ExpiresAt | DateTime | Session TTL — 5 minutes from creation |
| TenantId | Guid? | Optional tenant scope for the login session |
| CreatedAt | DateTime | Session creation timestamp (UTC) |

```mermaid
graph LR
    A(["Desktop: create session
(Pending)"])
    B["Display QR code"]
    C["Mobile: scan QR
(Scanned)"]
    D(["Mobile: user approves
(Approved)"])
    E(["Desktop: poll & receive tokens
(Consumed)"])
    F["Rejected / Expired"]
    A --> B
    B --> C
    C --> D
    C -->|"deny / timeout"| F
    D --> E
```

> [!WARNING]
> QR session tokens are single-use. Once Consumed or Rejected, the session cannot be reused. The desktop browser must create a new session. Never cache or re-display a QR code after its session has advanced past Pending — it provides no security value and may confuse users.

## WebAuthnChallenge Entity

WebAuthnChallenge is a short-lived (5-minute) server-side nonce generated at the start of each WebAuthn ceremony (registration or authentication). The challenge is sent to the browser, signed by the authenticator, and verified on return. IsUsed = true prevents replay attacks. Origin binding prevents cross-origin ceremony hijacking.

| Field | Type | Notes |
| --- | --- | --- |
| Challenge | string (max 200) | Cryptographically random bytes (base64url) sent to the authenticator |
| AdminId | Guid? | Admin performing the ceremony. Null during discoverable (usernameless) authentication |
| CeremonyType | string (max 20) | "registration" or "authentication" — used to match the challenge at verification |
| ExpiresAt | DateTime | 5-minute TTL from creation |
| IsUsed | bool | Marked true after ceremony completion to prevent replay |
| Origin | string? (max 200) | Origin (scheme + host) that initiated the ceremony; verified to prevent cross-origin attacks |

## AdminPasskey Entity

AdminPasskey stores a registered FIDO2/WebAuthn credential for an admin. Each admin can have multiple passkeys (Touch ID, YubiKey, Windows Hello, etc.). The SignatureCounter is incremented by the authenticator on each use — a counter that goes backwards indicates a cloned credential. IsDiscoverable = true enables true passwordless login (no username entry required).

| Field | Type | Notes |
| --- | --- | --- |
| AdminId | Guid | FK → Admin who owns this passkey |
| CredentialId | string (max 1024) | Unique credential ID from the authenticator (base64url). Used to look up the credential during authentication |
| PublicKey | string (max 2048) | COSE public key (base64url). Used to verify assertion signatures |
| SignatureCounter | uint | Incremented by the authenticator on each use. Backwards counter = cloned credential |
| Aaguid | string? (max 36) | Authenticator model identifier (e.g., YubiKey 5, iCloud Keychain). All-zeros for privacy-preserving devices |
| DeviceName | string (max 100) | User-assigned friendly name (e.g., 'MacBook Touch ID', 'YubiKey 5C NFC') |
| AttestationType | string (max 20) | Attestation type used at registration: none / indirect / direct / enterprise |
| Transports | string? (max 100) | Comma-separated transport hints: usb, nfc, ble, internal |
| LastUsedAt | DateTime? | When this passkey was last successfully used |
| IsDiscoverable | bool | true = resident credential enabling passwordless login without a username |
| RpId | string (max 253) | Bound WebAuthn Relying Party ID (Dual-RP validated via AllowedRpIds; backfilled to 'admin.scripe.org'; verified --idempotent across PostgreSQL 18, SQL Server 2025 & live Oracle 21c XE) |
| RegistrationOrigin | string? (max 255) | Validated registration ceremony origin (EnableCentralNativeAndPasskeyMigration = false; WebAuthn:UserVerification = 'required'; PasskeyAuthLimit = 12/15m) |

> [!NOTE]
> The PublicKey field stores the COSE-encoded public key (not a PEM certificate). Never confuse it with a TLS certificate. Authenticators with Aaguid all-zeros (00000000-0000-0000-0000-000000000000) are privacy-preserving — the authenticator model is deliberately not disclosed.

## ExternalLogin Entity

ExternalLogin creates a polymorphic link between an external identity (any OAuth / OIDC / SAML provider) and an Admin or User. AdminId and UserId are mutually exclusive — an external login linked to an Admin cannot authenticate a User. IdentityProviderId is null for built-in social providers (Google, Facebook, Apple, Microsoft) and set for custom OIDC/SAML providers configured per-tenant.

| Field | Type | Notes |
| --- | --- | --- |
| AdminId | Guid? | FK → Admin. Mutually exclusive with UserId |
| UserId | Guid? | FK → User. Mutually exclusive with AdminId |
| ProviderName | string (max 50) | Provider identifier: 'google', 'facebook', 'apple', 'microsoft', 'azure-ad', or an IdentityProvider.Slug for custom OIDC |
| ProviderKey | string (max 500) | The user's unique ID in the external system (the 'sub' claim in OIDC) |
| Email | string? (max 200) | Email from the external provider — used for initial account matching |
| DisplayName | string? (max 200) | Display name from the provider (for UI purposes) |
| IdentityProviderId | Guid? | FK → IdentityProvider config. Null for built-in social providers (Google, Facebook, Apple, Microsoft) |
| LinkedAt | DateTime | When this external identity was linked to the Admin/User |
| LastUsedAt | DateTime? | When this external identity was last used to authenticate |

> [!NOTE]
> The ProviderKey (the OIDC 'sub' claim) combined with ProviderName forms a globally unique external identity. Never rely on the Email field alone for matching — emails can change in external providers. Always use ProviderName + ProviderKey as the stable identity.

---

## See Also

- [Authentication](../../technical-docs/03-module-identity)
- [Enterprise SSO Architecture (Federation & Keycloak Alternative)](../../technical-docs/03-module-identity)
- [Authentication Deep Dive](../../technical-docs/03-module-identity)

