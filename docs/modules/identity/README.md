# Identity Module

The Identity module is the **security backbone** of NEXORA. It handles authentication, authorization, multi-tenant management, and access control.

## Architecture

```
Identity/
├── Identity.Domain/          # Pure domain — entities, interfaces, events
│   ├── Entities/             # Tenant, Admin, Role, Permission, etc.
│   ├── Interfaces/           # Repository contracts
│   └── Events/               # Domain events
├── Identity.Application/     # CQRS commands/queries via MediatR
│   ├── Commands/             # Tenant/, Admin/, Role/ grouped
│   ├── Queries/
│   └── DTOs/
└── Identity.Infrastructure/  # Implementations
    ├── Services/             # TenantQuotaService, GuardianService, etc.
    ├── Persistence/          # EF Core, repositories, seeders
    └── BackgroundJobs/       # HardDeleteCleanupJob
```

## Key Components

### Multi-Tenancy
- **Hierarchical tenant tree** with `HierarchyPath` (materialized path for O(1) ancestor checks)
- **BFS cascade** for permission propagation through tenant tree
- **TenantGuardianService** — 9 safety rules protecting admins/roles from dangerous operations
- **Cascading suspension** — parent suspend/cancel automatically cascades to all descendants

### Authentication & Security  
- **JWT + Refresh Token** authentication with configurable expiry
- **2FA support** (TOTP-based)
- **Password policies** — min length, complexity requirements, expiry, lockout
- **Session management** — concurrent session limits, device tracking

### Authorization (RBAC + ABAC)
- **Role-based** with resource/action permission model
- **ABAC extensions** — `ScopeOverride` and `RestrictedFieldsJson` on `RolePermission`
- **User Groups (GBAC)** — group-based access control layer
- **Permission caching** — `AdminPermissionCache` with O(1) HashSet lookup

### Quota Management
- **TenantQuotaService** — enforces per-tenant limits (admins, roles, sub-tenants, user groups)
- **Pooled quotas** — `QuotaCounter` entity with atomic reservation for cross-tree limits
- **AdminPoolMode** — 3 modes: shared, separate, per_child

## Domain Entities

| Entity | Purpose |
|--------|---------|
| `Tenant` | Organization node in hierarchical tree |
| `TenantSettings` | Security config + branding per tenant |
| `Admin` | Authenticated user within a tenant |
| `Role` | Named permission set with priority |
| `Permission` | Resource/Action pair with `RequiredModule` tag |
| `TenantPermission` | Tenant-level permission pool |
| `RolePermission` | Role ↔ Permission junction with ABAC fields |
| `UserGroup` | Group for GBAC |
| `RefreshToken` | JWT refresh token with device info |

## Key Services

| Service | Purpose | Lines |
|---------|---------|-------|
| `TenantGuardianService` | 9 protection rules (A-001 to A-005, R-001 to R-005) | 393 |
| `TenantQuotaService` | Per-tenant quota enforcement | 179 |
| `AdminPermissionCache` | In-memory permission caching with O(1) lookup | 291 |
| `TenantHierarchyService` | Materialized path operations, ancestor checks | ~150 |

## Domain Events

| Event | Trigger |
|-------|---------|
| `TenantCreatedEvent` | New tenant created |
| `AdminCreatedEvent` | New admin created |
| `RoleCreatedEvent` | New role created |
| `PermissionCreatedEvent` | New permission seeded |
| `AdminRoleAssignedEvent` | Role assigned to admin |
| `TenantPermissionsChangedEvent` | BFS cascade completed |

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/v1/auth/login` | Admin login |
| POST | `/api/v1/auth/refresh` | Refresh JWT |
| GET/POST/PUT/DELETE | `/api/v1/admins` | Admin CRUD |
| GET/POST/PUT/DELETE | `/api/v1/tenants` | Tenant CRUD |
| GET/POST/PUT/DELETE | `/api/v1/roles` | Role CRUD |
| PUT | `/api/v1/tenants/{id}/permissions` | Update tenant permissions |
| GET | `/api/v1/permissions` | List all permissions |

## Related Docs
- [Multi-Tenancy Deep Dive](../04-security/multi-tenancy.md)
- [Role & Permission System](../05-features/role-permissions.md)
- [Entitlements Integration](../entitlements/README.md)
