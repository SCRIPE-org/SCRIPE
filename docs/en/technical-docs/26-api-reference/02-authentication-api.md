# Authentication API (Admin)

Admin authentication endpoints — login, refresh, logout, 2FA, profile management, and security logs.

The Authentication API handles admin-panel authentication for dashboard users. Unlike the User Auth API, it includes two-factor authentication management, admin profile endpoints, and security log access. All endpoints use the /api/v1/auth base path.

## Base Configuration

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/admin | All admin auth endpoints base path |
| Profile Base URL | /api/v1/Admins | Admin self-service profile and password endpoints |
| Auth Required | Partial | Login, refresh, 2FA verify, discover-workspaces, and password reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), token-refresh, password-reset | Protects authentication flows from brute force |
| Content-Type | application/json (multipart/form-data for avatar) | All request and response payloads |

## Login

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/login` | Authenticate admin with email/password. Returns JWT access + refresh tokens. | None | -- |
| `POST` | `/api/v1/auth/admin/refresh` | Exchange a valid refresh token for a new access + refresh token pair. Single-use rotation. | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/admin/discover-workspaces` | Discover all accessible workspaces and organizations associated with user credentials. | None | -- |
| `POST` | `/api/v1/auth/admin/logout` | [AllowAnonymous] Revoke the current refresh token and evict BrandingSettings session cookies; accepts logoutScope ('app' default preserves scr.oidc.session, 'central' clears it) returning 204 No Content. | None (revokes refresh token) | -- |

#### POST /login Request

<!-- POST /api/v1/auth/admin/login — Request Body -->
```json
{
  "identifier": "admin@example.com",
  "password": "P@ssw0rd123!",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321", // Optional
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0", // Optional
  "isPlatformAdmin": false
}
```

#### Success Response (200)

<!-- Login Success — Response (TokenResponse) -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "", // Stripped to HttpOnly cookie by CookieAuthMiddleware for web clients
  "expiresAt": "2026-11-23T12:30:00Z", // Jwt:ExpiryMinutes (default 30 min)
  "requires2FA": false,
  "staySignedIn": true,
  "mustChangePassword": false,
  "requireMfaEnrollment": false,
  "defaultRedirectPath": "/",
  "userProfile": {
    "id": "encrypted-admin-id",
    "email": "admin@example.com",
    "username": "admin",
    "firstName": "John",
    "lastName": "Doe",
    "isSuperAdmin": true,
    "tenantId": "encrypted-tenant-id",
    "permissions": ["admins.view", "tenants.view", "roles.manage"]
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Challenge (TokenResponse) -->
```json
{
  "accessToken": "",
  "refreshToken": "",
  "expiresAt": "0001-01-01T00:00:00Z",
  "requires2FA": true,
  "staySignedIn": false,
  "twoFactorPendingToken": "single-use-5m-pending-ticket"
}
```

#### Discover Workspaces Response

<!-- POST /discover-workspaces — Response -->
```json
{
  "workspaces": [
    {
      "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
      "name": "Acme Corp",
      "code": "ACME",
      "logoUrl": "/uploads/tenants/acme-logo.png"
    }
  ],
  "requires2Fa": false
}
```

## List all active sessions with device info, IP address, and last activity.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/sessions` | List all active sessions with device info, IP address, and last activity. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/sessions/{tokenId}` | Revoke a specific session by ID, forcing re-authentication on that device. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/sessions/revoke-all` | Revoke all other active sessions by blacklisting sibling session JTIs (BlacklistSessionJtisAsync) while preserving the caller's active refresh session. | Bearer Token | -- |

#### GET /sessions Response

<!-- GET /api/v1/auth/admin/sessions — Response -->
```json
[
  {
    "tokenId": "session-token-uuid-1",
    "deviceInfo": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0",
    "ipAddress": "192.168.1.50",
    "isCurrent": true,
    "lastActiveAt": "2026-06-28T11:30:00Z",
    "createdAt": "2026-06-28T09:00:00Z"
  },
  {
    "tokenId": "session-token-uuid-2",
    "deviceInfo": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2) Safari/604.1",
    "ipAddress": "172.56.21.9",
    "isCurrent": false,
    "lastActiveAt": "2026-06-27T18:45:00Z",
    "createdAt": "2026-06-25T14:20:00Z"
  }
]
```

#### POST /logout (Split Scope)

<!-- POST /api/v1/auth/admin/logout — Request & Response (204 No Content) -->
```json
// Request Body — 'app' preserves scr.oidc.session; 'central' revokes central SSO session too
{
  "refreshToken": "optional-when-sent-via-httponly-cookie",
  "logoutScope": "app" // "app" (default) | "central"
}
```

#### POST /sessions/revoke-all

<!-- POST /api/v1/auth/admin/sessions/revoke-all — Request & Response -->
```json
// Request Body (current caller session is preserved; sibling session JTIs are blacklisted)
{
  "refreshToken": "optional-when-sent-via-httponly-cookie"
}

// Response (200 OK — sibling revoked count)
{
  "revokedCount": 2
}
```

## Two-Factor Authentication

SCRIPE supports TOTP-based 2FA using authenticator apps (Google Authenticator, Authy, Microsoft Authenticator). When enabled, login returns a single-use twoFactorPendingToken instead of JWT tokens until verified.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/2fa/enable` | Generate a TOTP secret and QR code URI for setup in an authenticator app. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/confirm` | Confirm 2FA setup by verifying the first TOTP code. Returns backup codes. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/verify` | Complete login via password + code or single-use twoFactorPendingToken. | None | -- |
| `POST` | `/api/v1/auth/admin/2fa/disable` | Disable 2FA with password + twoFactorCode (blocked if Require2FA without passkey fallback). | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/backup-codes/regenerate` | Regenerate a new set of 10 backup codes. Previous codes are invalidated. | Bearer Token | -- |

#### Enable 2FA Response

<!-- POST /2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:admin@example.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBORw0KGgoAAAANSU..."
}
```

#### Confirm 2FA Setup

<!-- POST /2fa/confirm — Request -->
```json
// Request
{
  "code": "123456"
}

// Response (200 OK)
{
  "message": "2FA enabled successfully"
}
```

#### Verify 2FA (Login)

<!-- POST /2fa/verify — Request -->
```json
// Request
{
  "identifier": "admin@example.com",
  "password": "P@ssw0rd123!", // Optional when redeeming twoFactorPendingToken
  "twoFactorPendingToken": "single-use-5m-pending-ticket", // Optional passwordless flow
  "code": "654321",
  "tenantId": "encrypted-tenant-id", // Optional
  "staySignedIn": false
}

// Response (200 OK) — TokenResponse (TwoFactorAttemptLockHelper enforces lockout)
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "",
  "expiresAt": "2026-11-23T12:30:00Z",
  "requires2FA": false,
  "staySignedIn": false,
  "mustChangePassword": false,
  "requireMfaEnrollment": false
}
```

#### Disable 2FA

<!-- POST /2fa/disable — Request -->
```json
// Request
{
  "password": "P@ssw0rd123!",
  "twoFactorCode": "123456"
}

// Response (200 OK)
{
  "message": "2FA disabled successfully"
}
```

## Impersonation

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/impersonate/{id}` | Start impersonating another admin. Receive their JWT with your audit trail attached. | Bearer Token + X-Sudo-Token | `admins.impersonate` |
| `POST` | `/api/v1/auth/admin/stop-impersonation` | Stop impersonation and return to your original admin session. | Bearer Token | -- |

#### Impersonate Response

<!-- POST /impersonate/{id} — Response (8h hard ceiling) -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", // Impersonated JWT (contains imp + scripe_iat_ms)
  "refreshToken": "", // Stored in {CookiePrefix}_refresh_token (non-extendable 8h ceiling)
  "expiresAt": "2026-11-23T12:30:00Z",
  "requires2FA": false,
  "staySignedIn": false,
  "mustChangePassword": false,
  "requireMfaEnrollment": false,
  "defaultRedirectPath": "/"
}
```

#### Stop Impersonation

<!-- POST /stop-impersonation — Request & Response -->
```json
// Request (CookieAuthMiddleware injects refreshToken from HttpOnly cookie automatically)
{
  "refreshToken": "optional-when-sent-via-httponly-cookie"
}

// Response (200 OK) — Validates original & target revocation + active check before restoring TokenResponse
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", // Original Admin JWT
  "refreshToken": "",
  "expiresAt": "2026-11-23T12:30:00Z",
  "requires2FA": false,
  "mustChangePassword": false,
  "requireMfaEnrollment": false
}
```

## External Authentication

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/external-logins` | List external SSO and social identity provider connections linked to this account. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/external-logins/initiate-link` | Initiate Sudo-gated federated OIDC/SAML linking (direct /external-logins/link returns 410 Gone). | Bearer Token + X-Sudo-Token | -- |
| `POST` | `/api/v1/auth/admin/external-logins/link` | [Removed direct link endpoint (returns 410 Gone; use initiate-link)] | Removed (410 Gone) | -- |
| `DELETE` | `/api/v1/auth/admin/external-logins/{externalLoginId}` | Unlink an external authentication provider from the account. | Bearer Token + X-Sudo-Token | -- |

#### GET /external-logins Response

<!-- GET /external-logins — Response -->
```json
[
  {
    "id": "external-login-uuid-1",
    "providerName": "Google",
    "providerKey": "1048596048593028",
    "email": "admin@gmail.com",
    "displayName": "John Google",
    "linkedAt": "2026-06-20T10:00:00Z",
    "lastUsedAt": "2026-06-28T08:30:00Z"
  }
]
```

#### POST /initiate-link Request

<!-- POST /external-logins/initiate-link — Request -->
```json
{
  "identityProviderId": "idp-config-encrypted-id",
  "redirectUri": "https://admin.scripe.org/account/security"
}
```

#### Initiate Link Success (200)

<!-- POST /external-logins/initiate-link — Response -->
```json
{
  "authorizationUrl": "https://accounts.google.com/o/oauth2/v2/auth?...",
  "protocol": "Oidc",
  "state": "signed-state-ticket"
}
```

## Central Federation & Custom-Domain Session Relay

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/oidc/callback` | [AllowAnonymous] Central OIDC callback on api.scripe.org consuming ExternalAuthStateTicket and minting a 120s SHA-256 ExternalAuthHandoffTicket. | None ([AllowAnonymous], consumes ExternalAuthStateTicket) | -- |
| `POST` | `/api/v1/auth/saml/acs/{providerId}` | [AllowAnonymous] Central SAML 2.0 ACS handler minting a 120s SHA-256 ExternalAuthHandoffTicket and redirecting to auth.scripe.org or verified custom domain. | None ([AllowAnonymous], XML Signature + RelayState) | -- |
| `POST` | `/api/v1/auth/sso/handoff` | [AllowAnonymous] Atomically redeem a single-use ExternalAuthHandoffTicket (auth:ext-handoff-used:{sha256}) into session tokens or 2FA/workspace continuation state. | None ([AllowAnonymous], 120s SHA-256 Handoff Ticket) | -- |
| `POST` | `/api/auth/session/establish` | First-party Node session host micro-relay redeeming handoff/login with HMAC-SHA256 X-Scripe-Session-Relay-* headers and setting __Host-scripe_refresh_token. | Same-Origin BFF Relay + HMAC-SHA256 (X-Scripe-Session-Relay-*) | -- |
| `POST` | `/api/auth/session/refresh` | First-party Node session host micro-relay rotating __Host-scripe_refresh_token on verified custom domains over HMAC-signed API call. | __Host-scripe_refresh_token + HMAC-SHA256 BFF Relay | -- |
| `POST` | `/api/auth/session/logout` | First-party Node session host micro-relay forwarding logoutScope ('app' default or 'central') and clearing __Host-scripe_refresh_token. | __Host-scripe_refresh_token + HMAC-SHA256 BFF Relay | -- |

## Password Reset

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/password-policy` | Retrieve anonymous tenant-aware password complexity policy for pre-auth setup/reset validation. | None ([AllowAnonymous]) | -- |
| `POST` | `/api/v1/auth/admin/request-password-reset` | Initiate administrative password recovery with an expiring verification challenge. | None | -- |
| `POST` | `/api/v1/auth/admin/verify-reset-otp` | Verify one-time passcode challenge for password recovery workflow. | None | -- |
| `POST` | `/api/v1/auth/admin/reset-password` | Finalize administrative password reset with ResetGrantToken; returns 204 No Content with no auto-login. | None | -- |
| `POST` | `/api/v1/auth/admin/force-change-password` | Complete mandatory first-login or expired password rotation (mcp=true) and return rotated TokenResponse. | Bearer Token | -- |

#### Step 1: Request Reset

<!-- POST /request-password-reset — Request & Response -->
```json
// Request
{
  "email": "admin@example.com",
  "tenantId": "optional-tenant-uuid",
  "method": "otp" // "otp" or "magic-link"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Step 2: Verify OTP

<!-- POST /verify-reset-otp — Request & Response -->
```json
// Request
{
  "email": "admin@example.com",
  "code": "123456",
  "method": "otp" // "otp" or "magic-link"
}

// Response (200 OK — OTP remains unconsumed until step 3 succeeds)
{
  "isValid": true,
  "workspaces": [
    {
      "tenantId": "encrypted-tenant-id",
      "name": "Acme Corp",
      "code": "ACME"
    }
  ],
  "passwordPolicy": {
    "minLength": 8,
    "maxLength": 128,
    "requireUppercase": true,
    "requireLowercase": false,
    "requireDigit": true,
    "requireSpecial": false,
    "expiryDays": null,
    "historyCount": 5,
    "checkBreachedPasswords": true
  },
  "resetGrantToken": "single-use-reset-grant-token"
}
```

#### Step 3: Reset Password

<!-- POST /reset-password — Request & Response (204 No Content) -->
```json
// Request (requires verified resetGrantToken; returns 204 No Content with NO auto-login)
{
  "email": "admin@example.com",
  "code": "123456",
  "method": "otp",
  "resetGrantToken": "single-use-reset-grant-token",
  "newPassword": "NewSecureP@ssword1!",
  "tenantIds": ["encrypted-tenant-id"] // Encrypted tenant IDs or null to reset all workspaces
}
```

## Profile Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Admins/me` | Get the full profile of the currently authenticated admin, including role, permissions, and tenant info. | Bearer Token | -- |
| `PUT` | `/api/v1/Admins/me` | Update the current admin's name and phone number. | Bearer Token | -- |
| `POST` | `/api/v1/Admins/{id}/change-password` | Change password (verifies current password) and return rotated 200 OK TokenResponse. | Bearer Token | -- |
| `POST` | `/api/v1/Admins/me/avatar` | Upload a new avatar image (max 2 MB, jpg/png/webp). | Bearer Token | -- |
| `DELETE` | `/api/v1/Admins/me/avatar` | Remove the current avatar and revert to the default. | Bearer Token | -- |

#### GET /me Response

<!-- GET /api/v1/Admins/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@example.com",
  "username": "admin",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "avatarUrl": "/uploads/avatars/admin.png",
  "isActive": true,
  "twoFactorEnabled": true,
  "roleId": "superadmin-role-uuid",
  "roleName": "SuperAdmin",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### PUT /me Request

<!-- PUT /api/v1/Admins/me — Request -->
```json
{
  "firstName": "Johnny",
  "lastName": "Doel",
  "phoneNumber": "+1098765432"
}
```

## Security Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/security-log` | View the admin's recent security events (logins, password changes, 2FA changes). | Bearer Token | -- |

> [!TIP]
> Security logs are retained for 90 days by default. Admins can only see their own security events; SuperAdmins can query the full audit log at /api/v1/audit.

---

## See Also

- [User Authentication API](../../technical-docs/26-api-reference)
- [Authentication Deep Dive](../../technical-docs/03-module-identity)
- [Admin Management API](../../technical-docs/26-api-reference)

