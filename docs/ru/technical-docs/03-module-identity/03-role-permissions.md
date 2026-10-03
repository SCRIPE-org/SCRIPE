# Роли и права (RBAC)

Система RBAC с переопределением области видимости, ограничениями на уровне полей, защитой от эскалации привилегий и тенантными ролями.

SCRIPE реализует комплексную и высокооптимизированную систему управления доступом на основе ролей (RBAC) с модульными правами доступа на основе категорий, переопределениями областей видимости, ограничениями на уровне полей (FLS) и тенантным разграничением. Права доступа динамически загружаются из провайдеров, кэшируются на стороне сервера с помощью IMemoryCache и проверяются программно.

## Иерархия прав

**Permission Hierarchy**

```mermaid
graph TD
    super["System Protected Admin (Full Access)"]
    admin{{"Tenant Super Admin"}}
    manager(["Custom Tenant Roles"])
    user["Default / Regular User Roles"]
    super -->|"Spawns"| admin
    admin -->|"Creates & Configures"| manager
    manager -->|"Assigns"| user
```

## Система прав (Permissions)

Права доступа соответствуют строгому соглашению об именовании {Resource}.{Action}. Вместо статических объявлений каждый бэкенд-модуль определяет свои права, реализуя интерфейс IModulePermissionProvider (например, IdentityPermissionProvider, CompliancePermissionProvider). При запуске эти провайдеры обнаруживаются автоматически, и DatabaseSeeder использует PermissionSeeder.SyncFromProvidersAsync для синхронизации и инициализации прав в базе данных.

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate, Transfer | admins.view, admins.create, admins.impersonate, admins.transfer |
| Role Management | Create, Read, Update, Delete, Assign Permissions, Clone Role | roles.view, roles.create, roles.manage_permissions, roles.clone |
| Tenant Management | Create, Read, Update, Delete, Settings, Drill-Down, Cascade Delete | tenants.view, tenants.create, tenants.drill_down, tenants.cascade_delete |
| Compliance & Privacy | Regulations, Consent Management, DSR Create/Review/Execute | compliance_regulations.view, compliance_dsr.execute, compliance_consent.manage |
| Audit Logs | Read, Export, View Children | audit.view, audit.export, audit.view_children |
| Dashboard | View Stats, View Charts, View Security Feed | dashboard.view, analytics.view, security.view |

## Переопределение области видимости (Scope Override)

Каждое назначение RolePermission может переопределять стандартную область видимости права через поле ScopeOverride. Служба DataScopeService разрешает эффективную область видимости, используя строгий список приоритетов: 1) Контекст детализации (клейм ContextTenantId), 2) Переопределение области видимости в RolePermission, 3) Проверка режима суперпользователя (SystemProtectedAdmin), 4) Флаг иерархии (IncludeChildTenants), 5) Назначенный тенант, 6) Глобальный резервный вариант. При назначении нескольких ролей AdminSecurityService.GetWidestScope разрешает самую широкую область видимости: all_tenants > hierarchy > own_tenant > own. Для предотвращения утечки привилегий администраторы тенантов строго ограничены своей собственной подиерархией при разрешении областей видимости.

<!-- RolePermission.cs -->
<!-- highlight lines: 6, 7, 9, 10 -->
```csharp
public class RolePermission : AuditableEntity
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }

    // Override the permission's default scope for THIS role
    public string? ScopeOverride { get; set; }

    // JSON array of field names hidden for this role
    public string? RestrictedFieldsJson { get; set; }
    // Example: ["salary", "ssn", "bankAccount"]

    // Navigation
    public virtual Role Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}
```

| Scope Value | Data Access Description | Use Case / Scoping Boundary |
| --- | --- | --- |
| all_tenants | System-wide access across all tenants in the system | Super admin global operations |
| context_tenant | Data restricted to a specific tenant context (drill-down mode) | Super admin tenant drill-down |
| hierarchy | Data from own tenant + all descendant child tenants | Branch manager overseeing sub-tenants |
| own_tenant | Data from own tenant only (default isolation boundary) | Default for tenant-level administrators |
| own | Only data created by the current user (CreatedBy == UserId) | Individual team members seeing only their entries |

## Конвейер авторизации (Authorization Pipeline)

Авторизация отделена от статических конфигураций. DynamicPermissionPolicyProvider динамически создает политики авторизации ASP.NET Core для маршрутов, содержащих атрибут [PermissionRequired]. Чтобы размер JWT-токена не превышал 400 байт, права пользователей не сохраняются в клеймах, а кэшируются на стороне сервера с помощью AdminPermissionCache (со скользящим сроком действия 10 минут). Кэширование использует центральный CancellationTokenSource для потокобезопасного глобального сброса кэша при любом изменении ролей. Программные проверки выполняются в обработчиках и службах через интерфейс IPermissionChecker.

<!-- Authorization & Security Attributes -->
<!-- highlight lines: 3, 4, 7, 10, 13, 14 -->
```csharp
// Route-level and pipeline authorization attributes

// 1. Dynamic RBAC verification with dynamic policy generation
[PermissionRequired("admins.view")]

// 2. Requires active administrator token
[AdminOnly]

// 3. Requires standard client/user token
[UserOnly]

// 4. Rate limiting policies applied per-user or at auth endpoints
[EnableRateLimiting("per-user")]
[EnableRateLimiting("login")]
```

**Permission Policy & Caching Flow**

```mermaid
graph LR
    req["Request with [PermissionRequired]"]
    policy(["DynamicPermissionPolicyProvider
(Resolves dynamic policy)"])
    handler{{"PermissionAuthorizationHandler
(Evaluates requirements)"}}
    cache(["AdminPermissionCache
(Checks IMemoryCache - 10m sliding)"])
    db_load["LoadAndCacheAsync
(DB Fallback)"]
    checker(["PermissionChecker
(Validates tenant & scopes)"])
    decision["Allow / Deny access"]
    req --> policy
    policy --> handler
    handler --> cache
    cache -->|"Cache Miss"| db_load
    cache -->|"Cache Hit"| checker
    db_load --> checker
    checker --> decision
```

## Ограничения на уровне полей

Безопасность на уровне полей (FLS) позволяет администраторам ограничивать доступ к конкретным полям сущности для определенных ролей. Ограниченные поля настраиваются в виде JSON-массива путей к строкам (например, ["salary", "ssn"]) и сохраняются в столбце RestrictedFieldsJson (varchar/nvarchar/VARCHAR2 объемом до 2000 символов) таблицы RolePermission. Во время выполнения RestrictedFieldsAuthorizationFilter идентифицирует целевой ресурс и устанавливает HttpContext.Items["RestrictedFields"]. Компонент FieldProjectionMiddleware перехватывает JSON-ответы HTTP 2xx, преобразует тело в дерево JsonNode и рекурсивно обнуляет ограниченные свойства, соответствующие точному или относительному пути (например, address.street), исключая накладные расходы на рефлексию.

<!-- RestrictedFieldsJson Example -->
<!-- highlight lines: 3, 4, 11, 12, 13 -->
```json
// RolePermission for role "HR_VIEWER" on permission "admins.view"
{
  "scopeOverride": "own_tenant",
  "restrictedFieldsJson": "["salary", "ssn", "bankAccount", "nationalId"]"
}

// API Response: restricted fields are recursively nullified by middleware
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@example.com",
  "salary": null,       // Nullified
  "ssn": null,          // Nullified
  "bankAccount": null   // Nullified
}
```

<!-- FieldProjectionMiddleware.cs (Recursive Nullification) -->
<!-- highlight lines: 10, 11, 12, 22 -->
```csharp
private void FilterNode(JsonNode? node, HashSet<string> restrictedFields, string path)
{
    if (node == null) return;

    if (node is JsonObject obj)
    {
        var keysToNullify = new List<string>();
        foreach (var prop in obj)
        {
            var fieldPath = string.IsNullOrEmpty(path) ? prop.Key : path + "." + prop.Key;
            if (restrictedFields.Contains(prop.Key, StringComparer.OrdinalIgnoreCase) ||
                restrictedFields.Contains(fieldPath, StringComparer.OrdinalIgnoreCase))
            {
                keysToNullify.Add(prop.Key);
            }
            else
            {
                FilterNode(prop.Value, restrictedFields, fieldPath);
            }
        }

        foreach (var key in keysToNullify)
        {
            obj[key] = null; // Zero-reflection nullification
        }
    }
    else if (node is JsonArray arr)
    {
        foreach (var item in arr)
        {
            FilterNode(item, restrictedFields, path);
        }
    }
}
```

**Field-Level Security (FLS) Pipeline Flow**

```mermaid
graph TD
    request["Incoming API Request"]
    filter{{"RestrictedFieldsAuthorizationFilter
(Checks cache, sets HttpContext.Items["RestrictedFields"])"}}
    controller(["Controller & Handler Execution
(Fetches data & maps to DTO)"])
    middleware(["FieldProjectionMiddleware
(Intercepts 2xx JSON, parses JsonNode tree)"])
    nullify["Recursive Nullifier
(Nullifies restricted properties in response)"]
    response(["Cleaned JSON Response Sent"])
    request --> filter
    filter --> controller
    controller --> middleware
    middleware --> nullify
    nullify --> response
```

## Клонирование роли (Анти-эскалация)

Для предотвращения повышения привилегий CloneRoleCommandHandler фильтрует список копируемых прав доступа в соответствии с собственными активными правами клонирующего администратора, молча удаляя любые отсутствующие права. В команде назначения прав попытка явно добавить права, которыми администратор не обладает, вызывает ошибку Forbidden role.permissionEscalation. Кроме того, служба TenantGuardianService проверяет все обновления ролей и блокирует любые изменения критически важных для системы заблокированных ролей (IsPermissionLocked == true).

**Clone Role & Permission Assignment Anti-Escalation Flow**

```mermaid
graph TD
    cloner(["Cloner / Assignor Admin
(Current User Permissions Pool)"])
    action["Security Operation
(Clone Role OR Assign Permissions)"]
    clone_check(["Cloning Flow
(Silent Intersection Filtering)"])
    assign_check{{"Assignment Flow
(Strict Validation: Has permission?)"}}
    guardian["TenantGuardianService
(Is role permission-locked?)"]
    allow(["Permit Operation & Update Cache"])
    deny["Forbidden (PermissionEscalation / LockedRole)"]
    cloner --> action
    action -->|"Clone Command"| clone_check
    action -->|"Assign Command"| assign_check
    clone_check -->|"Extracts shared subset"| guardian
    assign_check -->|"No (throws 403 Forbidden)"| deny
    assign_check -->|"Yes"| guardian
    guardian -->|"Locked (throws 403)"| deny
    guardian -->|"Not Locked"| allow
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

- [Аутентификация](../../technical-docs/03-module-identity)
- [Мультитенантность (Multi-Tenancy)](../../technical-docs/03-module-identity)

