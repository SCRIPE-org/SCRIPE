# Роли и права (RBAC)

Система RBAC с переопределением области видимости, ограничениями на уровне полей, защитой от эскалации привилегий и тенантными ролями.

В SCRIPE реализована комплексная система управления доступом на основе ролей (RBAC) с кэшированием на сервере для мгновенного применения политик.

## Иерархия прав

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

## Система прав (Permissions)

Права сгруппированы по категориям по шаблону: {ресурс}.{действие}.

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

## Переопределение области видимости (Scope Override)

RolePermission может переопределять стандартную область видимости, тонко контролируя доступ к данным.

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
> RolePermission может переопределять стандартную область видимости, тонко контролируя доступ к данным.

## Конвейер авторизации (Authorization Pipeline)

Провайдер политик динамически генерирует политики ASP.NET Core из атрибутов.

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

## Ограничения на уровне полей

Позволяет скрыть определенные поля сущностей (например, зарплату или СНИЛС) из ответов API для конкретной роли.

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

## Клонирование роли (Анти-эскалация)

При клонировании роли в новую включаются только те права, которые уже есть у создателя (администратора), предотвращая повышение привилегий.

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

## Свойства сущности Role

Каждая роль имеет системные флаги, управляющие ее поведением (IsSuperAdmin, IsDefaultRole).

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

## API-эндпоинты ролей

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

## Эндпоинты моего тенанта

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## Эндпоинты прав

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [Аутентификация](../../technical-docs/03-features)
- [Мультитенантность (Multi-Tenancy)](../../technical-docs/03-features)

