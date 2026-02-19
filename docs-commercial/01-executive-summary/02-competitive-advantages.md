# Competitive Advantages

## 1. Deploy Anywhere, Any Way

NEXORA is the only ERP platform that supports **three deployment modes from a single codebase**:

| Mode | Use Case | Configuration |
|------|----------|---------------|
| **Monolith** | SMB, single-server | Default (no configuration) |
| **Gateway** | Mid-size, API gateway | `MODULE_NAME=Gateway` |
| **Microservice** | Enterprise, distributed | `MODULE_NAME=Identity` per service |

Transition between modes with **zero code changes** — just change an environment variable.

## 2. Database Freedom

No vendor lock-in. Choose the database that fits your infrastructure:

| Database | Version | Certification |
|----------|---------|---------------|
| SQL Server | 2019+ | ✅ Production ready |
| Oracle | 19c+ | ✅ Production ready |
| PostgreSQL | 14+ | ✅ Production ready |

Switch databases with a single configuration change. All features work identically across providers.

## 3. True Multi-Tenancy

Not just data separation — complete logical isolation:
- **Tenant-level permissions** — Each tenant has its own permission set
- **Tenant-level menus** — Customize navigation per organization
- **Tenant-level branding** — Logo, subdomain, theme per tenant
- **Tenant hierarchy** — Parent-child tenant relationships
- **Data scoping** — Automatic query filtering at the database level

## 4. Enterprise Security (8 Layers)

| Layer | Protection |
|-------|-----------|
| 1. HTTPS + HSTS | Transport encryption |
| 2. Rate Limiting | DDoS and brute force prevention |
| 3. JWT Authentication | Stateless, short-lived tokens |
| 4. RBAC Authorization | Dynamic permission policies |
| 5. CSRF Protection | Double-submit cookie pattern |
| 6. Replay Protection | Timestamp + nonce validation |
| 7. Field Projection | Role-based data filtering |
| 8. Audit Trail | Immutable, real-time logging |

## 5. Real-Time Everything

WebSocket-powered features, no polling required:
- **Live notifications** — Push to specific users
- **Audit streaming** — Real-time security monitoring
- **Dashboard updates** — Live statistics
