# Security Overview

5-layer defense strategy, security features, CORS configuration, rate limiting, and password policies.

SCRIPE implements a defense-in-depth security strategy with five layers: network protection, authentication, authorization, data isolation, and audit logging. Every request passes through multiple security checks before reaching business logic.

## Security Defense Layers

**Security Defense Layers**

```mermaid
graph TD
    l1["Layer 1: Network (CORS + HSTS + Rate Limiting)"]
    l2{{"Layer 2: Authentication (JWT + 2FA + Lockout)"}}
    l3(["Layer 3: Authorization (RBAC + Permissions)"])
    l4(["Layer 4: Data (Tenant Isolation + Encryption)"])
    l5(["Layer 5: Audit (Full Event Logging + Real-time)"])
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
```

## Security Features

### lock JWT Authentication

Access tokens (30 min default via Jwt:ExpiryMinutes) with automatic refresh. HMAC-SHA256 signing and millisecond revocation cutoff.

### shield Two-Factor Auth

TOTP-based 2FA with QR code setup. Optional per-user, enforceable per-tenant or globally.

### key RBAC Permissions

A complete PBAC enforcement engine executing Role-Based (RBAC), Group-Based (GBAC), and Attribute/Field-Based (ABAC) rules instantly via zero-latency server-side JWT caching.

### clock Rate Limiting

4-tier rate limiting: global DDoS, per-IP, per-endpoint, and authentication-specific.

### eye Audit Logging

Every action logged with who, what, when, where. Real-time SignalR broadcasting.

### globe CORS Configuration

Strict origin validation in production. Open CORS for localhost in development.

## CORS Configuration

CORS policies differ between development and production environments. In development, all localhost origins are allowed. In production, only explicitly configured origins are accepted.

#### Development

```csharp
// Development: Open CORS for local testing
policy.WithOrigins("http://localhost:3000", "https://localhost:3000")
      .AllowAnyMethod()
      .AllowAnyHeader()
      .AllowCredentials();
```

#### Production

```csharp
// Production: Strict CORS with specific origins
var allowedOrigins = configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>();

policy.WithOrigins(allowedOrigins)
      .WithMethods("GET", "POST", "PUT", "DELETE")
      .WithHeaders("Content-Type", "Authorization")
      .AllowCredentials();
```

## Rate Limiting Policies

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| Global | 1000 req/min | 1 minute | 429 Too Many | Server-wide DDoS ceiling |
| PerIp | 200 req/min | 1 minute | 429 Too Many | Per client IP |
| Login | 10 req/5 min (Prod) + 5/15m lockout | 5 minutes | 429 / 423 Locked | /api/v1/auth/{admin,user}/login & /2fa/verify |
| password-reset | 5 req / 15 min | 15 minutes | 202 Accepted (cooldown) / 429 IP | /api/v1/auth/{admin,user}/request-password-reset, verify-reset-otp, reset-password |
| mutation-api | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE endpoints |

## Password Policies

| Requirement | Minimum / Default | Details |
| --- | --- | --- |
| Length | 8–128 characters | Configurable via TenantSettings.PasswordMinLength (bounded by Identity.PasswordPolicy.MinLength) |
| Uppercase | 1 character (default: true) | A-Z configurable via PasswordRequireUppercase |
| Lowercase | Configurable (default: false) | a-z configurable via PasswordRequireLowercase |
| Digit | 1 digit (default: true) | 0-9 configurable via PasswordRequireNumber |
| Special Character | Configurable (default: false) | Special symbols configurable via PasswordRequireSpecial |
| Password History | 5 previous (0–24) | PasswordHistory table blocks password reuse per account |
| Breached Denylist | 8,616 entries (default: true) | CheckBreachedPasswords checks NFKC normalized denylist + context tokens |
| Hashing | $s2$ SHA-256 + BCrypt (wf 12) | Versioned SHA-256 Base64 pre-hash prevents >72-byte / NUL truncation with legacy $2a$/$2b$/$2y$ compatibility |

> [!WARNING]
> Always review security settings before deploying to production. Change default secrets, configure CORS origins, and set appropriate rate limits. Enable 2FA for all admin accounts.

---

## See Also

- [Authentication](../../technical-docs/03-module-identity)
- [Roles & Permissions](../../technical-docs/03-module-identity)

