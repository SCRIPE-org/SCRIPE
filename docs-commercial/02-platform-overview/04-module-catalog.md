# Module Catalog

> NEXORA's modular architecture allows independent development, testing, and deployment of each business domain.

---

## Current Modules

### Identity Module (Core)

The foundational module that all other modules depend on.

| Feature | Description |
|---------|-------------|
| **Admin Management** | 27 endpoints — CRUD, bulk ops, impersonation, tenant transfer |
| **User Management** | Self-service user CRUD with activation/deactivation |
| **Role & Permission** | ~40 system permissions, tenant-scoped roles, field restrictions |
| **Tenant Management** | Hierarchical tenants, settings, quota enforcement, white-labeling |
| **Menu System** | Dynamic navigation with tree structure, role visibility, tenant overrides |
| **Authentication** | JWT + OTP, refresh rotation, device fingerprinting, impersonation |
| **Audit Trail** | Every request logged with user, IP, action, before/after snapshots |
| **Email System** | Queue-based sending, templates, bulk operations, delivery history |
| **Webhooks** | Event subscriptions, HMAC verification, retry with exponential backoff |
| **Notifications** | Real-time WebSocket notifications, read/unread tracking |
| **Recycle Bin** | Soft-delete recovery with cascade restore |
| **Message Templates** | Scriban-powered email/notification templates with preview |
| **Dashboard** | KPIs, charts, recent activity, real-time updates |
| **Downloads** | Resumable downloads, session-based auth-free downloads |
| **File Uploads** | Image processing, validation, multi-provider storage |
| **Settings** | Tenant-level and system-level configuration |

### Planned Modules

| Module | Description | Status |
|--------|-------------|--------|
| **HR** | Employee management, attendance, payroll | Planned |
| **Inventory** | Stock management, warehousing, transfers | Planned |
| **Finance** | Invoicing, accounts payable/receivable | Planned |
| **Procurement** | RFQ, purchase orders, vendor management | Planned |
| **CRM** | Customer management, sales pipeline | Planned |
| **Project Management** | Tasks, timelines, resource allocation | Planned |

---

## Module Independence

Each module is a self-contained unit with its own:

```
module/
├── di.ts                    # Dependency injection container
├── src/
│   ├── domain/              # Entities, interfaces (pure TypeScript)
│   │   ├── entities/        # Zod schemas
│   │   └── interfaces/      # Repository contracts
│   ├── data/                # Data access
│   │   ├── models/          # API DTOs
│   │   ├── mappers/         # DTO ↔ Entity mapping
│   │   └── repositories/    # Interface implementations
│   └── presentation/        # UI (SOLID MVVM pattern)
│       ├── viewmodels/      # State & logic hooks
│       ├── views/           # Pure UI components (~60 lines)
│       └── components/      # Section components
└── index.ts                 # Public API exports
```

## Module Communication Rules

| ✅ Allowed | ❌ Forbidden |
|-----------|-------------|
| Import from `@core/*` | Import from `@modules/other/*` |
| Import from own module | Cross-module entity references |
| Domain events (async) | Direct function calls between modules |
| URL navigation | Sharing database tables |
| Shared IDs (just the UUID) | Sharing full entity objects |

This strict isolation ensures any module can be extracted into a standalone microservice without code changes.
