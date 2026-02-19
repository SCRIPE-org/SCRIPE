# User Management

> **Source**: `AdminsController.cs` (609 lines, 21.5KB — **largest controller**), `UsersController.cs` (8KB)
> **Depth**: 27 admin endpoints, bulk operations, impersonation, tenant transfers, protected admin rules.

---

## Admin vs User Architecture

| Aspect | Admin | User |
|--------|-------|------|
| **Entity** | `Admin` (extends `AuditableEntity`) | `User` (extends `AuditableEntity`) |
| **Auth Prefix** | `/api/auth/admin/*` | `/api/auth/user/*` |
| **Permissions** | Full RBAC, assigned roles | Limited, self-service |
| **Can Manage Others** | Yes (CRUD admins/users) | No |
| **Tenant Scoped** | Yes | Yes |
| **Has Roles** | Yes (many-to-many `AdminRole`) | No |
| **Protected Flag** | `IsProtected` on super admin | No |
| **Controller** | `AdminsController` (27 endpoints) | `UsersController` |

---

## AdminsController Endpoints (27 Endpoints)

### CRUD Operations

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| GET | `/admins` | `admins.view` | Paginated list (data-scope aware) |
| GET | `/admins/{id}` | `admins.view` | Single admin detail |
| GET | `/admins/tenant/{tenantId}` | `admins.view` | Admins by specific tenant |
| GET | `/admins/my-tenant` | `admins.view` | Admins in caller's tenant |
| POST | `/admins` | `admins.create` | Create with explicit `TenantId` |
| POST | `/admins/my-tenant` | `admins.create` | Create for caller's tenant (from JWT) |
| PUT | `/admins/{id}` | `admins.edit` | Update admin |
| DELETE | `/admins/{id}` | `admins.delete` | Soft delete admin |

### Account Operations

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| PUT | `/admins/{id}/active` | `admins.edit` | Activate/deactivate |
| PUT | `/admins/{id}/change-password` | Self only | Change own password |
| PUT | `/admins/{id}/reset-password` | `admins.edit` | Super admin resets password |

### Role Management

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| GET | `/admins/{id}/roles` | `admins.view` | Get assigned roles |
| POST | `/admins/{id}/roles/{roleId}` | `admins.edit` | Assign single role |
| DELETE | `/admins/{id}/roles/{roleId}` | `admins.edit` | Remove single role |
| PUT | `/admins/{id}/roles/sync` | `admins.edit` | **Nuke & Pave** — replace all roles |

### Bulk Operations

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| POST | `/admins/bulk/activate` | `admins.edit` | Activate selected IDs |
| POST | `/admins/bulk/deactivate` | `admins.edit` | Deactivate selected IDs |
| POST | `/admins/bulk/delete` | `admins.delete` | Delete selected IDs |
| POST | `/admins/bulk/activate-all` | `admins.edit` | Activate ALL matching filter |
| POST | `/admins/bulk/deactivate-all` | `admins.edit` | Deactivate ALL matching filter |
| POST | `/admins/bulk/delete-all` | `admins.delete` | Delete ALL matching filter |

### Enterprise Operations

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| POST | `/admins/{id}/impersonate` | Super admin | Impersonate another admin (deprecated, moved to `/auth`) |
| POST | `/admins/{id}/transfer` | Super admin | Move admin to different tenant |
| POST | `/admins/{id}/transfer-protection` | Super admin | Transfer "protected" flag |

---

## Protected Admin Rules

```mermaid
graph TB
    PA[Protected Admin] --> |Cannot be| DEL[Deleted]
    PA --> |Cannot be| DEACT[Deactivated]
    PA --> |Cannot be| XFER[Transferred unless by another protected]
    PA --> |Owns| SR[Protected Super Admin Role]
    SR --> |Gets| ALL[All Tenant Permissions]
    
    Note[Only 1 protected admin per tenant]
```

- Each tenant has **exactly one** protected admin (the super admin who created the tenant)
- Protected flag can be **transferred** to another admin via `TransferProtection`
- Protected admins cannot be deleted, deactivated, or have roles removed

---

## Nuke & Pave Pattern (Role Sync)

```csharp
// PUT /admins/{id}/roles/sync
// Replaces ALL existing roles with the provided list
// This is safer than individual add/remove in concurrent scenarios

[HttpPut("{id}/roles/sync")]
public async Task<IActionResult> SyncRoles(string id, [FromBody] SyncRolesCommand command)
{
    // Deletes all AdminRole entries for this admin
    // Re-creates entries for each role in the request
    // Single transaction — no partial states
}
```
