---
title: "Roles & Permissions"
description: "RBAC system with scope override, field-level restrictions, anti-escalation, and tenant-scoped roles."
category: "features"
order: 3
last_updated: "2026-02-20"
lang: "en"
slug: "features/role-permissions"
health_score: 90
health_grade: "Excellent"
---

# Roles & Permissions

RBAC system with scope override, field-level restrictions, anti-escalation, and tenant-scoped roles.

NEXORA implements a comprehensive RBAC (Role-Based Access Control) system with category-based permissions, scope overrides, field-level restrictions, and tenant scoping. Permissions are cached server-side for performance  changes take effect immediately without token refresh.

## Permission Hierarchy

**Permission Hierarchy**

```mermaid
graph TD
    super["Super Admin (Full Access)"]
    admin{{"Tenant Admin"}}
    manager(["Manager Roles"])
    user["Regular User Roles"]
    super -->|"Can create"| admin
    admin -->|"Can assign"| manager
    manager -->|"Can manage"| user
```

## Permission System

Permissions are organized into categories, each containing multiple granular permissions. The naming convention follows the pattern: {resource}.{action}.

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate | admin.create, admin.read, ... |
| User Management | Create, Read, Update, Delete, Block | users.create, users.read, ... |
| Role Management | Create, Read, Update, Delete, Assign Permissions | roles.create, roles.assign, ... |
| Tenant Management | Create, Read, Update, Delete, Settings, Cascade Delete | tenants.create, tenants.cascade_delete, ... |
| Audit Logs | Read, Export, Stream | audit.read, audit.export, ... |
| Dashboard | View Stats, View Charts, View Feed | dashboard.stats, dashboard.charts, ... |
| Menus | Create, Read, Update, Delete, Reorder | menus.create, menus.reorder, ... |
| Notifications | Read, Create, Settings | notifications.read, notifications.settings, ... |
| Settings | Read, Update, Reset | settings.read, settings.update, ... |
| Recycle Bin | Read, Restore, Purge | recycleBin.read, recycleBin.restore, ... |

## Scope Override (Data Access Control)

Each RolePermission can override the default scope of a permission. This controls how much data a role can access for a given permission. The scope override is stored in the RolePermission junction table, allowing fine-grained control per role.

<!-- RolePermission.cs  Scope Override & Restricted Fields -->
<!-- highlight lines: 7, 8, 11, 12 -->
```csharp
public class RolePermission : AuditableEntity<Guid>
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }

    // Override the permission's default scope for THIS role
    [MaxLength(50)]
    public string? ScopeOverride { get; set; }

    // JSON array of field names hidden for this role
    [MaxLength(2000)]
    public string? RestrictedFieldsJson { get; set; }
    // Example: ["salary", "ssn", "bankAccount"]

    // Navigation
    public virtual Role Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}
```

| Scope Value | Data Access | Use Case |
| --- | --- | --- |
| all | All data across all tenants in hierarchy | Super admin, global reports |
| own_site_children | Data from own tenant + all child tenants | Branch manager overseeing sub-branches |
| own_site | Data from own tenant only | Default for most tenant admins |
| own | Only data created by the current user | Team lead seeing only their entries |

> [!NOTE]
> Each RolePermission can override the default scope of a permission. This controls how much data a role can access for a given permission. The scope override is stored in the RolePermission junction table, allowing fine-grained control per role.

## Authorization Pipeline

NEXORA uses a 4-attribute authorization system. The PermissionRequired attribute supports an optional scope parameter. The DynamicPermissionPolicyProvider creates ASP.NET Core authorization policies on-the-fly from these attributes. The PermissionChecker service resolves the effective scope and checks tenant hierarchy access.

<!-- Authorization Attributes -->
<!-- highlight lines: 3, 4, 5 -->
```csharp
// 4 Authorization Attributes

// 1. Permission-based (with optional scope requirement)
[PermissionRequired("admins.view")]           // Any scope
[PermissionRequired("admins.view", "all")]    // Must have scope "all"

// 2. Admin JWT only
[AdminOnly]

// 3. User JWT only
[UserOnly]

// 4. Either admin or user
[Authenticated]
```

**Permission Resolution Flow**

```mermaid
graph LR
    req["Request"]
    policy(["DynamicPermissionPolicyProvider"])
    handler{{"PermissionAuthorizationHandler"}}
    checker(["PermissionChecker"])
    tenant(["ITenantHierarchyService"])
    result["Allow / Deny"]
    req -->|"[PermissionRequired]"| policy
    policy -->|"Creates policy"| handler
    handler -->|"HasPermission?"| checker
    checker -->|"CanAccessTenant?"| tenant
    tenant --> result
```

## Field-Level Restrictions

Beyond standard CRUD permissions, roles can have field-level restrictions. The RestrictedFieldsJson column stores a JSON array of field names that should be hidden from API responses for that role. This means a role might have 'users.read' permission but with certain fields (like salary or SSN) nullified.

<!-- RestrictedFieldsJson Example -->
<!-- highlight lines: 3, 4, 11, 12, 13 -->
```json
// RolePermission for role "HR_VIEWER" on permission "admins.view"
{
  "scopeOverride": "own_site",
  "restrictedFieldsJson": "["salary", "ssn", "bankAccount", "nationalId"]"
}

// API Response: restricted fields are nullified
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@example.com",
  "salary": null,       // Restricted
  "ssn": null,          // Restricted
  "bankAccount": null   // Restricted
}
```

## Clone Role (Anti-Escalation)

The CloneRole endpoint creates a copy of an existing role with a new name. Crucially, it implements anti-privilege-escalation: the cloned role only receives permissions that the cloning admin also has. This prevents a lower-privileged admin from cloning a higher-privileged role to gain access.

**Clone Role Anti-Escalation**

```mermaid
graph TD
    admin(["Admin (has 40 permissions)"])
    source(["Source Role (has 60 permissions)"])
    intersect{{"Intersection: 40 ˆ© 60 = 35"}}
    clone(["Cloned Role (gets 35 permissions)"])
    admin --> intersect
    source --> intersect
    intersect -->|"Only shared permissions"| clone
```

## Role Entity Properties

Each role has several system flags that control its behavior and protection level.

| Property | Type | Purpose |
| --- | --- | --- |
| NameEn / NameAr | string | Bilingual display name |
| Code | string | Unique identifier (e.g. ACME_SUPER_ADMIN) |
| TenantId | Guid | Scoped to a specific tenant |
| IsSystem | bool | Seeded role, cannot be modified |
| IsDeletable | bool | System roles are protected from deletion |
| IsPermissionLocked | bool | Super admin roles  permissions cannot be changed |
| IsTenantSuperAdmin | bool | Exactly one per tenant, gets all tenant permissions |
| IsDefaultRole | bool | Automatically assigned to new users/admins |
| Priority | int | Lower = higher priority. Controls role hierarchy. |

## Role API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | [List all roles (data-scope aware)] | roles.view | — |
| `GET` | `/api/v1/roles/{id}` | [Get role with permissions] | roles.view | — |
| `GET` | `/api/v1/roles/{id}/admin-count` | [Count admins with this role (delete warning)] | roles.view | — |
| `GET` | `/api/v1/roles/{id}/permissions` | [Get role's assigned permissions with scopes] | roles.view | — |
| `POST` | `/api/v1/roles` | [Create new role (with TenantId)] | roles.create | — |
| `PUT` | `/api/v1/roles/{id}` | [Update role details] | roles.edit | — |
| `DELETE` | `/api/v1/roles/{id}` | [Delete role (if IsDeletable)] | roles.delete | — |
| `PUT` | `/api/v1/roles/{id}/permissions` | [Assign permissions with scope overrides] | roles.assign | — |
| `DELETE` | `/api/v1/roles/{id}/permissions/{permId}` | [Remove single permission from role] | roles.assign | — |
| `POST` | `/api/v1/roles/{id}/clone` | [Clone role (anti-escalation)] | roles.create | — |

## My Tenant Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | — |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | — |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | — |

## Permission Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | — |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | — |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | — |

---

## See Also

- [Authentication](../../technical-docs/03-features)
- [Multi-Tenancy](../../technical-docs/03-features)

