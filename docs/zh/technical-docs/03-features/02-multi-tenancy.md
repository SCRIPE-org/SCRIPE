# 多租户 (Multi-Tenancy)

行级数据隔离、层次化租户、每租户独立设置、品牌定制和数据作用域架构。

SCRIPE 使用 EF Core 全局查询过滤器实现完全的行级数据隔离，支持多租户。确保租户之间的数据完全隔离。

## 架构

**Multi-Tenant Data Isolation**

```mermaid
graph TD
    req["Incoming Request"]
    jwt(["Extract TenantId from JWT"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @tid"])
    req --> jwt
    jwt --> filter
    filter --> db
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## 租户层级树

租户通过 ParentTenantId 形成树状结构。包含层级深度和路径，支持总公司与分支机构的管理。

<!-- Tenant.cs  Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK †’ tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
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
// TenantSettings.cs  Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs  Per-Tenant Password Policy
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
// TenantSettings.cs  Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs  Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## 自动角色创建

创建新租户时，系统会自动生成 Super Admin 和 Default 两个基础角色。

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=true, Priority=100 | Basic read-only permissions |

## 级联删除保护

提供端点以计算受删除租户影响的子级和相关数据数量，删除操作受到严格保护和审计。

> [!WARNING]
> 提供端点以计算受删除租户影响的子级和相关数据数量，删除操作受到严格保护和审计。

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

## CRUD 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

## 层级管理端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

## 设置端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

## 权限端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

## 下钻分析端点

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

当请求到达时，系统通过在 TenantDomain 表中查找主机名来解析租户。自动生成的域名（例如 sofa.scripe.org）始终已验证并立即解析。自定义域名必须先通过 DNS 验证。在未配置 DNS 的开发环境中，可使用 ?code= 查询参数作为回退机制。

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Extract Host Header / ?domain="])
    lookup{{"Lookup TenantDomain by FQDN"}}
    found(["Domain Found & Verified?"])
    resolve(["Resolve Tenant → Set TenantId"])
    fallback["Fallback: ?code=CODE"]
    req --> host
    host --> lookup
    lookup --> found
    found -->|"Yes"| resolve
    found -->|"No"| fallback
```

### DNS 验证流程

自定义域名需要 DNS 验证以证明所有权。当管理员添加自定义域名时，系统会生成唯一的验证令牌。管理员随后配置两条 DNS 记录：一条 CNAME 记录将域名指向平台的 CnameTarget，以及一条 TXT 记录位于 {VerificationPrefix}.{domain}，包含验证令牌。配置完成后，点击'验证'会触发 DNS 查询以确认两条记录均存在。

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin adds custom domain"]
    token(["System generates verification token"])
    dns{{"Admin configures DNS records"}}
    cname(["CNAME: domain → {CnameTarget}"])
    txt(["TXT: {VerificationPrefix}.{domain}"])
    verify(["Click 'Verify' → DNS lookup"])
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
```

> [!NOTE]
> DNS 验证目前是 UI 驱动的流程，管理员点击'验证'来触发检查。后端已预留接口，可与完整的 DNS 解析集成。自动生成的域名完全跳过验证——它们始终受信任。

### 可配置的平台域名

每个域名相关的值都可通过 appsettings.json 中的 Tenancy 部分进行配置。这意味着您可以对整个平台进行品牌重塑——更改基础域名、CNAME 目标、验证前缀和令牌前缀——只需编辑一个配置块。无需修改代码。后端通过 IOptions<T> 注入 TenancySettings，前端从 GET /domains API 响应中获取 CNAME 目标和验证前缀。

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
// All domain-related values are configurable — zero hardcoded strings.
// Change these when rebranding or deploying to a different domain.
{
  "Tenancy": {
    "PlatformDomain": "scripe.org",       // Auto-subdomains: {code}.scripe.org
    "CnameTarget": "admin.scripe.org",      // DNS instruction: CNAME → this
    "VerificationPrefix": "_scr-verify",// TXT record: _scr-verify.{domain}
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

    public string PlatformDomain { get; init; } = "scripe.org";
    public string CnameTarget { get; init; } = "admin.scripe.org";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.org | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions | [admin.scripe.org] | [app.myapp.io] |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _myapp-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | ma_ |

> [!TIP]
> 若要部署到完全不同的域名（例如 myplatform.io 而不是 scripe.org），只需更新 appsettings.json 中的 4 个值。所有自动生成的子域名、DNS 指令和验证令牌将自动使用新值。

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

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [角色与权限 (RBAC)](../../technical-docs/03-features)

