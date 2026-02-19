# Security Overview

## 8-Layer Security Architecture

NEXORA implements defense-in-depth with 8 security layers:

### Layer 1: Transport Security
- HTTPS enforced via HSTS (HTTP Strict Transport Security)
- TLS 1.2+ required
- 1-year HSTS max-age with includeSubDomains

### Layer 2: Rate Limiting
- **Global**: 100 requests/minute per IP
- **Login**: 5 attempts/minute per IP
- **API**: 60 requests/minute per user
- **DDoS**: 1000 concurrent connections max

### Layer 3: Authentication
- JWT access tokens (15-minute expiry)
- Refresh tokens in httpOnly cookies (7-day expiry)
- Token rotation on every refresh (prevents reuse)
- Optional OTP via email for two-factor authentication

### Layer 4: Authorization
- Dynamic permission policies (50+ permissions)
- Role-based access control (RBAC)
- Tenant-scoped roles — each tenant manages its own
- Protected super-admin accounts

### Layer 5: CSRF Protection
- Double-submit cookie pattern
- Automatic token generation and validation
- Exemptions only for public authentication endpoints

### Layer 6: Replay Protection
- Request timestamp validation (±5 minute drift)
- Nonce tracking to prevent duplicate requests
- Combined timestamp + nonce eliminates replay window

### Layer 7: Field Projection
- Role-based field filtering on API responses
- Sensitive data (salary, SSN) hidden per role
- Zero-cost when no restrictions configured

### Layer 8: Audit Trail
- Immutable audit logs for all write operations
- Real-time streaming via WebSocket
- Exportable (CSV, Excel, PDF)
- Configurable GET request logging
