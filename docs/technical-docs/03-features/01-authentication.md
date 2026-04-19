---
title: "Authentication"
description: "Dual auth (Admin + User), JWT tokens, 2FA with backup codes, and tenant-scoped password policy."
category: "features"
order: 1
last_updated: "2026-02-20"
---

# Authentication

Dual auth (Admin + User), JWT tokens, 2FA with backup codes, and tenant-scoped password policy.

NEXORA provides a secure authentication system with JWT access tokens, refresh token rotation, optional two-factor authentication, and comprehensive rate limiting. The system supports separate Admin and User authentication flows with different JWT claims and permissions.

## Authentication Flow

**Flow Description:**

- POST /auth/login ➔ Validate Credentials + BCrypt
- Validate Credentials + BCrypt ➔ Check Lockout (5 attempts / 15 min)
- Check Lockout (5 attempts / 15 min) ➔ 2FA Required?
- 2FA Required? ➔ Issue JWT + Refresh Token
- 2FA Required? ➔ Issue Temporary 2FA Token
- Issue Temporary 2FA Token ➔ POST /auth/verify-2fa
- POST /auth/verify-2fa ➔ Issue Full JWT + Refresh Token

```mermaid
graph TD
    login["POST /auth/login"]
    validate["Validate Credentials + BCrypt"]
    lockout["Check Lockout (5 attempts / 15 min)"]
    2fa["2FA Required?"]
    no2fa["Issue JWT + Refresh Token"]
    yes2fa["Issue Temporary 2FA Token"]
    verify2fa["POST /auth/verify-2fa"]
    jwt["Issue Full JWT + Refresh Token"]
    login --> validate
    validate --> lockout
    lockout --> 2fa
    2fa --> no2fa
    2fa --> yes2fa
    yes2fa --> verify2fa
    verify2fa --> jwt
```

## JWT Token Configuration

The system uses short-lived access tokens (15 minutes) with long-lived refresh tokens (7 days). Refresh tokens are rotated on each use to prevent reuse attacks.

| Token Type | Lifetime | Storage | Rotation |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

<!-- JWT Generation -->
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

NEXORA has two separate authentication pipelines. Admin auth (AdminAuthController) issues JWTs with admin-specific claims (TenantId, IsSuperAdmin, Roles). User auth (UserAuthController) issues JWTs with user-specific claims (NationalId, Gender, Country). Each has its own login, register, and token refresh endpoints.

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
|---|---|---|---|---|
| `POST` | `/api/v1/admin-auth/login` | Username + password login | Public | `None` |
| `POST` | `/api/v1/admin-auth/refresh` | Rotate refresh token | Public | `None` |
| `POST` | `/api/v1/admin-auth/verify-2fa` | Verify TOTP code or backup code | Public | `None` |
| `POST` | `/api/v1/admin-auth/logout` | Revoke current refresh token | Public | `None` |
| `GET` | `/api/v1/admin-auth/me` | Current admin profile + roles | Public | `None` |
| `POST` | `/api/v1/admin-auth/enable-2fa` | Generate TOTP secret + QR code | Public | `None` |
| `POST` | `/api/v1/admin-auth/disable-2fa` | Disable 2FA (requires current code) | Public | `None` |
| `POST` | `/api/v1/admin-auth/regenerate-backup-codes` | Generate new set of backup codes | Public | `None` |

## User Auth Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `POST` | `/api/v1/user-auth/register` | Self-registration | Public | `None` |
| `POST` | `/api/v1/user-auth/login` | Email/phone + password login | Public | `None` |
| `POST` | `/api/v1/user-auth/refresh` | Rotate refresh token | Public | `None` |
| `POST` | `/api/v1/user-auth/logout` | Revoke current session | Public | `None` |
| `GET` | `/api/v1/user-auth/me` | Current user profile | Public | `None` |
| `POST` | `/api/v1/user-auth/verify-email` | Verify email via OTP | Public | `None` |
| `POST` | `/api/v1/user-auth/verify-phone` | Verify phone via OTP | Public | `None` |
| `POST` | `/api/v1/user-auth/forgot-password` | Send password reset OTP | Public | `None` |
| `POST` | `/api/v1/user-auth/reset-password` | Reset password with OTP | Public | `None` |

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

