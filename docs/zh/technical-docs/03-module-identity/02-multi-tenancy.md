# 多租户 (Multi-Tenancy)

行级数据隔离、层次化租户、每租户独立设置、品牌定制和数据作用域架构。

SCRIPE 使用 EF Core 全局查询过滤器实现完全的行级数据隔离，支持多租户。确保租户之间的数据完全隔离。

## 架构

行级数据隔离是通过 EF Core 全局查询过滤器动态实现的。基类数据库上下文动态构建查询过滤器，将数据访问限制在当前活跃租户 (`CurrentTenantId`) 或平台全局记录 (`TenantId == null`) 范围内。EF Core 不是在编译时捕获静态值，而是在每次查询执行时动态评估活跃租户的上下文。

<!-- BaseDbContext.cs (EF Core Global Filters) -->
```csharp
protected void ApplyTenantFilters(ModelBuilder modelBuilder)
{
    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        var tenantIdProperty = entityType.FindProperty("TenantId");
        var tenantIdClrType = tenantIdProperty?.ClrType;

        if (tenantIdClrType == typeof(Guid) || tenantIdClrType == typeof(Guid?))
        {
            var method = typeof(BaseDbContext)
                .GetMethod(
                    nameof(ApplyTenantFilterForEntity),
                    System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance
                )!
                .MakeGenericMethod(entityType.ClrType);

            method.Invoke(this, new object[] { modelBuilder, tenantIdClrType });
        }
    }
}

private void ApplyTenantFilterForEntity<TEntity>(ModelBuilder modelBuilder, Type tenantIdClrType)
    where TEntity : class
{
    var parameter = Expression.Parameter(typeof(TEntity), "e");
    var tenantId = CreateTenantIdExpression(parameter, tenantIdClrType);
    var currentTenantId = Expression.Property(
        Expression.Constant(this),
        typeof(BaseDbContext).GetProperty(
            nameof(CurrentTenantId),
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic
        )!
    );

    // e.TenantId == null || e.TenantId == this.CurrentTenantId
    var tenantFilterBody = Expression.OrElse(
        Expression.Equal(tenantId, Expression.Constant(null, typeof(Guid?))),
        Expression.Equal(tenantId, currentTenantId)
    );

    var entityBuilder = modelBuilder.Entity<TEntity>();

    foreach (var existingFilter in entityBuilder.Metadata.GetDeclaredQueryFilters())
    {
        var existingExpression = existingFilter.Expression;
        if (existingExpression is null) continue;

        var existingBody = new ParameterReplaceVisitor(
            existingExpression.Parameters[0],
            parameter
        ).Visit(existingExpression.Body)!;

        tenantFilterBody = Expression.AndAlso(existingBody, tenantFilterBody);
    }

    entityBuilder.HasQueryFilter(
        Expression.Lambda<Func<TEntity, bool>>(tenantFilterBody, parameter)
    );
}
```

**Multi-Tenant Data Isolation & Context Resolution**

```mermaid
graph TD
    req["Incoming Request"]
    context(["X-Tenant-Context Header?"])
    perm{{"Verify tenants.drill_down Permission"}}
    decrypt(["AES Decrypt & Overwrite CurrentTenantId"])
    jwt(["Extract TenantId from JWT Claims"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @CurrentTenantId OR TenantId IS NULL"])
    req --> context
    context -->|"Header Present"| perm
    perm -->|"Permitted"| decrypt
    context -->|"Header Absent"| jwt
    jwt --> filter
    decrypt --> filter
    filter --> db
```

系统管理员不会隐式绕过租户数据边界。绕过需要触发下钻 (drill-down) 操作，此时客户端应用会在 `X-Tenant-Context` 请求头中附加加密的租户 ID。中间件防火墙拦截请求，校验 `tenants.drill_down` 权限，使用 AES 解密请求头，并在请求持续期间覆写活跃租户 ID 上下文。

<!-- CurrentUserService.cs (Admin Drill-Down Scoping) -->
```csharp
public Guid? ContextTenantId
{
    get
    {
        if (!HasPermission("tenants.drill_down")) return null;

        var header = _httpContextAccessor.HttpContext?.Request.Headers["X-Tenant-Context"];
        var contextTenantStr = header?.ToString();
        if (string.IsNullOrEmpty(contextTenantStr)) return null;

        var decryptedId = _idEncryptionService.TryDecrypt(contextTenantStr) ?? Guid.Empty;
        return decryptedId != Guid.Empty ? decryptedId : null;
    }
}

public Guid? TenantId => ContextTenantId.HasValue ? ContextTenantId.Value : _claimTenantId;
```

<!-- TenantContextMiddleware.cs (Middleware Firewall) -->
```csharp
var tenantContextHeader = context.Request.Headers["X-Tenant-Context"].FirstOrDefault();
if (!string.IsNullOrEmpty(tenantContextHeader))
{
    if (!currentUser.HasPermission("tenants.drill_down"))
    {
        context.Response.StatusCode = 403;
        await context.Response.WriteAsJsonAsync(new {
            error = "TENANT_CONTEXT_FORBIDDEN",
            message = "You do not have permission to switch tenant context. Missing: tenants.drill_down"
        });
        return;
    }
}
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## 租户层级树

租户通过 ParentTenantId 形成树状结构。包含层级深度和路径，支持总公司与分支机构的管理。

<!-- Tenant.cs Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK -> tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

SCRIPE 不依赖特定数据库的递归 CTE 查询，而是在创建子租户时，通过拼接物化路径 (`HierarchyPath`) 如 `/{grandparent-id}/{parent-id}/` 来构建租户层级结构。祖先关系校验和子树查询通过已索引的 StartsWith/Contains 字符串校验在常数时间内执行，这会转换为高效 SQL `LIKE` 查询。

<!-- TenantHierarchyService.cs (Constant-Time Queries) -->
```csharp
// Descendant Verification (StartsWith path matching utilizes indexes)
public async Task<bool> IsDescendantOrSameAsync(Guid parentTenantId, Guid targetTenantId, CancellationToken ct = default)
{
    if (parentTenantId == targetTenantId) return true;

    var targetPath = await GetHierarchyPathAsync(targetTenantId, ct);
    if (string.IsNullOrEmpty(targetPath)) return false;

    return targetPath.Contains($"/{parentTenantId}/");
}

// Sub-tree Retrieval using StartsWith (LIKE 'path%')
public async Task<IReadOnlyList<Guid>> GetDescendantIdsAsync(Guid parentTenantId, CancellationToken ct = default)
{
    var parentPath = await GetHierarchyPathAsync(parentTenantId, ct);
    if (string.IsNullOrEmpty(parentPath)) return Array.Empty<Guid>();

    var descendants = await _tenantRepository.GetDescendantsAsync(parentPath, ct);
    return descendants.Select(t => t.Id).ToList();
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## 租户特性

### shield 数据隔离

基于 EF Core 全局过滤器的行级隔离，自动包含 WHERE TenantId = @CurrentTenant。

### settings 独立配置

配额、安全策略、审计设置和品牌配置均独立可控。

### image 品牌定制

为每个租户配置独立的 Logo、主色调和公司名称。

### users 用户隔离

管理员只能查看和管理自己租户内的用户。

### key 角色隔离

角色限定于租户级别，互不干扰。

### database 数据隔离

所有业务数据自动限制在当前租户范围内。

## 租户设置 (Tenant Settings)

每个租户有对应的 1:1 TenantSettings 实体，分 4 个配置组。值为 -1 代表无限制。

#### Quota Settings

```csharp
// TenantSettings.cs Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## 自动角色创建

创建租户会在原子事务中动态初始化角色和管理员账户。创建的角色包括 `{CODE}_SUPER_ADMIN` 和 `{CODE}_DEFAULT`。超级管理员角色遵循锁定状态转换：在脚手架创建阶段未锁定 (`IsPermissionLocked = false`)，以通过绑定订阅版本来配置初始权限，之后转换为锁定状态 (`IsPermissionLocked = true`) 阻止任何后续修改。

<!-- CreateTenantCommandHandler.cs (Auto-Role Scaffolding) -->
```csharp
// Provisioning Super Admin & Default Roles within an atomic database transaction
var superAdminRole = Role.Create("${tenant.Code}_SUPER_ADMIN", "Super Administrator", tenant.Id);
superAdminRole.IsSystem = true;
superAdminRole.IsDeletable = false;
superAdminRole.IsTenantSuperAdmin = true;
superAdminRole.IsPermissionLocked = false; // Unlocked for scaffolding

var defaultRole = Role.Create("${tenant.Code}_DEFAULT", "Default User Role", tenant.Id);
defaultRole.IsSystem = true;
defaultRole.IsDeletable = false;
defaultRole.IsDefaultRole = true;

await _roleRepository.AddAsync(superAdminRole, ct);
await _roleRepository.AddAsync(defaultRole, ct);

// Lock transition phase:
// 1. AssignEditionCommand executes post-creation, raising SubscriptionChangedEvent.
// 2. SyncSuperAdminRolePermissionsAsync copies edition permissions to SUPER_ADMIN.
// 3. SUPER_ADMIN is set to IsPermissionLocked = true, freezing permissions.
```

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant via plan edition |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=false, Priority=100 | Basic read-only permissions |

## 级联删除保护

删除租户强制执行严格的安全校验关卡。若存在子级，除非请求中设置 `CascadeChildren` 为 `true`，否则删除操作将被拦截。执行时会校验订阅版本门槛 `Identity.CascadeDelete.Enabled` 以及 `tenants.cascade_delete` 权限，并执行自底向上的逆向路径删除（最深子级最先删除），同时执行大批量软删除和立即清理关联表记录（域名、直接权限）以避免域名被占用，最后进行父级配额数重算。

**Cascade Delete Dependency Check Flow**

```mermaid
graph TD
    start["Delete Tenant Request"]
    checkChild(["Has Child Tenants?"])
    cascadeFlag{{"CascadeChildren Parameter == true?"}}
    blockDelete["Block Deletion (Validation Error)"]
    planGate(["Verify Plan Gate: Identity.CascadeDelete.Enabled"])
    permCheck{{"Verify tenants.cascade_delete Permission"}}
    execCascade(["Execute Bottom-Up Cascade Deletion"])
    bulkUser(["Bulk Soft Delete Users & Roles"])
    junctionClean(["Clean Permissions & Domains"])
    auditQuota(["Log Audit Event & Reconcile Quotas"])
    start --> checkChild
    checkChild -->|"No Children"| planGate
    checkChild -->|"Has Children"| cascadeFlag
    cascadeFlag -->|"No"| blockDelete
    cascadeFlag -->|"Yes"| planGate
    planGate --> permCheck
    permCheck --> execCascade
    execCascade --> bulkUser
    bulkUser --> junctionClean
    junctionClean --> auditQuota
```

<!-- DeleteTenantCommandHandler.cs (Cascade Gates & Bottom-Up Deletion) -->
```csharp
// 1. Descendant check gate
if (tenant.ChildTenants?.Count > 0 && !request.CascadeChildren)
{
    var childCount = await _tenantRepository.GetDescendantCountAsync(tenant.Id, ct);
    return Error.Validation(
        ErrorCodes.ValidationFailed,
        _l["tenant.cannotDeleteWithDescendants", new { count = childCount }]
    );
}

// 2. Plan feature check & permissions validation
var cascadeEnabled = await _featureChecker.IsEnabledAsync(_currentUser.TenantId.Value, "Identity.CascadeDelete.Enabled", ct);
if (!cascadeEnabled) return Error.Forbidden(ErrorCodes.Forbidden, _l["feature.notAvailable"]);

if (!_currentUser.HasPermission("tenants.cascade_delete")) return Error.Forbidden(ErrorCodes.Forbidden, _l["permission.missing"]);

// 3. Bottom-up deletion ordering (deepest children soft-deleted first)
var descendantIds = await _tenantRepository.GetDescendantIdsAsync(tenant.Id, ct);
foreach (var descendantId in descendantIds.Reverse())
{
    var descendant = await _tenantRepository.GetByIdAsync(descendantId, ct);
    if (descendant != null && !descendant.IsDeleted)
    {
        _tenantRepository.Delete(descendant);
    }
}

// 4. Bulk soft deletes and junction cleanups
await _adminRepository.BulkSoftDeleteByTenantIdsAsync(targetTenantIds, ct);
await _roleRepository.BulkSoftDeleteByTenantIdsAsync(targetTenantIds, ct);

foreach (var tenantId in targetTenantIds)
{
    await _tenantPermissionRepository.RemoveAllDirectAsync(tenantId, ct);
    await _tenantDomainRepository.SoftDeleteAllForTenantAsync(tenantId, ct);
}

// 5. Auditing & Quota Reconciliation
await _auditService.LogEntityChangeAsync(
    targetTenantIds.Count > 1 ? AuditEventTypes.BulkTenantCascadeDelete : AuditEventTypes.Delete,
    "Tenant", tenant.Id.ToString(), auditDetails, null, null, ct
);

if (tenant.ParentTenantId.HasValue)
    await _quotaService.OnResourceDeletedAsync(tenant.ParentTenantId.Value, "subtenant", ct);
```

## 权限继承

创建子租户时，父租户只能授予其已拥有的权限。子级权限无法超越父级。

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## 租户 API 端点

### CRUD 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

### 层级管理端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

### 设置端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

### 权限端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

### 下钻分析端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> 租户的 Logo 会通过静态文件中间件在 /storage/tenants/{tenantId}/logo.{ext} 提供。

## 域名管理

每个租户可以拥有多个域名——一个在创建租户时自动生成的子域名，以及管理员添加的可选自定义域名。系统支持通过 DNS 进行域名验证，以证明自定义域名的所有权后才激活。所有域名相关配置完全外部化到 appsettings.json 中，实现无缝品牌重塑和多部署设置。

### 域名类型

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) | [app.acme.com] | Yes | No — requires DNS verification |

### 域名解析架构

传入的请求通过客户端 `useTenantResolution` 钩子和服务器端 `ResolveTenantByDomainQueryHandler` 查询处理器来解析租户上下文。客户端校验主机名是否为本地或平台域名，否则请求 API。服务器查找 TenantDomain 表，验证 `IsVerified == true`，深度合并租户专有的登录 brand 覆盖配置，或在开发模式下回退到 `?code=` 查询参数。

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Host Sniffer (useTenantResolution Hook)"])
    checkPlatform(["Is Localhost or Platform Domain?"])
    platBranding(["Load Platform Branding"])
    resolveQuery{{"ResolveTenantByDomain Query"}}
    domainLookup(["Query TenantDomain (IsVerified == true)"])
    mergeBranding(["Deep-Merge LoginBranding (Safe Mode Checked)"])
    fallback["Dev Fallback (?code= / ?_tenant=)"]
    req --> host
    host --> checkPlatform
    checkPlatform -->|"Yes"| platBranding
    checkPlatform -->|"No"| resolveQuery
    resolveQuery --> domainLookup
    domainLookup -->|"Found"| mergeBranding
    domainLookup -->|"Not Found"| fallback
```

<!-- useTenantResolution.ts (Client Domain Sniffer) -->
```typescript
const hostname = window.location.hostname;
const isPlatform = hostname === "localhost" || hostname === new URL(import.meta.env.VITE_APP_URL || window.location.origin).hostname;

if (isPlatform) {
  loadPlatformBranding();
} else {
  const resolved = await resolveTenantApi(hostname);
  loadTenantBranding(resolved);
}
```

<!-- ResolveTenantByDomainQueryHandler.cs (Server Resolution) -->
```csharp
public async Task<Result<TenantResolutionResponse>> Handle(ResolveTenantByDomainQuery request, CancellationToken ct)
{
    // Query verified domain from TenantDomain table
    var domain = await _tenantDomainRepository.GetByDomainAsync(request.Host, ct);
    if (domain == null || !domain.IsVerified)
    {
        // Dev Mode Fallback: query by ?code= parameter
        return await ResolveByCodeAsync(request.Code, ct);
    }
    
    var tenant = await _tenantRepository.GetByIdAsync(domain.TenantId, ct);
    var settings = tenant.Settings;
    
    // Deep-merge login branding override on top of default platform settings
    var branding = settings?.IsSafeMode == true ? null 
        : (settings?.LoginBrandingJson ?? sys?.LoginBrandingJson);
}
```

### DNS 验证流程

自定义域名必须通过 RFC 1123 规范校验、排除保留子域名列表并符合租户 `Tenancy.MaxCustomDomains` 配额限制。所有权证明通过生成以 `scr_` 为前缀的验证令牌，并使用 DNS 查询检测 CNAME 目标映射以及匹配的 TXT 记录 (`_scr-verify.{domain}`) 的存在来完成。

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin Adds Custom Domain (RFC 1123 & Quota Checked)"]
    token(["System Generates scr_ Verification Token"])
    dns{{"Admin Configures DNS Records"}}
    cname(["CNAME: domain.com -> app.scripe.com"])
    txt(["TXT: _scr-verify.domain.com = scr_{token}"])
    verify(["Click Verify -> DnsClient.NET Query TXT"])
    isMatch(["Token Found in DNS TXT Records?"])
    active(["Set IsVerified = true & Activate Domain"])
    fail["Show Verification Error"]
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
    verify --> isMatch
    isMatch -->|"Yes"| active
    isMatch -->|"No"| fail
```

<!-- VerifyTenantDomainCommandHandler.cs (DNS lookup validation) -->
```csharp
// Verify custom domain using DnsClient.NET TXT record checking
var domain = await _tenantDomainRepository.GetByIdAsync(request.DomainId, ct);
var expectedHost = $"\{_tenancySettings.VerificationPrefix\}.\{domain.Domain\}";
var result = await lookup.QueryAsync(expectedHost, QueryType.TXT, ct);

// Checks if TXT record includes the verification token
var verified = result.Answers.TxtRecords().Any(r => r.Text.Contains(domain.VerificationToken));
if (verified)
{
    domain.IsVerified = true;
    await _unitOfWork.SaveChangesAsync(ct);
}
```

> [!NOTE]
> DNS 验证目前是 UI 驱动的流程，管理员点击'验证'来触发检查。后端已预留接口，可与完整的 DNS 解析集成。自动生成的域名完全跳过验证——它们始终受信任。

### 可配置的平台域名

每个域名相关的值都可通过 appsettings.json 中的 Tenancy 部分进行配置。这意味着您可以对整个平台进行品牌重塑——更改基础域名、CNAME 目标、验证前缀和令牌前缀——只需编辑一个配置块。无需修改代码。后端通过 IOptions<T> 注入 TenancySettings，前端从 GET /domains API 响应中获取 CNAME 目标和验证前缀。

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
{
  "Tenancy": {
    "PlatformDomain": "scripe.com",       // Auto-subdomains: {code}.scripe.com
    "CnameTarget": "app.scripe.com",      // DNS instruction: CNAME -> this
    "VerificationPrefix": "_scr-verify",  // TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.com";
    public string CnameTarget { get; init; } = "app.scripe.com";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.com | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions | [app.scripe.com] | [app.myapp.io] |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _custom-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | verify_ |

> [!TIP]
> 若要部署到完全不同的域名（例如 myplatform.io 而不是 scripe.com），只需更新 appsettings.json 中的 4 个值。所有自动生成的子域名、DNS 指令和验证令牌将自动使用新值。

### 域名 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-module-identity)
- [角色与权限 (RBAC)](../../technical-docs/03-module-identity)

