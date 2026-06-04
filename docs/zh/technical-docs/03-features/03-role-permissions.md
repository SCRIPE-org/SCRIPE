# 角色与权限 (RBAC)

包含作用域覆盖、字段级限制、防权限提升和租户级角色的 RBAC 系统。

SCRIPE 实施全面的基于角色的访问控制 (RBAC) 系统。权限在服务器端被缓存以保障极高的性能。

## 权限层级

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

## 权限系统

权限被组织成不同的类别，命名约定遵循：{资源}.{动作}。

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

## 作用域覆盖 (数据访问控制)

RolePermission 可以覆盖权限的默认作用域，从而实现对特定角色数据访问级别的细粒度控制。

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
> RolePermission 可以覆盖权限的默认作用域，从而实现对特定角色数据访问级别的细粒度控制。

## 授权管道

SCRIPE 使用 4 个属性组合的安全系统，动态生成 ASP.NET Core 授权策略。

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

## 字段级限制

除了标准 CRUD，角色可以配置受限字段 (RestrictedFields)。特定字段（如薪水）将被 API 自动置空隐藏。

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

## 克隆角色 (防止权限提升)

被克隆的角色只能获得操作者本人所拥有的权限，防止低权限管理员通过克隆获取高权限。

**Clone Role Anti-Escalation**

```mermaid
graph TD
    admin(["Admin (has 40 permissions)"])
    source(["Source Role (has 60 permissions)"])
    intersect{{"Intersection: 40 © 60 = 35"}}
    clone(["Cloned Role (gets 35 permissions)"])
    admin --> intersect
    source --> intersect
    intersect -->|"Only shared permissions"| clone
```

## 角色实体属性

每个角色包含若干控制其行为和保护级别的系统标志。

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

## 角色 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | [List all roles (data-scope aware)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | [Get role with permissions] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/admin-count` | [Count admins with this role (delete warning)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | [Get role's assigned permissions with scopes] | roles.view | -- |
| `POST` | `/api/v1/roles` | [Create new role (with TenantId)] | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | [Update role details] | roles.edit | -- |
| `DELETE` | `/api/v1/roles/{id}` | [Delete role (if IsDeletable)] | roles.delete | -- |
| `PUT` | `/api/v1/roles/{id}/permissions` | [Assign permissions with scope overrides] | roles.assign | -- |
| `DELETE` | `/api/v1/roles/{id}/permissions/{permId}` | [Remove single permission from role] | roles.assign | -- |
| `POST` | `/api/v1/roles/{id}/clone` | [Clone role (anti-escalation)] | roles.create | -- |

## 我的租户相关端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## 权限字典端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [多租户 (Multi-Tenancy)](../../technical-docs/03-features)

