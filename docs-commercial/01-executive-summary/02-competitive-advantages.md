# Competitive Advantages

> Five architectural decisions that set NEXORA apart from traditional ERP platforms.

---

## 1. Deployment Flexibility — One Codebase, Three Modes

Most ERP platforms lock you into a single deployment model. NEXORA lets you deploy as monolith today and split into microservices tomorrow — **without changing a single line of application code**.

| Mode | When to Use | Infrastructure Complexity | Scaling |
|------|------------|--------------------------|---------|
| **Monolith** | < 100 concurrent users, single server | Low (1 process) | Vertical |
| **Gateway** | 100-1000 users, need module isolation | Medium (API gateway + services) | Horizontal per-module |
| **Microservice** | 1000+ users, independent module teams | High (K8s, service mesh) | Independent per-module |

### How Switching Works

```json
// appsettings.json — that's literally it
{ "DeploymentMode": "Monolith" }   // → All modules in one process
{ "DeploymentMode": "Gateway" }    // → Modules behind Ocelot API gateway  
{ "DeploymentMode": "Microservice" } // → Each module = separate service
```

The module system enforces boundary isolation at compile time, so modules **cannot** import from each other. This means switching modes requires zero code changes — the boundaries are already there.

---

## 2. Database Freedom — Zero Vendor Lock-in

NEXORA runs on three database providers with **complete feature parity**:

| Feature | SQL Server | Oracle | PostgreSQL |
|---------|-----------|--------|-----------|
| Multi-tenancy query filters | ✅ | ✅ | ✅ |
| Soft-delete global filters | ✅ | ✅ | ✅ |
| Full-text search | ✅ | ✅ | ✅ |
| JSON column support | ✅ | ✅ | ✅ |
| EF Core migrations | ✅ | ✅ | ✅ |
| Bulk operations | ✅ | ✅ | ✅ |
| Health check probes | ✅ | ✅ | ✅ |

### Switching Databases

```json
// appsettings.json
{ "DatabaseProvider": "SqlServer", "ConnectionString": "..." }
// Change to:
{ "DatabaseProvider": "PostgreSQL", "ConnectionString": "..." }
// Run migrations → done
```

**Business Impact**: Negotiate database licensing costs freely. Oracle too expensive? Switch to PostgreSQL in a maintenance window. Government requires SQL Server? Done.

---

## 3. Enterprise Multi-Tenancy — Complete Data Isolation

Not just user-level separation — NEXORA supports **hierarchical tenant trees** with cascading permissions:

```
ACME Corporation (Root Tenant)
├── ACME Engineering (Child)
│   ├── Software Division
│   └── Hardware Division
├── ACME Sales (Child)
└── ACME HR (Child)
```

Each tenant has:
- **Isolated data** — Global query filters ensure Tenant A never sees Tenant B's data
- **Own permission set** — Parent controls which permissions child tenants receive
- **Own settings** — Logo, theme color, subdomain, max users
- **Own super admin** — Protected admin who cannot be deleted or deactivated
- **White-label support** — Custom branding per tenant

---

## 4. 8-Layer Security Architecture

Security is not bolted on — it's built into the middleware pipeline:

| Layer | Mechanism | What It Prevents |
|-------|-----------|-----------------|
| 1 | **HTTPS + HSTS** | Man-in-the-middle, SSL stripping |
| 2 | **Rate Limiting** | DDoS, brute force |
| 3 | **Authentication** (JWT + OTP) | Unauthorized access |
| 4 | **Authorization** (RBAC) | Privilege escalation |
| 5 | **CSRF Protection** (double-submit cookie) | Cross-site request forgery |
| 6 | **Replay Protection** (nonce + timestamp) | Request replay attacks |
| 7 | **Field Projection** (per-role) | Data leakage |
| 8 | **Audit Trail** (every request) | Non-repudiation |

Every security layer uses production-grade implementations:
- JWT with refresh token rotation and device fingerprinting
- CSRF with `CryptographicOperations.FixedTimeEquals` (timing-safe comparison)
- Replay protection with distributed nonce cache (Redis-backed)
- Field projection removing sensitive fields based on role permissions

---

## 5. Real-Time Capabilities — WebSocket-Powered

Built-in SignalR hubs provide real-time features without additional infrastructure:

| Feature | Hub | Use Case |
|---------|-----|----------|
| **Live Notifications** | NotificationHub | Instant alerts for actions, approvals, system events |
| **Audit Streaming** | AuditHub | Real-time monitoring of all system activity |
| **Dashboard Updates** | DashboardHub | Live KPI and chart data refresh |

WebSocket connections are **tenant-isolated** — notifications for Tenant A are never delivered to Tenant B.
