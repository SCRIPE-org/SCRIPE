# Data Protection & Compliance

## Data Protection Measures

### At Rest
- Database encryption via provider-native TDE (Transparent Data Encryption)
- Sensitive field projection removes PII from unauthorized API responses
- Soft-delete preserves data integrity (no permanent deletion without explicit purge)

### In Transit
- HTTPS enforced via HSTS
- TLS 1.2+ required
- WebSocket connections encrypted (WSS)

### In Processing
- Password hashing via BCrypt (cost factor 12)
- ID encryption via AES-256 for external-facing identifiers
- Refresh tokens stored as hashed values
- OTP codes are time-limited (5-minute expiry) and single-use

## Compliance Features

| Requirement | NEXORA Capability |
|-------------|-------------------|
| **Audit Trail** | Immutable logs with user, timestamp, old/new values |
| **Data Retention** | Soft-delete with configurable purge policies |
| **Access Control** | 50+ granular permissions, field-level projection |
| **Data Sovereignty** | On-premise deployment option, choose your database |
| **Right to Access** | Complete audit log export per user |
| **Right to Delete** | Soft-delete + permanent purge via recycle bin |
| **Breach Notification** | Webhook integration for security events |

## Security Headers

Every HTTP response includes:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
