# Controller Inventory

> **Source**: `Host/API/Controllers/` — 18 controllers, ~92 endpoints, ~141KB total
> **Depth**: Every controller, accurate endpoint count, file sizes, authorization level, and full endpoint breakdown.

---

## Controller Map

| # | Controller | Size | Endpoints | Authorization | Key Features |
|---|-----------|------|-----------|--------------|-------------|
| 1 | `AdminsController` | **22KB** | **27** | `PermissionRequired` per method | CRUD, bulk ops, impersonation, tenant transfer, protection transfer |
| 2 | `AdminAuthController` | **16KB** | 8 | Open (login) + Auth (refresh/logout) | JWT login, OTP, refresh token rotation, impersonation |
| 3 | `UserAuthController` | **16KB** | 6 | Open + Auth | User login, register, refresh, profile |
| 4 | `MenusController` | **13KB** | 9 | `PermissionRequired` | Tree CRUD, reorder, role visibility, tenant overrides |
| 5 | `RolesController` | **13KB** | 8 | `PermissionRequired` | CRUD, permission assignment, field restrictions |
| 6 | `TenantsController` | **10KB** | 10 | `AdminOnly` + `PermissionRequired` | Hierarchy CRUD, settings, permissions, logo upload |
| 7 | `UsersController` | **8KB** | 6 | `PermissionRequired` | User CRUD, activation, password reset |
| 8 | `WebhooksController` | **7KB** | 6 | `PermissionRequired` | Subscription CRUD, test ping, delivery log |
| 9 | `NotificationsController` | **7KB** | 5 | Authenticated | List, mark read, mark all read, delete, unread count |
| 10 | `EmailsController` | **6KB** | 7 | `PermissionRequired` | Send, bulk send, search recipients, history, statistics |
| 11 | `MessageTemplatesController` | **6KB** | 6 | `PermissionRequired` | Template CRUD, preview rendering |
| 12 | `DownloadsController` | **5KB** | 3 | Auth / Session | Authenticated download, session-based download, create session |
| 13 | `ImageUploadController` | **5KB** | 2 | Authenticated | Profile photo upload, logo upload |
| 14 | `AuditController` | **5KB** | 4 | `PermissionRequired("audit.view")` | List logs, detail, statistics, export |
| 15 | `DashboardController` | **4KB** | 3 | `PermissionRequired("dashboard.view")` | Summary stats, charts, recent activity |
| 16 | `RecycleBinController` | **3KB** | 4 | `PermissionRequired("recycle-bin.view")` | List deleted, restore, purge |
| 17 | `PermissionsController` | **3KB** | 2 | `PermissionRequired` | List all, list by category |
| 18 | `SettingsController` | **3KB** | 3 | `PermissionRequired("settings.view")` | Get settings, update settings, get my tenant settings |
|    | **Totals** | **~141KB** | **~119** | | |

---

## Authorization Levels

```
Level 0 — Open (No Authentication):
├── POST /api/v1/auth/admin/login
├── POST /api/v1/auth/admin/register
├── POST /api/v1/auth/user/login
├── POST /api/v1/auth/user/register
└── GET  /api/downloads/session/{id}  (session-based download)

Level 1 — Authenticated (Valid JWT Only):
├── POST /api/v1/auth/admin/refresh
├── POST /api/v1/auth/admin/logout
├── GET  /api/v1/auth/admin/me
├── GET  /api/notifications/*
├── POST /api/uploads
├── POST /api/downloads/session  (create session)
└── GET  /api/menus/my

Level 2 — Admin Only (JWT with admin:true claim):
├── All /api/admins/* endpoints
├── All /api/tenants/* endpoints
└── All management endpoints

Level 3 — Permission Required (admin:true + specific permission):
├── POST   /api/admins     → admins.create
├── DELETE /api/admins/{id} → admins.delete
├── GET    /api/admins      → admins.view
├── PUT    /api/admins/{id} → admins.edit
├── PUT    /api/admins/{id}/active → admins.block
├── GET    /api/audit       → audit.view
├── GET    /api/dashboard   → dashboard.view
├── POST   /api/roles       → roles.create
├── PUT    /api/roles/{id}/permissions → roles.assign
├── GET    /api/recycle-bin → recycle-bin.view
└── ... (each endpoint declares its required permission)
```

---

## Request/Response Pattern

All controllers follow the same pattern:

```csharp
[HttpGet]
[PermissionRequired("admins.view")]
public async Task<IActionResult> GetAdmins([FromQuery] GetAdminsQuery query, CancellationToken ct)
{
    var result = await _mediator.Send(query, ct);
    return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
}
```

- All use **MediatR** for NEXORA dispatch
- All return **Result\<T\>** (success or error)
- All use **CancellationToken** for request cancellation
- All use **API versioning** (`/api/v1/`) via `Asp.Versioning`
