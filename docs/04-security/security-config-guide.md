# NEXORA Security Configuration Guide

> Production-ready security hardening for the NEXORA platform.

---

## Authentication Configuration

### JWT Settings (`appsettings.json`)

```json
{
  "Jwt": {
    "Secret": "MIN-256-BIT-KEY-CHANGE-PER-DEPLOYMENT",
    "Issuer": "nexora",
    "Audience": "nexora-clients",
    "AccessTokenExpiryMinutes": 60,
    "RefreshTokenExpiryDays": 30,
    "AllowMultipleSessions": true,
    "MaxConcurrentSessions": 5
  }
}
```

> ⚠️ **CRITICAL**: Always change `Jwt.Secret` per deployment. Never reuse across environments.

### ID Encryption

```json
{
  "IdEncryption": {
    "Key": "UNIQUE-AES-256-KEY-PER-DEPLOYMENT"
  }
}
```

All entity IDs are AES-encrypted in API transit. This prevents enumeration attacks.

---

## CSRF Protection

NEXORA uses the **Double-Submit Cookie** pattern:

1. Server sets `csrf_token` cookie on login
2. Frontend reads cookie and sends as `X-CSRF-Token` header
3. Backend validates header matches cookie value
4. All mutation endpoints (POST, PUT, DELETE) require CSRF

### Configuration
```json
{
  "Security": {
    "CsrfEnabled": true,
    "CsrfCookieName": "csrf_token",
    "CsrfHeaderName": "X-CSRF-Token"
  }
}
```

### Excluded Paths
- `/hubs/*` — SignalR uses its own negotiation
- `/api/auth/login` — Pre-authentication
- `/api/webhooks/*` — External webhook receivers

---

## Replay Protection

All mutations require:
- `X-Request-Timestamp` — Must be within 5 minutes of server time
- `X-Request-Nonce` — UUID, checked for uniqueness (Redis-backed)

```json
{
  "Security": {
    "ReplayProtection": {
      "Enabled": true,
      "MaxClockSkewSeconds": 300,
      "NonceExpiryMinutes": 10
    }
  }
}
```

---

## Rate Limiting

### Policies

| Policy | Limit | Window | Scope |
|--------|-------|--------|-------|
| `global` | 1000/min | Sliding | Per IP |
| `per-user` | 100/min | Sliding | Per JWT subject |
| `login` | 10/5min | Fixed | Per IP |

### Configuration
```json
{
  "RateLimiting": {
    "GlobalLimit": 1000,
    "PerUserLimit": 100,
    "LoginLimit": 10,
    "LoginWindowMinutes": 5
  }
}
```

---

## CORS Configuration

### Development
```json
{
  "Cors": {
    "AllowedOrigins": ["http://localhost:3000", "http://localhost:4200"],
    "AllowCredentials": true
  }
}
```

### Production
```json
{
  "Cors": {
    "AllowedOrigins": ["https://app.nexora.io"],
    "AllowCredentials": true,
    "MaxAgeSeconds": 3600
  }
}
```

> ⚠️ **NEVER** use `AllowAnyOrigin()` with `AllowCredentials()`.

---

## Field-Level Encryption

### Dual-Mode AES-256

| Mode | Use Case | Searchable |
|------|----------|-----------|
| **Deterministic** | Fields that need WHERE queries | ✅ Yes |
| **Randomized** | Maximum security (PII) | ❌ No |

### Configuration
```json
{
  "FieldEncryption": {
    "Enabled": true,
    "Algorithm": "AES-256-GCM",
    "KeyRotationDays": 90,
    "DeterministicFields": ["Email", "PhoneNumber"],
    "RandomizedFields": ["SSN", "CreditCard"]
  }
}
```

---

## IP Security

### Geo-Blocking
```json
{
  "GeoBlocking": {
    "Enabled": true,
    "Provider": "MaxMind",
    "DatabasePath": "/data/GeoLite2-Country.mmdb",
    "BlockedCountries": ["KP", "IR", "SY"],
    "AllowedCountries": []
  }
}
```

### IP Allowlisting (Per-Tenant)
```json
{
  "TenantSecurity": {
    "IpAllowlistEnabled": true,
    "DefaultPolicy": "Warn"
  }
}
```

---

## Security Headers

Applied automatically by `SecurityConfiguration`:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 0
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Content-Security-Policy: default-src 'self'
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

---

## Device Fingerprinting

NEXORA tracks device fingerprints for anomaly detection:

| Signal | Description |
|--------|-------------|
| User-Agent | Browser/OS identification |
| IP Address | Geo-location tracking |
| Screen Resolution | Device type inference |
| Timezone | Location verification |
| Language | User preference |

### Anomaly Detection Rules
- New device + new location → Challenge
- Impossible travel (>500km in <1hr) → Block + notify
- >5 failed logins → Temporary lockout
- Known malicious IP → Block

---

## SIEM Integration

### CEF Export Format
```
CEF:0|NEXORA|Platform|1.0|AUTH_LOGIN|User Login|3|
src=192.168.1.100 suser=admin@example.com
outcome=Success cs1=tenantId cs1Label=TenantId
```

### Supported SIEM Systems
- Splunk (via HEC)
- Azure Sentinel (via Log Analytics)
- Elastic SIEM (via Filebeat)
- Datadog (via Agent)
- Custom (CEF over syslog)

---

## Production Security Checklist

- [ ] Change `Jwt.Secret` to unique 256-bit key
- [ ] Change `IdEncryption.Key` to unique AES key
- [ ] Enable HTTPS/TLS 1.3
- [ ] Configure CORS for production domain only
- [ ] Enable rate limiting
- [ ] Enable CSRF protection
- [ ] Enable replay protection
- [ ] Configure geo-blocking
- [ ] Set up SIEM export
- [ ] Enable field-level encryption
- [ ] Configure audit log retention
- [ ] Disable Swagger in production
- [ ] Review and restrict permissions
- [ ] Set up health check monitoring
