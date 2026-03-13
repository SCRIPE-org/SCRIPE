# Security Overview

> NEXORA implements a **9-layer security architecture** where every request passes through multiple defense mechanisms before reaching business logic.

---

## 9-Layer Security Pipeline

```mermaid
graph TB
    REQ[Incoming Request] --> L0[Layer 0: Forwarded Headers<br/>Real Client IP Resolution]
    L0 --> L1[Layer 1: HTTPS + HSTS<br/>Transport Encryption]
    L1 --> L2[Layer 2: Rate Limiting<br/>7-tier throttling]
    L2 --> L3[Layer 3: Security Headers<br/>CSP, X-Frame, Referrer]
    L3 --> L4[Layer 4: Authentication<br/>JWT + 2FA + httpOnly Cookies]
    L4 --> L5[Layer 5: CSRF Protection<br/>Double-Submit Cookie]
    L5 --> L6[Layer 6: Input Sanitization<br/>HTML Tag Stripping]
    L6 --> L7[Layer 7: Authorization<br/>RBAC + Field Projection]
    L7 --> L8[Layer 8: Replay Protection<br/>Mandatory Nonce + Timestamp]
    L8 --> BL[Business Logic]
    BL --> AUDIT[Audit Trail<br/>Every request logged]
    
    style L0 fill:#59a,color:#fff
    style L1 fill:#1a5,color:#fff
    style L4 fill:#4a9,color:#fff
    style L5 fill:#a94,color:#fff
    style L6 fill:#a94,color:#fff
    style AUDIT fill:#94a,color:#fff
```

## Layer Details

### Layer 1: Transport Security

| Mechanism | Configuration |
|-----------|--------------|
| **HTTPS enforced** | HTTP requests redirect to HTTPS |
| **HSTS** | `max-age=31536000; includeSubDomains` (1 year) |
| **TLS 1.2+** | Older protocols disabled |

### Layer 2: Rate Limiting

| Rule | Limit | Window |
|------|-------|--------|
| Global per-IP | 100 requests | 1 minute |
| Auth endpoints | 10 requests | 1 minute |
| Custom (configurable) | Variable | Variable |

Exceeding limits returns `429 Too Many Requests` with `Retry-After` header.

### Layer 3: Security Headers

| Header | Value | Prevents |
|--------|-------|---------|
| `X-Content-Type-Options` | `nosniff` | MIME type sniffing |
| `X-Frame-Options` | `DENY` | Clickjacking |
| `Content-Security-Policy` | `default-src 'self'` | XSS injection |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Information leakage |
| `Permissions-Policy` | `camera=(), microphone=()` | Feature abuse |

### Layer 4: Authentication

- **JWT Bearer Tokens** with configurable expiration
- **Refresh Token Rotation** — each refresh invalidates the previous token
- **OTP Support** — TOTP and email-based one-time passwords
- **Device Fingerprinting** — tokens bound to client characteristics

### Layer 5: CSRF Protection

- **Double-submit cookie pattern** — cookie value must match `X-CSRF-Token` header
- **Timing-safe comparison** — `CryptographicOperations.FixedTimeEquals` prevents timing attacks
- **256-bit entropy tokens** — cryptographically random (32 bytes)
- Excludes SignalR `/hubs/`, OIDC, and SAML callback paths

### Layer 6: Input Sanitization

- **Backend HTML stripping** — all JSON string values have HTML tags removed
- Skips password/secret/token fields (may contain special chars)
- Skips webhook endpoints (need raw payloads for HMAC verification)
- Defense-in-depth alongside frontend sanitization

### Layer 7: Authorization (RBAC)

- **~40 system permissions** organized by resource (`admins.view`, `roles.create`)
- **Tenant-scoped roles** — each tenant has its own role set
- **Permission inheritance** — parent tenant can grant/restrict child permissions
- **Protected admin** — one per tenant, cannot be deleted or have roles removed

### Layer 8: Replay Protection

- **Mandatory headers** — missing `X-Request-Timestamp` or `X-Request-Nonce` → 400 rejection
- **Timestamp validation** — requests older than 5 minutes rejected
- **Nonce uniqueness** — each request has a UUID nonce, cached for 10 minutes
- **Distributed nonce storage** — Redis-backed for multi-instance deployments
- SignalR `/hubs/` paths excluded (library cannot inject custom headers)

### Layer 9: Field Projection

- **Per-role field restrictions** — roles define which fields are hidden
- **Automatic response filtering** — restricted fields set to `null` in API responses
- **Example**: HR role sees all fields; Manager role has `salary`, `ssn` restricted

---

## Audit Trail

Every API request is logged with:

| Field | Example |
|-------|---------|
| Admin ID | `550e8400-e29b-41d4-...` |
| Action | `POST /api/admins` |
| IP Address | `192.168.1.100` |
| Timestamp | `2024-01-15T10:30:00Z` |
| Before/After | Entity snapshot diff |
| Status Code | `201 Created` |
| Duration | `45ms` |
| User Agent | `Mozilla/5.0...` |

Audit logs are **immutable** — they cannot be edited or deleted through the API.
