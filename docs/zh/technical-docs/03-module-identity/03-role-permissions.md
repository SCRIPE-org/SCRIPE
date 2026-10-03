# 角色与权限 (RBAC)

包含作用域覆盖、字段级限制、防权限提升和租户级角色的 RBAC system。

SCRIPE 实施了全面且高度优化的基于角色访问控制 (RBAC) 系统，支持模块化类别权限、作用域覆盖、字段级限制 (FLS) 以及租户隔离。权限通过提供程序动态加载，在服务器端使用 IMemoryCache 进行缓存，并通过编程化检查器进行验证。

## 权限层级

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

## 权限系统

权限遵循严格的 {Resource}.{Action} 命名约定。各个后端模块不使用静态声明，而是通过实现 IModulePermissionProvider（如 IdentityPermissionProvider、CompliancePermissionProvider）来定义其权限。在应用启动时，这些提供程序会被自动扫描 and 注册，随后 DatabaseSeeder 调用 PermissionSeeder.SyncFromProvidersAsync 将代码中定义的权限同步并播种到数据库中。

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate, Transfer | admins.view, admins.create, admins.impersonate, admins.transfer |
| Role Management | Create, Read, Update, Delete, Assign Permissions, Clone Role | roles.view, roles.create, roles.manage_permissions, roles.clone |
| Tenant Management | Create, Read, Update, Delete, Settings, Drill-Down, Cascade Delete | tenants.view, tenants.create, tenants.drill_down, tenants.cascade_delete |
| Compliance & Privacy | Regulations, Consent Management, DSR Create/Review/Execute | compliance_regulations.view, compliance_dsr.execute, compliance_consent.manage |
| Audit Logs | Read, Export, View Children | audit.view, audit.export, audit.view_children |
| Dashboard | View Stats, View Charts, View Security Feed | dashboard.view, analytics.view, security.view |

## 作用域覆盖 (数据访问控制)

每个 RolePermission 均可通过 ScopeOverride 字段覆盖权限 of 默认作用域。DataScopeService 按照严格 the 优先级列表解析有效作用域：1) 穿透下钻上下文 (ContextTenantId Claim)，2) RolePermission 作用域覆盖，3) 系统保护超级管理员免检模式 (SystemProtectedAdmin)，4) 包含子租户标志 (IncludeChildTenants)，5) 已分配的租户，6) 全局回退。当用户被分配多个角色时，AdminSecurityService.GetWidestScope 会按照 all_tenants > hierarchy > own_tenant > own 的层级解析出最宽泛的作用域。为防止权限泄露，租户管理员的作用域解析范围被严格限制在其自身的子层级树中。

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

## 授权管道

授权管道与静态配置解耦。DynamicPermissionPolicyProvider 为包含 [PermissionRequired] 特性的路由动态构建 ASP.NET Core 授权策略。为确保 JWT Token 大小控制在 400 字节以内，用户具体权限不会存储在 Token Claim 中，而是使用 AdminPermissionCache 缓存于服务器端（采用 10 分钟滑动过期策略）。缓存使用中央 CancellationTokenSource 实现角色修改时线程安全的全局缓存即时失效。在 Handler 或 Service 中，可通过 IPermissionChecker 接口执行编程式权限校验。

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

## 字段级限制

字段级安全 (FLS) 允许管理员针对特定角色限制实体的特定字段。受限字段配置为字符串路径 of JSON 数组（例如 ["salary", "ssn"]），并存储在 RolePermission 表的 RestrictedFieldsJson 列中（在 Oracle 上为 VARCHAR2(2000)，SQL Server 上为 nvarchar(2000)，PostgreSQL 上为 varchar(2000)）。执行请求时，RestrictedFieldsAuthorizationFilter 识别目标资源并将其存入 HttpContext.Items["RestrictedFields"]. FieldProjectionMiddleware 拦截 HTTP 2xx 响应，将 JSON 内容解析为 JsonNode 树，并递归地将与精确或相对路径（如 address.street）匹配的受限属性值重置为 null，从而避免了反射所带来的性能开销。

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

## 克隆角色 (防止权限提升)

为防止权限提升，CloneRoleCommandHandler 在复制权限列表时会根据克隆者自身的当前有效权限进行过滤，静默丢弃任何克隆者未拥有的权限。在直接分配权限的命令中，如果管理员尝试分配自己没有的权限，系统将抛出 role.permissionEscalation 的 Forbidden 错误。此外，TenantGuardianService 会校验所有角色变更操作，阻止任何对受保护且权限锁定角色 (IsPermissionLocked == true) 的修改。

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

- [身份验证 (Authentication)](../../technical-docs/03-module-identity)
- [多租户 (Multi-Tenancy)](../../technical-docs/03-module-identity)

