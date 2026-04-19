---
title: "Authentication & Security"
description: "Advanced JWT authentication, brute-force protection, multi-factor security, and hardened password policies."
category: "commercial-security"
order: 2
last_updated: "2026-03-13"
lang: "en"
slug: "commercial/authentication-security"
health_score: 40
health_grade: "Needs Work"
---

# Authentication & Security

Advanced JWT authentication, brute-force protection, multi-factor security, and hardened password policies.

Security is baked into NEXORA's DNA. Our zero-trust identity architecture leverages industry-leading cryptography, highly configurable password policies, and strict JWT validation to defend your application from modern vectors.

## Asymmetric JWT Protocol

We utilize fast, stateless JSON Web Tokens (JWT) signed using asymmetric RSA keys. Access tokens have short lifespans while secure, HTTP-only refresh tokens ensure frictionless user experiences without compromising security.

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## Multi-Factor Authentication

Passwords alone are insufficient. NEXORA natively requires dynamic secondary verification barriers, protecting your users even in the event of credential stuffing or phishing.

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

Enforce NIST-compliant password complexity. Dictate required lengths, specialized character combinations, and prevent reuse of historical passwords over configurable timeframes.

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## API Key Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/auth/login` | [Authenticate user] | Public | — |
| `POST` | `/api/auth/refresh` | [Refresh access token] | Required | — |
| `POST` | `/api/auth/logout` | [Invalidate session] | Required | — |
| `POST` | `/api/auth/2fa/enable` | [Enable 2FA] | Required | — |
| `POST` | `/api/auth/2fa/verify` | [Verify 2FA code] | Required | — |
| `POST` | `/api/auth/forgot-password` | [Request password reset] | Public | — |
| `POST` | `/api/auth/reset-password` | [Complete password reset] | Public | — |
| `GET` | `/api/auth/sessions` | [List active sessions] | Required | — |

---

## See Also

- [Zero-Trust Security Posture](../../commercial-docs/13-security)
- [Data Protection & Privacy](../../commercial-docs/13-security)

