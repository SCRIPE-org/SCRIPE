# User Authentication API

User registration, email/phone verification, login, external OAuth, password reset, 2FA, and profile management.

The User Authentication API handles self-service authentication for end-users. Unlike the Admin Auth API, it includes registration, email/phone verification, external OAuth login, and password reset flows.

## Base Configuration

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/user | All regular user (client) auth endpoints base path |
| Profile Base URL | /api/v1/Users | User profile management endpoints |
| Auth Required | Partial | Login, register, external-login, verification, refresh, and password-reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), password-reset, otp-verification | Protects client-facing auth endpoints |
| Content-Type | application/json | All requests and responses use JSON format |

## Registration

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/register` | Register a new user account with email, password, and tenant. Sends verification email. | None | -- |

#### Registration Request

<!-- POST /api/v1/auth/user/register — Request Body -->
```json
{
  "username": "alicejohnson",
  "password": "SecureP@ssword1!",
  "email": "alice@example.com",
  "phoneNumber": "+1234567890",
  "tenantCode": "ACME" // Public tenant workspace code
}
```

#### Registration Response (201)

<!-- Registration Success — Response (TokenResponse) -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "", // Set as HttpOnly cookie by CookieAuthMiddleware for web clients
  "expiresAt": "2026-11-23T12:30:00Z",
  "requires2FA": false,
  "staySignedIn": false,
  "mustChangePassword": false,
  "requireMfaEnrollment": false,
  "defaultRedirectPath": "/"
}
```

## Login

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/login` | Authenticate user with email and password. Returns JWT access + refresh tokens. | None | -- |
| `POST` | `/api/v1/auth/user/login/{provider}` | Initiate SSO or OAuth2 authentication flow with an external identity provider. | None | -- |

#### Password Login

<!-- POST /api/v1/auth/user/login — Request -->
```json
{
  "username": "alicejohnson", // Can be email or username
  "password": "SecureP@ssword1!",
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0" // Optional
}
```

#### OAuth Login (Google/etc.)

<!-- POST /api/v1/auth/user/login/google — Request -->
```json
{
  "token": "oauth-provider-id-token-here...",
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0"
}
```

#### Success Response (200)

<!-- Login Success — Response (TokenResponse) -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "", // Stored in HttpOnly cookie ({CookiePrefix}_refresh_token)
  "expiresAt": "2026-11-23T12:30:00Z", // Default 30m via Jwt:ExpiryMinutes / SessionPolicy
  "requires2FA": false,
  "staySignedIn": false,
  "mustChangePassword": false,
  "requireMfaEnrollment": false,
  "defaultRedirectPath": "/"
}
```

## Email & Phone Verification

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/verify-email` | Verify email address using a 6-digit OTP code sent to the user's email. | None | -- |
| `POST` | `/api/v1/auth/user/verify-phone` | Verify phone number using a 6-digit OTP code sent via SMS. | None | -- |
| `POST` | `/api/v1/auth/user/send-email-verification` | Dispatch a verification token to the user's primary registered email address. | None | -- |
| `POST` | `/api/v1/auth/user/send-phone-verification` | Send an SMS one-time verification passcode to the user's registered mobile number. | None | -- |

#### Verify Email

<!-- POST /api/v1/auth/user/verify-email — Request & Response -->
```json
// Request Body
{
  "email": "alice@example.com",
  "code": "654321"
}

// Response (200 OK)
{
  "message": "Email verified successfully"
}
```

#### Send Email OTP

<!-- POST /api/v1/auth/user/send-email-verification — Request & Response -->
```json
// Request Body
{
  "email": "alice@example.com"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Verify Phone

<!-- POST /api/v1/auth/user/verify-phone — Request & Response -->
```json
// Request Body
{
  "phoneNumber": "+1234567890",
  "code": "123456"
}

// Response (200 OK)
{
  "message": "Phone verified successfully"
}
```

## Password Reset

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/request-password-reset` | Request a password reset code. Always returns success to prevent email enumeration. | None | -- |
| `POST` | `/api/v1/auth/user/reset-password` | Reset password using the 6-digit code from forgot-password. | None | -- |

#### Request Reset OTP

<!-- POST /api/v1/auth/user/request-password-reset — Request & Response -->
```json
// Request
{
  "email": "alice@example.com"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Reset Password with OTP

<!-- POST /api/v1/auth/user/reset-password — Request -->
```json
// Request
{
  "email": "alice@example.com",
  "code": "123456",
  "newPassword": "NewSecurePassword2!"
}
```

## Token Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/user/password-policy` | Retrieve anonymous tenant-aware password complexity requirements for registration/reset. | None ([AllowAnonymous]) | -- |
| `POST` | `/api/v1/auth/user/refresh` | Exchange a valid refresh token for a new token pair. Single-use rotation. | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/user/logout` | [AllowAnonymous] Revoke the current refresh token and evict session cookies; supports logoutScope ('app' preserves scr.oidc.session, 'central' clears it) returning 204 No Content. | None ([AllowAnonymous], revokes token & cookies) | -- |
| `POST` | `/api/v1/auth/user/change-password` | Change user password and return rotated 200 OK TokenResponse. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/force-change-password` | Complete mandatory password rotation (mcp=true) for end users and reissue TokenResponse. | Bearer Token | -- |

## User Two-Factor Authentication

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/2fa/enable` | Generate TOTP secret and QR code for authenticator app setup. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/2fa/confirm` | Confirm 2FA by verifying the first TOTP code. Returns 10 backup codes. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/2fa/verify` | Complete login via password + code or single-use twoFactorPendingToken. | None | -- |
| `POST` | `/api/v1/auth/user/2fa/disable` | Disable 2FA with current password + twoFactorCode (blocked if Require2FA without passkey fallback). | Bearer Token | -- |

#### Enable 2FA Response

<!-- POST /2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:alice@example.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBORw..."
}
```

#### Confirm 2FA Setup

<!-- POST /2fa/confirm — Request & Response -->
```json
// Request
{
  "code": "123456"
}

// Response (200 OK)
{
  "message": "2FA enabled successfully",
  "refreshRequired": true
}
```

#### Verify 2FA (Login)

<!-- POST /2fa/verify — Request & Response (TokenResponse) -->
```json
// Request (passwordless twoFactorPendingToken OR identifier + password)
{
  "twoFactorPendingToken": "single-use-5m-pending-ticket",
  "code": "654321",
  "staySignedIn": false
}
```

#### Disable 2FA

<!-- POST /2fa/disable — Request (Requires password + TOTP/backup code) -->
```json
// Blocked with 403 MfaEnrollmentRequired when tenant Require2FA=true without passkey fallback
{
  "password": "SecureP@ssword1!",
  "twoFactorCode": "123456"
}
```

## External Authentication

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/user/external-logins` | List all third-party social and enterprise login providers linked to this user. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/external-logins/link` | [Removed direct link endpoint (returns 410 Gone; sign in with provider to link)] | Removed (410 Gone) | -- |
| `DELETE` | `/api/v1/auth/user/external-logins/{externalLoginId}` | Remove an external identity link from the user account. | Bearer Token | -- |

## User Profile

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Users/me` | Get the authenticated user's profile, including tenant and verification status. | Bearer Token | -- |

<!-- GET /api/v1/Users/me — Response -->
```json
{
  "id": "user-uuid-12345",
  "username": "alicejohnson",
  "email": "alice@example.com",
  "firstName": "Alice",
  "lastName": "Johnson",
  "phoneNumber": "+1234567890",
  "avatarUrl": "/uploads/avatars/user1.png",
  "isActive": true,
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "emailVerified": true,
  "phoneVerified": false,
  "createdAt": "2026-06-25T14:20:00Z"
}
```

## Endpoint Summary

| Endpoint | Method | Auth | Rate Limit |
| --- | --- | --- | --- |
| /api/v1/auth/user/register | POST | None | global |
| /api/v1/auth/user/login | POST | None | auth |
| /api/v1/auth/user/login/{provider} | POST | None | auth |
| /api/v1/auth/user/verify-email | POST | None | otp |
| /api/v1/auth/user/verify-phone | POST | None | otp |
| /api/v1/auth/user/send-email-verification | POST | None | otp |
| /api/v1/auth/user/send-phone-verification | POST | None | otp |
| /api/v1/auth/user/password-policy | GET | None ([AllowAnonymous]) | global |
| /api/v1/auth/user/request-password-reset | POST | None | password-reset |
| /api/v1/auth/user/reset-password | POST | None | password-reset |
| /api/v1/auth/user/refresh | POST | None | token-refresh |
| /api/v1/auth/user/logout | POST | None ([AllowAnonymous]) | token-refresh |
| /api/v1/auth/user/change-password | POST | Bearer | mutation-api |
| /api/v1/auth/user/force-change-password | POST | Bearer | per-user |
| /api/v1/auth/user/2fa/enable | POST | Bearer | global |
| /api/v1/auth/user/2fa/confirm | POST | Bearer | global |
| /api/v1/auth/user/2fa/verify | POST | None | auth |
| /api/v1/auth/user/2fa/disable | POST | Bearer | global |
| /api/v1/auth/user/external-logins | GET | Bearer | global |
| /api/v1/auth/user/external-logins/link | POST | Removed (410 Gone) | global |
| /api/v1/auth/user/external-logins/{externalLoginId} | DELETE | Bearer | global |
| /api/v1/Users/me | GET | Bearer | global |

> [!NOTE]
> The User Auth API (/api/v1/auth/user/*) is strictly isolated from the Admin Auth API (/api/v1/auth/admin/*). Both issue HMAC-SHA256 TokenResponse payloads with BrandingSettings HttpOnly refresh cookies but enforce distinct principal scopes and guards.

---

## See Also

- [Authentication API (Admin)](../../technical-docs/26-api-reference)
- [Authentication Deep Dive](../../technical-docs/03-module-identity)
- [Admin Management API](../../technical-docs/26-api-reference)

