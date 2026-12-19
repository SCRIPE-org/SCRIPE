# Authentication & Security

Advanced JWT authentication, brute-force protection, multi-factor security, and hardened password policies.

Security is baked into SCRIPE's DNA. Our zero-trust identity architecture leverages industry-leading cryptography, highly configurable password policies, and strict JWT validation to defend your application from modern vectors.

## HS256 API JWTs & OIDC Protocol

API Bearer tokens use fast, stateless HS256 (HMAC-SHA256) JWTs stored strictly in client memory alongside RS256 OpenIddict OIDC Server issuance and HttpOnly SameSite refresh cookies ({CookiePrefix}_refresh_token) backed by JTI and millisecond revocation cutoffs.

| Feature | Implementation |
| --- | --- |
| Token Algorithm | HS256 (HMAC-SHA256) for API Bearer JWTs; RS256 for OpenIddict OIDC Server |
| Access Token Lifetime | Configurable (default: 30 minutes via Jwt:ExpiryMinutes / SessionPolicy) |
| Refresh Token Lifetime | Configurable (default: 7 days; AbsoluteExpiresAt 24h / >=30d / 8h imp) |
| Token Storage | Access token in client memory; refresh token in HttpOnly SameSite=Lax cookie ({CookiePrefix}_refresh_token or __Host-scripe_refresh_token relay) |
| Claims | jti, sub, admin, tenantId, mcp, mfa_enroll, scripe_iat_ms (roles/permissions live via IAdminPermissionCache) |
| Revocation & Cookies | JTI denylist + 5ms millisecond cutoff + BrandingSettings dynamic cookies |

## Multi-Factor Authentication

Passwords alone are insufficient. SCRIPE natively requires dynamic secondary verification barriers, protecting your users even in the event of credential stuffing or phishing.

### Step 1: Time-Based OTP (TOTP)

Seamlessly integrate standard TOTP applications like Google Authenticator or Authy using standard QR-code provisioning.

### Step 2: SMS Verification

Fall back to secure SMS verification handled through robust third-party integrators (Twilio, Nexmo).

### Step 3: Email OTP

Dispatch one-time challenge codes via integrated SMTP email solutions with customizable Scriban templates.

### Step 4: Secure Recovery Codes

Provide printable, cryptographically secure recovery codes for disaster recovery scenarios.

## Concurrent Session Control

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## Adaptive Password Policies

Enforce tenant-scoped password complexity, versioned $s2$ SHA-256 Base64 pre-hashed BCrypt (work factor 12), PasswordHistory reuse blocks, and an 8,616-entry breached password denylist.

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Versioned $s2$ SHA-256 Base64 pre-hash + BCrypt (work factor 12) + 8,616-entry breached password denylist

## API Key Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/login` | [Authenticate principal (returns TokenResponse or TwoFactorPendingToken challenge)] | Public | -- |
| `POST` | `/api/v1/auth/admin/refresh` | [Rotate refresh token cookie / payload and issue new JWT pair] | Refresh Token | -- |
| `POST` | `/api/v1/auth/admin/logout` | [Revoke refresh token and clear session cookies (204 No Content)] | Public ([AllowAnonymous]) | -- |
| `POST` | `/api/v1/auth/admin/2fa/enable` | [Enable TOTP two-factor authentication (Sudo / Bearer required)] | Required | -- |
| `POST` | `/api/v1/auth/admin/2fa/verify` | [Verify 2FA code via password or single-use TwoFactorPendingToken] | Public | -- |
| `POST` | `/api/v1/auth/admin/request-password-reset` | [Request password recovery challenge (202 Accepted)] | Public | -- |
| `POST` | `/api/v1/auth/admin/reset-password` | [Complete password reset via ResetGrantToken (204 No Content, no auto-login)] | Public | -- |
| `GET` | `/api/v1/auth/admin/sessions` | [List active sessions with device, IP, and absolute expiry] | Required | -- |

---

## See Also

- [Zero-Trust Security Posture](../../commercial-docs/23-security)
- [Data Protection & Privacy](../../commercial-docs/23-security)

