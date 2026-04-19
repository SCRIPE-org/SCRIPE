---
title: "Authentication API (Admin)"
description: "Admin authentication endpoints — login, refresh, logout, 2FA, profile management, and security logs."
category: "api-reference"
order: 2
last_updated: "2026-02-20"
lang: "en"
slug: "api-reference/authentication-api"
health_score: 60
health_grade: "Good"
---

# Authentication API (Admin)

Admin authentication endpoints — login, refresh, logout, 2FA, profile management, and security logs.

The Authentication API handles admin-panel authentication for dashboard users. Unlike the User Auth API, it includes two-factor authentication management, admin profile endpoints, and security log access. All endpoints use the /api/v1/auth base path.

## Base Configuration

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth | All admin auth endpoints |
| Auth Required | Partial | Login/Refresh are public; others require Bearer token |
| Rate Limit | auth policy (10 req / 5 min) | Applied to login and refresh |
| Content-Type | application/json | All request/response bodies |

## Login

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/login` | Authenticate admin with email/password. Returns JWT access + refresh tokens. | None | — |

#### Request

<!-- POST /api/v1/auth/login — Request Body -->
```json
{
  "email": "admin@company.com",
  "password": "P@ssw0rd123!"
}
```

#### Success Response (200)

<!-- Login Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "admin@company.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SuperAdmin",
    "avatarUrl": "/uploads/avatars/a1b2c3d4.jpg",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantName": "Acme Corp"
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Required Response -->
```json
{
  "requiresTwoFactor": true,
  "twoFactorSessionToken": "temp_session_abc123...",
  "message": "Two-factor authentication required"
}
// Client must call POST /auth/2fa/verify with session token + TOTP code
```

#### Error Responses

<!-- Login Error Responses -->
```json
// 401 - Invalid credentials
{ "error": "Invalid email or password" }

// 423 - Account locked
{
  "error": "Account is locked",
  "lockoutEnd": "2026-02-20T18:00:00Z",
  "attemptsRemaining": 0
}

// 403 - Account disabled
{ "error": "Account has been deactivated" }

// 429 - Rate limited
{
  "error": "Too many login attempts",
  "retryAfter": 300
}
```

## Refresh Token

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/refresh` | Exchange a valid refresh token for a new access + refresh token pair. Single-use rotation. | None (uses refresh token) | — |

#### Request

<!-- POST /api/v1/auth/refresh -->
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
// Note: Refresh token can also be sent via HttpOnly cookie
```

#### Response (200)

<!-- Refresh — New Token Pair -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.new_token...",
  "refreshToken": "bmV3IHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900
}
// Old refresh token is revoked (single-use rotation)
```

## Logout

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/logout` | Revoke all refresh tokens for the authenticated user. Access token remains valid until expiry. | Bearer Token | — |

<!-- POST /api/v1/auth/logout — Response (200) -->
```json
{
  "message": "Logged out successfully"
}
// All refresh tokens for this user are revoked
// Access token remains valid until expiry (15 min max)
```

## Two-Factor Authentication

NEXORA supports TOTP-based 2FA using authenticator apps (Google Authenticator, Authy, Microsoft Authenticator). Once enabled, login returns a session token instead of access tokens — the client must verify the TOTP code to complete authentication.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/2fa/enable` | Generate a TOTP secret and QR code URI for setup in an authenticator app. | Bearer Token | — |
| `POST` | `/api/v1/auth/2fa/confirm` | Confirm 2FA setup by verifying the first TOTP code. Returns backup codes. | Bearer Token | — |
| `POST` | `/api/v1/auth/2fa/verify` | Complete login by verifying the TOTP code with the 2FA session token. | 2FA Session Token | — |
| `POST` | `/api/v1/auth/2fa/disable` | Disable 2FA for the current admin account. Requires valid bearer token. | Bearer Token | — |
| `POST` | `/api/v1/auth/2fa/backup-codes` | Regenerate a new set of 10 backup codes. Previous codes are invalidated. | Bearer Token | — |

#### Enable 2FA

<!-- POST /auth/2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/NEXORA:admin@company.com?secret=JBSWY3DPEHPK3PXP&issuer=NEXORA",
  "qrCodeBase64": "data:image/png;base64,iVBOR..."
}
```

#### Confirm 2FA

<!-- POST /auth/2fa/confirm — Request & Response -->
```json
// Request
{ "code": "123456" }

// Response (200)
{
  "backupCodes": [
    "12345678", "23456789", "34567890",
    "45678901", "56789012", "67890123",
    "78901234", "89012345", "90123456", "01234567"
  ],
  "message": "2FA enabled successfully. Save your backup codes!"
}
```

#### Verify 2FA

<!-- POST /auth/2fa/verify — Login Completion -->
```json
// Request
{
  "sessionToken": "temp_session_abc123...",
  "code": "654321"
}

// Response (200) — Same as login success
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "user": { ... }
}
```

## Profile Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/me` | Get the full profile of the currently authenticated admin, including role, permissions, and tenant info. | Bearer Token | — |
| `PUT` | `/api/v1/auth/profile` | Update the current admin's name and phone number. | Bearer Token | — |
| `PUT` | `/api/v1/auth/change-password` | Change password. Requires current password for verification. | Bearer Token | — |
| `POST` | `/api/v1/auth/avatar` | Upload a new avatar image (max 2 MB, jpg/png/webp). | Bearer Token | — |
| `DELETE` | `/api/v1/auth/avatar` | Remove the current avatar and revert to the default. | Bearer Token | — |

#### Get Profile (GET /me)

<!-- GET /auth/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "role": {
    "id": "role-uuid",
    "name": "SuperAdmin"
  },
  "permissions": ["admins.view", "users.view", "roles.manage"],
  "tenant": {
    "id": "tenant-uuid",
    "name": "Acme Corp",
    "logoUrl": "/uploads/tenants/acme-logo.png"
  },
  "avatarUrl": "/uploads/avatars/john.jpg",
  "twoFactorEnabled": true,
  "emailVerified": true,
  "createdAt": "2026-01-15T10:30:00Z",
  "lastLoginAt": "2026-02-20T14:00:00Z"
}
```

#### Update Profile

<!-- PUT /auth/profile — Request -->
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phoneNumber": "+9876543210"
}
```

#### Change Password

<!-- PUT /auth/change-password — Request -->
```json
{
  "currentPassword": "OldP@ss123!",
  "newPassword": "NewP@ss456!",
  "confirmPassword": "NewP@ss456!"
}
```

## Security Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/security-log` | View the admin's recent security events (logins, password changes, 2FA changes). | Bearer Token | — |
| `GET` | `/api/v1/auth/sessions` | List all active sessions with device info, IP address, and last activity. | Bearer Token | — |
| `DELETE` | `/api/v1/auth/sessions/{id}` | Revoke a specific session by ID, forcing re-authentication on that device. | Bearer Token | — |

> [!TIP]
> Security logs are retained for 90 days by default. Admins can only see their own security events; SuperAdmins can query the full audit log at /api/v1/audit.

---

## See Also

- [User Authentication API](../../technical-docs/05-api-reference)
- [Authentication Deep Dive](../../technical-docs/04-security)
- [Admin Management API](../../technical-docs/05-api-reference)

