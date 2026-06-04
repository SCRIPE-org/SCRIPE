# Authentication

Dual auth (Admin + User), multi-workspace routing, JWT tokens, 2FA with backup codes, password expiry enforcement, SSO suspension gate, and tenant-scoped password policy.

SCRIPE provides a secure authentication system with JWT access tokens, refresh token rotation, optional two-factor authentication, multi-workspace login discovery, password expiry enforcement, and comprehensive rate limiting. The system supports separate Admin and User authentication flows with different JWT claims and permissions.

## Authentication Flow

**Authentication Flow**

```mermaid
graph TD
    login["POST /auth/login"]
    route(["Route Decision"])
    %% route: Check tenantId & isPlatformAdmin flags
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId provided → strict domain isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin = true → direct platform auth
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → workspace discovery
    validate{{"Validate Credentials + BCrypt"}}
    lockout["Check Lockout (5 attempts / 15 min)"]
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    2fa(["2FA Required?"])
    no2fa(["Issue JWT + Refresh Token"])
    yes2fa(["Issue Temporary 2FA Token"])
    verify2fa["POST /auth/verify-2fa"]
    jwt(["Issue Full JWT + Refresh Token"])
    workspace(["Workspace Picker"])
    %% workspace: Frontend shows workspace list
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> validate
    caseAp --> validate
    caseB -->|"1 match"| validate
    caseB -->|"N matches"| workspace
    workspace -.->|"re-login with tenantId"| login
    validate --> lockout
    lockout --> pwExpiry
    pwExpiry --> 2fa
    2fa -->|"No"| no2fa
    2fa -->|"Yes"| yes2fa
    yes2fa --> verify2fa
    verify2fa --> jwt
```

## Multi-Workspace Login Discovery

When an admin logs in from the platform domain (no pre-resolved tenant), the backend executes a 3-case routing algorithm. Case A uses a provided tenantId for strict domain isolation. Case A' triggers when the isPlatformAdmin flag is set — this directly looks up the platform admin (TenantId = null) and bypasses workspace discovery entirely, preventing an infinite loop. Case B performs workspace discovery: it first checks for a platform admin, then searches all tenants by email — returning a workspace picker if multiple matches are found.

| Case | Condition | Behavior |
| --- | --- | --- |
| A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Only the admin within that exact tenant is matched. |
| A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Looks up admin with TenantId = null (platform-level). Prevents workspace picker infinite loop. |
| B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin (TenantId = null). Step 2: Search all tenants by email. 0 → invalid, 1 → direct login, N → return workspace list. |

> [!NOTE]
> The isPlatformAdmin flag was introduced to solve a critical loop: when a platform admin selected 'Platform Administration' from the workspace picker, it would re-trigger workspace discovery (since there is no tenantId for the platform). The flag now signals the backend to skip discovery and authenticate directly against the platform-level admin record.

## Password Expiry Enforcement

During login, after BCrypt verification and lockout checks, the handler invokes ITenantPasswordValidator to check if the admin's password has exceeded the tenant's PasswordExpiryDays setting. If expired, the response includes MustChangePassword = true, forcing the frontend to redirect the admin to the change-password page. The admin receives a valid JWT but cannot access the dashboard until the password is updated.

## SSO Tenant Suspension Gate

The ExternalLoginCommandHandler includes a tenant suspension security gate. After SSO token validation and account linking, the handler checks the admin's tenant status. If the tenant is Suspended or Cancelled, login is rejected with a localized error — preventing deactivated users from bypassing standard login checks via SSO providers like Google or Azure AD.

> [!WARNING]
> Without this gate, SSO users could authenticate via an external identity provider and receive a valid SCRIPE JWT even if their tenant has been suspended. All SSO login paths now enforce the same tenant status checks as the standard password login.

## JWT Token Configuration

The system uses short-lived access tokens (15 minutes) with long-lived refresh tokens (7 days). Refresh tokens are rotated on each use to prevent reuse attacks.

| Token Type | Lifetime | Storage | Rotation |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

<!-- JWT Generation -->
<!-- highlight lines: 3, 4, 5 -->
```csharp
var claims = new[]
{
    new Claim(ClaimTypes.NameIdentifier, admin.Id.ToString()),
    new Claim("TenantId", admin.TenantId.ToString()),
    new Claim("IsSuperAdmin", admin.IsSuperAdmin.ToString()),
    new Claim(ClaimTypes.Role, string.Join(",", roleNames)),
};

var token = new JwtSecurityToken(
    issuer: _config["Jwt:Issuer"],
    audience: _config["Jwt:Audience"],
    claims: claims,
    expires: DateTime.UtcNow.AddMinutes(15),
    signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
);
```

## Dual Authentication (Admin & User)

SCRIPE has two separate authentication pipelines. Admin auth (AdminAuthController) issues JWTs with admin-specific claims (TenantId, IsSuperAdmin, Roles). User auth (UserAuthController) issues JWTs with user-specific claims (NationalId, Gender, Country). Each has its own login, register, and token refresh endpoints.

| Feature | Admin Auth | User Auth |
| --- | --- | --- |
| Controller | AdminAuthController | UserAuthController |
| JWT Claims | TenantId, IsSuperAdmin, Roles | NationalId, Gender, Country |
| 2FA Support | Yes (TOTP + backup codes) | No |
| Register | Created by another admin | Self-registration (POST /user-auth/register) |
| Refresh Token | 7-day rotation | 7-day rotation |
| Rate Limiting | 5 attempts / 15 min lockout | 5 attempts / 15 min lockout |
| Session Management | Revoke individual/all sessions | Basic logout |

## Admin Entity (Security Features)

The Admin entity has several security-critical fields that control account behavior and protection.

| Field | Type | Purpose |
| --- | --- | --- |
| IsSuperAdmin | bool | System-level access, bypasses tenant scoping |
| IsProtected | bool | Cannot be deleted, deactivated, or demoted (Guardian enforced) |
| IsLastSuperAdminInTenant | bool (cached) | Safety flag  blocks deletion/deactivation if true |
| PasswordLastChanged | DateTime? | Checked against TenantSettings.PasswordExpiryDays for rotation enforcement |
| UsernameLastChanged | DateTime? | 30-day cooldown on username changes |
| TwoFactorEnabled | bool | Whether 2FA is active for this admin |
| TwoFactorSecret | string? | Secret key for TOTP generation |
| BackupCodesJson | string? | JSON array of hashed backup codes |
| LastTwoFactorCodeUsed | string? | Anti-replay: last OTP code used |
| LastTwoFactorCodeUsedAt | DateTime? | Anti-replay: timestamp of last OTP use |
| FailedLoginAttempts | int | Counter for lockout threshold |
| LockoutEnd | DateTime? | When lockout expires |

## Two-Factor Authentication (Deep)

2FA is implemented with TOTP (Time-based One-Time Password) using a per-admin TwoFactorSecret. Backup codes are hashed and stored in BackupCodesJson. Anti-replay protection ensures the same code cannot be used twice via LastTwoFactorCodeUsed and LastTwoFactorCodeUsedAt timestamps.

<!-- 2FA Anti-Replay Protection -->
<!-- highlight lines: 2, 3, 17, 25, 26 -->
```csharp
// In Verify2FA handler:
if (admin.LastTwoFactorCodeUsed == code &&
    admin.LastTwoFactorCodeUsedAt?.AddMinutes(1) > DateTime.UtcNow)
{
    // Same code used within 1 minute  replay attack!
    return Result.Failure("2FA code already used");
}

// Verify TOTP
var totp = new Totp(Base32Encoding.ToBytes(admin.TwoFactorSecret));
bool isValid = totp.VerifyTotp(code, out _);

// If backup code
if (!isValid && admin.BackupCodesJson != null)
{
    var backupCodes = JsonSerializer.Deserialize<List<string>>(admin.BackupCodesJson);
    var hashedCode = HashHelper.Sha256(code);
    if (backupCodes.Remove(hashedCode))  // One-time use
    {
        admin.BackupCodesJson = JsonSerializer.Serialize(backupCodes);
        isValid = true;
    }
}

// Record for anti-replay
admin.LastTwoFactorCodeUsed = code;
admin.LastTwoFactorCodeUsedAt = DateTime.UtcNow;
```

## Tenant-Scoped Password Policy

Password requirements are configurable per-tenant via TenantSettings. Each tenant can set minimum length, uppercase requirements, numbers, special characters, and expiry duration. The PasswordLastChanged field on the Admin entity is checked against the tenant's PasswordExpiryDays to enforce password rotation.

| Setting | Default | Description |
| --- | --- | --- |
| MinPasswordLength | 8 | Minimum characters |
| RequireUppercase | true | Must contain A-Z |
| RequireNumber | true | Must contain 0-9 |
| RequireSpecialCharacter | true | Must contain !@#$%... |
| PasswordExpiryDays | 90 | 0 = never expire |
| LockoutThreshold | 5 | Failed attempts before lockout |
| LockoutDurationMinutes | 30 | Lockout duration |
| Require2FA | false | Force 2FA for all admins in tenant |

## Admin Auth Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admin-auth/login` | [Username + password login] | Public | -- |
| `POST` | `/api/v1/admin-auth/refresh` | [Rotate refresh token] | Refresh Token | -- |
| `POST` | `/api/v1/admin-auth/verify-2fa` | [Verify TOTP code or backup code] | 2FA Token | -- |
| `POST` | `/api/v1/admin-auth/logout` | [Revoke current refresh token] | JWT | -- |
| `GET` | `/api/v1/admin-auth/me` | [Current admin profile + roles] | JWT | -- |
| `POST` | `/api/v1/admin-auth/enable-2fa` | [Generate TOTP secret + QR code] | JWT | -- |
| `POST` | `/api/v1/admin-auth/disable-2fa` | [Disable 2FA (requires current code)] | JWT | -- |
| `POST` | `/api/v1/admin-auth/regenerate-backup-codes` | [Generate new set of backup codes] | JWT | -- |
| `POST` | `/api/v1/passkeys/register-challenge` | [Generate challenge for WebAuthn credential registration] | JWT | -- |
| `POST` | `/api/v1/passkeys/register` | [Verify WebAuthn response and save passkey credentials] | JWT | -- |
| `POST` | `/api/v1/passkeys/login-challenge` | [Generate login challenge for WebAuthn assertion] | Public | -- |
| `POST` | `/api/v1/passkeys/login` | [Verify WebAuthn assertion response and login] | Public | -- |
| `POST` | `/api/v1/qr-login/session` | [Create new QR login session] | Public | -- |
| `GET` | `/api/v1/qr-login/poll/{sessionId}` | [Poll QR session status] | Public | -- |
| `POST` | `/api/v1/magic-link/send` | [Send login magic link email] | Public | -- |
| `POST` | `/api/v1/magic-link/login` | [Authenticate using magic link token] | Public | -- |
| `POST` | `/api/v1/phone-otp/send` | [Send login/verification OTP SMS] | Public | -- |
| `POST` | `/api/v1/phone-otp/login` | [Authenticate using phone OTP] | Public | -- |
| `POST` | `/api/v1/self-service-signup/tenant` | [Initiate self-service tenant signup wizard] | Public | -- |
| `POST` | `/api/v1/account-setup/setup` | [First-time administrator password setup] | Public | -- |
| `GET` | `/api/v1/auth/saml/login` | [Initiate SAML SP-initiated login] | Public | -- |
| `POST` | `/api/v1/auth/saml/acs/{providerId}` | [Assertion Consumer Service (SAML callback)] | Public | -- |
| `GET` | `/api/v1/auth/saml/metadata` | [Export SAML IdP metadata] | Public | -- |

## User Auth Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | [Self-registration] | Public | -- |
| `POST` | `/api/v1/user-auth/login` | [Email/phone + password login] | Public | -- |
| `POST` | `/api/v1/user-auth/refresh` | [Rotate refresh token] | Refresh Token | -- |
| `POST` | `/api/v1/user-auth/logout` | [Revoke current session] | JWT | -- |
| `GET` | `/api/v1/user-auth/me` | [Current user profile] | JWT | -- |
| `POST` | `/api/v1/user-auth/verify-email` | [Verify email via OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | [Verify phone via OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/forgot-password` | [Send password reset OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/reset-password` | [Reset password with OTP] | Public | -- |

## Rate Limiting

Authentication endpoints are protected by multiple rate limiting policies to prevent brute-force attacks and abuse.

| Endpoint | Policy | Limit | Window |
| --- | --- | --- | --- |
| /admin-auth/login | Login | 5 requests | 15 minutes |
| /admin-auth/refresh | Refresh | 10 requests | 1 minute |
| /admin-auth/verify-2fa | 2FA | 5 requests | 5 minutes |
| /user-auth/login | Login | 5 requests | 15 minutes |
| /user-auth/register | Register | 3 requests | 1 hour |
| /user-auth/forgot-password | ForgotPwd | 3 requests | 1 hour |

> [!WARNING]
> After 5 failed login attempts, the account is locked for 15 minutes. The lockout counter resets after a successful login. Admins can manually unlock accounts from the admin panel.

---

## See Also

- [Roles & Permissions](../../technical-docs/03-features)
- [Audit System](../../technical-docs/03-features)
- [Authentication Deep Dive](../../technical-docs/04-security)

