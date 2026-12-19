# Authentication Deep Dive

Multi-workspace routing, JWT lifecycle, BCrypt hashing, password expiry enforcement, account lockout, 2FA TOTP, external OAuth, OTP system, impersonation, SSO suspension gate, and session management.

This page dives deep into every authentication mechanism in SCRIPE — from multi-workspace login routing and JWT token issuance, through BCrypt password hashing, password expiry enforcement, and account lockout, to TOTP-based two-factor authentication, external OAuth providers, OTP codes, admin impersonation, SSO tenant suspension gates, and session management.

## Multi-Workspace Login Routing

When an admin logs in from the platform domain without a pre-resolved tenant, the login handler executes a 3-case routing algorithm: Case A (tenant-scoped login with a provided tenantId), Case A' (explicit platform admin selection via the isPlatformAdmin flag — bypasses workspace discovery entirely), and Case B (workspace discovery — searches all tenants by email, returns a workspace picker if multiple matches are found). The isPlatformAdmin flag was introduced to prevent an infinite loop where selecting 'Platform Administration' from the workspace picker would re-trigger discovery.

**Multi-Workspace Login Routing**

```mermaid
graph TD
    login(["POST /auth/login"])
    route(["Route Decision"])
    %% route: Inspect tenantId & isPlatformAdmin
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId present → strict isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin=true → TenantId=null lookup
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → search all tenants
    found0["0 Matches"]
    %% found0: Invalid credentials
    found1(["1 Match"])
    %% found1: Direct auth for that tenant
    foundN(["N Matches"])
    %% foundN: Return workspace list
    picker(["Workspace Picker (Frontend)"])
    relogin(["Re-login with tenantId"])
    auth(["Authenticate"])
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> auth
    caseAp --> auth
    caseB -->|"no results"| found0
    caseB -->|"exact one"| found1
    caseB -->|"multiple"| foundN
    found1 --> auth
    foundN --> picker
    picker --> relogin
    relogin -.-> caseA
```

| Flag | Type | Purpose |
| --- | --- | --- |
| tenantId | string? | Encrypted tenant ID from workspace selection or domain resolution. Triggers Case A. |
| isPlatformAdmin | boolean | Set to true when user selects 'Platform Administration' workspace. Triggers Case A' to prevent infinite discovery loop. |

> [!TIP]
> The isPlatformAdmin flag is set by the frontend when the user explicitly selects 'Platform Administration' from the workspace picker. This flag signals the backend to look up the admin with TenantId = null (platform-level) instead of running workspace discovery again.

## JWT Token Lifecycle

Access tokens default to 30 minutes (Jwt:ExpiryMinutes / SessionPolicyDto) signed with HMAC-SHA256 and carry jti + scripe_iat_ms for monotonic revocation checks (revokedAt + 5ms). Refresh tokens rotate once inside HttpOnly cookies ({CookiePrefix}_refresh_token) under AbsoluteExpiresAt bounds (24h, >=30d StaySignedIn, 8h impersonation).

**JWT Token Lifecycle**

```mermaid
graph LR
    login(["POST /auth/login"])
    validate{{"Validate Credentials"}}
    %% validate: BCrypt verify + account checks
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    issue(["Issue Token Pair"])
    %% issue: Access (15min) + Refresh (7d)
    use(["API Requests"])
    %% use: Bearer token in Authorization header
    expire["Access Token Expires"]
    refresh(["POST /auth/refresh"])
    reissue(["New Token Pair"])
    %% reissue: Old refresh token revoked
    logout["POST /auth/logout"]
    %% logout: Revoke all tokens
    login --> validate
    validate --> pwExpiry
    pwExpiry -->|"not expired"| issue
    issue --> use
    use -->|"after 15min"| expire
    expire --> refresh
    refresh --> reissue
    reissue -.->|"continue"| use
    use --> logout
```

### JWT Token Structure

<!-- Access Token Payload (JwtService.cs — Decoded) -->
```json
{
  "jti": "c9f1a4d2b8e74f0192b3a4c5d6e7f809",
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name": "admin",
  "admin": "true",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "hierarchy_path": "/f8e7d6c5-b4a3-2190-fedc-ba0987654321/",
  "mcp": "false",
  "mfa_enroll": "false",
  "imp": null,
  "iat": 1795435200,
  "scripe_iat_ms": 1795435200412,
  "exp": 1795437000,
  "iss": "SCRIPE",
  "aud": "SCRIPE"
}
```

| Claim | Purpose | Set By |
| --- | --- | --- |
| jti | Unique token ID (Guid "N") for CSRF binding & Redis revocation denylist | JwtService |
| nameidentifier (sub) | Principal ID (AdminId or UserId Guid) | JwtService |
| name | Username | JwtService |
| admin | "true" for Admin, "false" for End User | JwtService |
| tenantId / hierarchy_path | Owning tenant context and materialized hierarchy | JwtService |
| mcp / mfa_enroll | Triggers MustChangePasswordMiddleware then RequireMfaEnrollmentMiddleware | JwtService |
| imp | Original impersonator AdminId checked fail-closed against revocation cache | ImpersonateCommand |
| scripe_iat_ms / exp | Millisecond issuance cutoff (revokedAt + 5ms) and 30m default expiry (Jwt:ExpiryMinutes) | JwtService |

## $s2$ SHA-256 Pre-Hash + BCrypt Password Hashing

Passwords are hashed with a versioned SHA-256 Base64 pre-hash ($s2$ prefix) followed by BCrypt (work factor 12), eliminating 72-byte and NUL truncation while retaining backward compatibility with legacy $2a$/$2b$/$2y$ hashes. Password mutations also enforce PasswordHistory (default 5 previous hashes) and an 8,616-entry breached password denylist.

<!-- Identity.Infrastructure/Services/PasswordHasher.cs -->
```csharp
// Versioned SHA-256 Base64 pre-hash ($s2$) + BCrypt (work factor 12)
// Eliminates silent 72-byte / NUL-byte BCrypt truncation while retaining $2a$/$2b$/$2y$ verify compatibility
private const int WorkFactor = 12;
private const string PreHashPrefix = "$s2$";

public string Hash(string password)
{
    var digest = Convert.ToBase64String(SHA256.HashData(Encoding.UTF8.GetBytes(password)));
    return string.Concat(PreHashPrefix, BCrypt.Net.BCrypt.HashPassword(digest, WorkFactor));
}

public bool Verify(string password, string hash) =>
    hash.StartsWith(PreHashPrefix, StringComparison.Ordinal)
        ? BCrypt.Net.BCrypt.Verify(PreHash(password), hash[PreHashPrefix.Length..])
        : BCrypt.Net.BCrypt.Verify(password, hash);
```

| Control | Default / Scope | Enforcement Point |
| --- | --- | --- |
| Hash Scheme | $s2$ SHA-256 Base64 pre-hash + BCrypt wf 12 | PasswordHasher.cs (all password writes) |
| Password History | 5 previous hashes (configurable 0–24) | PasswordHistory table via IPermission/IPasswordMutationService |
| Breached Denylist | 8,616 NFKC-normalized entries + repeated-char check | BreachedPasswordChecker.cs (CheckBreachedPasswords = true) |
| Context Identifiers | Rejects email local-part, username, name, tenant code, 'scripe' | BreachedPasswordChecker.ContainsContextIdentifier |
| Complexity Bounds | 8–128 chars, Upper=true, Digit=true, Lower/Special configurable | ITenantPasswordValidator + PasswordValidationService |

## Account Lockout

After 5 consecutive failed login or 2FA attempts (TenantSettings.LoginLockoutThreshold, bounded by Identity.Login.MaxAttempts), the account is locked for 15 minutes (TenantSettings.LoginLockoutMinutes). The counter resets on successful verification, and admins can manually unlock accounts.

**Account Lockout Flow**

```mermaid
graph TD
    attempt(["Login / 2FA Attempt"])
    check(["Check LockoutEnd > UtcNow"])
    locked["Account Locked"]
    %% locked: Return AUTH_ACCOUNT_LOCKED (423)
    verify{{"Verify Credential ($s2$ / TOTP)"}}
    fail["Invalid Credential"]
    %% fail: Increment FailedLoginAttempts
    threshold{{"Attempts >= Effective MaxAttempts (default 5)?"}}
    lock["Lock Account (default 15 min)"]
    success(["Verification Success"])
    %% success: ResetFailedAttempts()
    attempt --> check
    check -->|"is locked"| locked
    check -->|"not locked"| verify
    verify -->|"wrong"| fail
    verify -->|"correct"| success
    fail --> threshold
    threshold -->|"yes"| lock
    threshold -.->|"no"| attempt
```

| Setting | Default Value | Resolution Source |
| --- | --- | --- |
| LoginLockoutThreshold | 5 failed attempts | TenantSettings / Security:MaxFailedAttempts clamped by Identity.Login.MaxAttempts |
| LoginLockoutMinutes | 15 minutes | TenantSettings / Security:LockoutMinutes via ISecurityPolicyService |
| Lockout on First Failure | No | — |
| Reset Counter on Success | Yes (automatic) | — |
| Admin Can Unlock | Yes (POST /api/v1/admins/{id}/unlock) | — |

## Two-Factor Authentication (TOTP)

SCRIPE supports TOTP-based 2FA compatible with Google Authenticator, Authy, and Microsoft Authenticator. When enabled, login returns a single-use twoFactorPendingToken instead of JWTs until verified; accounts with TenantSettings.Require2FA = true receive mfa_enroll=true and must enroll before general access.

**2FA Setup & Verification Flow**

```mermaid
graph TD
    enable(["POST /auth/2fa/enable"])
    %% enable: Generate TOTP secret + QR code
    qr(["Display QR Code"])
    %% qr: User scans with authenticator app
    confirm{{"POST /auth/2fa/confirm"}}
    %% confirm: User enters 6-digit code to verify setup
    backup(["Generate Backup Codes"])
    %% backup: 10 one-time-use recovery codes
    active(["2FA Active"])
    login(["Login Attempt"])
    verify{{"POST /auth/2fa/verify"}}
    %% verify: Enter TOTP code or backup code
    granted(["Access Granted"])
    enable --> qr
    qr --> confirm
    confirm --> backup
    backup --> active
    login -->|"if 2FA enabled"| verify
    verify -->|"valid code"| granted
```

<!-- TfaService — TOTP Implementation -->
<!-- highlight lines: 3, 4, 5, 6, 27, 28, 29, 30 -->
```csharp
public class TfaService : ITfaService
{
    private const int SecretLength = 20;     // 160-bit secret
    private const int CodeLength = 6;        // 6-digit TOTP
    private const int TimeStep = 30;         // 30-second window
    private const int BackupCodeCount = 10;  // 10 backup codes

    public TfaSetupResult EnableTfa(string userId)
    {
        // 1. Generate random secret
        var secretBytes = RandomNumberGenerator.GetBytes(SecretLength);
        var secret = Base32Encoding.ToString(secretBytes);

        // 2. Generate QR code URI (otpauth:// format)
        var uri = $"otpauth://totp/SCRIPE:{userId}?secret={secret}&issuer=SCRIPE";

        // 3. Generate backup codes
        var backupCodes = Enumerable.Range(0, BackupCodeCount)
            .Select(_ => GenerateBackupCode())
            .ToList();

        return new TfaSetupResult(secret, uri, backupCodes);
    }

    public bool VerifyCode(string secret, string code)
    {
        // Validate TOTP with ±1 time step tolerance
        var totp = new Totp(Base32Encoding.ToBytes(secret),
            step: TimeStep, totpSize: CodeLength);

        return totp.VerifyTotp(code, out _, new VerificationWindow(1, 1));
    }

    private static string GenerateBackupCode()
        => $"{Random.Shared.Next(10000000, 99999999)}"; // 8-digit
}
```

## Password Expiry Enforcement

After credentials are validated and lockout checks pass, the login handler invokes ITenantPasswordValidator.IsPasswordExpiredAsync to check if the admin's password has exceeded the tenant's configured PasswordExpiryDays. If expired, the TokenResponse includes MustChangePassword = true, which forces the frontend to redirect the admin to the change-password page before granting dashboard access. This check uses the admin's PasswordLastChanged field against the tenant's security policy.

| Check | Source | Outcome |
| --- | --- | --- |
| PasswordExpiryDays > 0 | TenantSettings | Feature enabled for tenant |
| PasswordLastChanged + ExpiryDays < Now | Admin entity | Password is expired |
| MustChangePassword = true | TokenResponse | Frontend forces redirect to change-password |

> [!NOTE]
> Password expiry is a per-tenant setting configured via TenantSettings.PasswordExpiryDays. A value of 0 disables expiry entirely. When the feature is active, the ITenantPasswordValidator computes (PasswordLastChanged + ExpiryDays) and compares it to DateTime.UtcNow. The admin is never locked out — they receive a valid JWT but with the MustChangePassword flag set, which the frontend enforces as a redirect.

## External Authentication (OAuth)

SCRIPE integrates with Google, Facebook, Apple, and Microsoft OAuth providers. External tokens are validated server-side before creating or linking local accounts.

| Provider | Auth Type | Token Validation | Config Key |
| --- | --- | --- | --- |
| Google | OAuth 2.0 / OpenID Connect | Google TokenInfo API | ExternalAuth:Google:ClientId |
| Facebook | OAuth 2.0 | Facebook Graph API /me | ExternalAuth:Facebook:AppId |
| Apple | Sign in with Apple | Apple public keys + JWT | ExternalAuth:Apple:ServiceId |
| Microsoft | OAuth 2.0 / MSAL | Microsoft Graph API | ExternalAuth:Microsoft:ClientId |

<!-- ExternalAuthService — Provider Validation -->
```csharp
public class ExternalAuthService : IExternalAuthService
{
    public async Task<ExternalUserInfo?> ValidateTokenAsync(
        string provider, string token)
    {
        return provider.ToLower() switch
        {
            "google" => await ValidateGoogleTokenAsync(token),
            "facebook" => await ValidateFacebookTokenAsync(token),
            "apple" => await ValidateAppleTokenAsync(token),
            "microsoft" => await ValidateMicrosoftTokenAsync(token),
            _ => throw new ArgumentException($"Unknown provider: {provider}")
        };
    }
}

// Returned user info for account linking/creation
public record ExternalUserInfo(
    string ProviderId,     // Provider's unique user ID
    string Email,
    string? FirstName,
    string? LastName,
    string? AvatarUrl,
    string Provider        // "google", "facebook", etc.
);
```

## OTP System & Recovery Credentials

OTP codes are 6-digit cryptographically random challenges stored as keyed HMAC-SHA256 verifiers via Verification:VerifierKey (never BCrypt or plaintext), defaulting to 10-minute expiry (30-minute Production password reset) and 5 verification attempts. Multi-workspace admin password recovery issues single-use SHA-256 PasswordResetToken records without consuming the OTP until step 3 validates complexity and history.

| Credential / Flow | Crypto / Storage | Length | Expiry | Max Attempts |
| --- | --- | --- | --- | --- |
| Email & Phone OTP | HMAC-SHA256 verifier (Verification:VerifierKey) | 6 digits | 10 min (Verification:ExpirationMinutes) | 5 |
| Password Reset OTP | HMAC-SHA256 verifier + otp-scope token | 6 digits | 10 min (30 min Production) | 5 |
| Magic Link / Reset Grant | PasswordResetToken SHA-256 hex digest | 256-bit random | 10 min (30 min Production) | 5 (single-use) |
| Endpoint Throttle | Fixed Window password-reset limiter | — | 15 min window | 5 req / 15 min / IP |

<!-- OtpService & PasswordResetToken — Verifier & Atomic Consume -->
```csharp
// OTPs are NEVER stored or hashed with BCrypt or plaintext.
// OtpService binds each 6-digit code with HMAC-SHA256(Verification:VerifierKey):
//   • Normalized email (.Trim().ToLowerInvariant()) across generate/peek/consume
//   • Lookback window clamped safely against VerificationSettings.ResendWindowMinutes
//   • Step 2 (AdminVerifyResetOtp) peeks OTP without consuming it and mints a
//     single-use PasswordResetToken (Purpose = "reset-grant", MaxVerificationAttempts = 5)
//   • Step 3 (AdminResetPasswordWithOtp) validates TenantPasswordValidator + Breached + History
//     FIRST so HTTP 422 never burns the OTP, then atomically consumes grant + OtpCode
//     and revokes all active RefreshTokens inside one ExecuteInTransactionAsync unit of work.
```

## Admin Impersonation

SuperAdmins can impersonate other admins to troubleshoot issues. An impersonation token carries the target admin's claims plus an impersonator_id claim. All actions during impersonation are audited with the original admin's identity.

**Admin Impersonation Flow**

```mermaid
graph LR
    super(["SuperAdmin"])
    impersonate{{"POST /auth/admin/impersonate/{id}"}}
    check["Security, Sudo & Lockout"]
    %% check: Sudo HMAC (15m) + TwoFactorAttemptLockHelper; cannot target superior/protected admins
    token(["Issue Impersonation Token"])
    %% token: Target claims + imp claim; non-extendable 8h ceiling
    act(["Act as Target Admin"])
    stop(["POST /auth/admin/stop-impersonation"])
    restore(["Revocation Check & Restore"])
    %% restore: Fail-closed check on original & target accounts before reissue
    super --> impersonate
    impersonate --> check
    check -->|"allowed"| token
    token --> act
    act --> stop
    stop --> restore
```

> [!CAUTION]
> Impersonation is a privileged operation. The impersonator must be a SuperAdmin, cannot impersonate protected admins or admins with equal/higher roles, and all actions are logged with the impersonator's identity for accountability.

## Session Management

SCRIPE uses a stateless JWT-based session model paired with database-backed single-use rotating refresh tokens. Access tokens live strictly in client memory (never localStorage), refresh tokens ride in HttpOnly Secure SameSite=Lax cookies ({CookiePrefix}_refresh_token on platform/workspace origins or __Host-scripe_refresh_token via the custom-domain micro-relay), 2FA pending tickets expire in 5 minutes, and RevokeAllSessions revokes sibling sessions' JTIs (BlacklistSessionJtisAsync) while preserving the caller's current active session.

| Token / Control | Storage / Mechanism | Lifetime / Bounds | Rotation / Revocation |
| --- | --- | --- | --- |
| Access Token (JWT) | Client memory only (useAppStore) | 30 minutes default (Jwt:ExpiryMinutes / SessionPolicyDto) | On refresh; fail-closed against JTI denylist + scripe_iat_ms (revokedAt + 5ms) |
| Refresh Token | HttpOnly SameSite=Lax cookie ({CookiePrefix}_refresh_token or __Host-scripe_refresh_token via BFF relay) + SHA-256 DB hash | Rolling (SessionTimeoutMinutes / 7d) capped by AbsoluteExpiresAt (24h standard, >=30d StaySignedIn) | Single-use atomic rotation; RevokeAllSessions blacklists sibling JTIs while preserving caller's current session |
| 2FA Pending Token | Encrypted single-use ticket + TwoFactorAttemptLockHelper | 5 minutes | One-time redemption via Verify2FACommand / VerifyUser2FACommand |
| Impersonation Session | Access JWT (imp claim) + HttpOnly refresh cookie | 8 hours hard non-extendable cap | Cleared on /stop-impersonation; revoked automatically if target or impersonator is revoked |
| Sudo Step-Up Ticket | X-Sudo-Token / scripe_sudo_token HMAC + Distributed Lock (ISovereignSudoProtectedCommand) | 15 minutes (900s) | Bound to (AdminId, SessionIdHash, Method); FE <SudoVerificationModal /> expands 403 retry across SudoRevokedOrExpired / SudoPolicyDowngradeRefused / SudoTokenInvalid |
| Split Logout & OIDC Session | logoutScope ('app' default | 'central') in AuthLogoutScopeHelper + CookieAuthMiddleware.Relay | Preserved during silent /refresh, /sso/handoff & 'app' logout | Only explicit logoutScope: 'central' clears scr.oidc.session across auth.scripe.org |

> [!TIP]
> Workspace and custom-domain browser sessions use SameSite=Lax HttpOnly Secure refresh cookies (__Host-scripe_refresh_token on custom domains via HMAC micro-relay) so top-level cross-origin SSO redirects work cleanly while cross-site subrequests remain blocked.

### Dual-RP WebAuthn & Sudo Step-Up Governance

Under Central Federation (Authentication:CentralFederation), native admin login and WebAuthn passkeys remain locked on admin.scripe.org and *.admin.scripe.org (EnableCentralNativeAndPasskeyMigration = false) with WebAuthn:UserVerification = 'required', PasskeyAuthLimit = 12 (15m window), and 0-error --idempotent schema parity across PostgreSQL 18, SQL Server 2025, and live Oracle 21c XE (IDENTITY schema). AdminPasskey.RpId (varchar(253)) and WebAuthnChallenge.RpId enforce AllowedRpIds validation in Fido2PasskeyService, while privileged mutations decorated with ISovereignSudoProtectedCommand enforce 15-minute HMAC X-Sudo-Token verification with automatic frontend <SudoVerificationModal /> challenge-and-replay across Identity.SudoRequired, Identity.SudoRevokedOrExpired, Identity.SudoPolicyDowngradeRefused, and Identity.SudoTokenInvalid.

## SSO Tenant Suspension Gate

The ExternalLoginCommandHandler now includes a tenant suspension security gate. Before issuing a JWT after SSO/OIDC authentication, the handler checks the admin's tenant status. If the tenant is Suspended or Cancelled, the login is rejected with a localized error — preventing deactivated users from bypassing the standard login checks via SSO. This gate runs after token validation and account linking but before JWT issuance.

> [!CAUTION]
> Without this gate, SSO users could authenticate via an external IdP (e.g., Google, Azure AD) and receive a valid SCRIPE JWT even if their tenant has been suspended or cancelled. This was a critical security gap that has been remediated.

---

## See Also

- [Security Overview](../../technical-docs/22-security)
- [Data Protection](../../technical-docs/22-security)
- [API Security](../../technical-docs/22-security)
- [Authentication](../../technical-docs/03-module-identity)

