# 菜单系统

支持权限过滤、租户作用域、角色可见性和拖拽重排序的动态菜单树。

## 菜单架构

菜单系统使用自引用的树状结构，经过 6 个步骤的管道过滤后才传递给前端。

**Menu Architecture**

```mermaid
graph TD
    mi(["MenuItem Entity"])
    tree(["Tree Structure (Self-ref)"])
    perm(["Permission Filtering"])
    tenant{{"Tenant Visibility"}}
    rmi["RoleMenuItem"]
    tmo["TenantMenuOverride"]
    mi -->|"ParentMenuItemId"| tree
    mi -->|"Resource field"| perm
    mi -->|"TenantScopeJson"| tenant
    rmi --> mi
    tmo --> mi
```

## MenuItem 实体

<!-- MenuItem.cs -->
```csharp
public class MenuItem : AuditableEntity<Guid>
{
    [Required] [MaxLength(100)]
    public string Slug { get; set; }           // URL-safe identifier e.g. "user-management"
    
    [Required] [MaxLength(200)]
    public string NameEn { get; set; }         // English display name
    
    [Required] [MaxLength(200)]
    public string NameAr { get; set; }         // Arabic display name (RTL)
    
    [MaxLength(500)]
    public string? Href { get; set; }          // Navigation URL e.g. "/admin/users"
    
    [MaxLength(100)]
    public string? Icon { get; set; }          // Icon identifier e.g. "Users"
    
    public int Order { get; set; }             // Sort position within parent
    
    public Guid? ParentMenuItemId { get; set; } // Self-referencing FK  tree
    
    [MaxLength(100)]
    public string? Resource { get; set; }      // Permission resource e.g. "admins"  checks "admins.view"
    
    [MaxLength(2000)]
    public string? TenantScopeJson { get; set; } // null = all tenants, ["id1","id2"] = specific
    
    [MaxLength(100)]
    public string? FeatureFlag { get; set; }   // Optional feature flag dependency
    
    // Navigation
    public virtual MenuItem? ParentMenuItem { get; set; }
    public virtual ICollection<MenuItem> Children { get; set; } = [];
    public virtual ICollection<RoleMenuItem> RoleMenuItems { get; set; } = [];
}
```

## 菜单 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/menus` | [Get ALL menu items as admin tree (includes inactive)] | JWT | `menus.view` |
| `GET` | `/menus/my` | [Get filtered menu for current admin (based on permissions & tenant)] | JWT | -- |
| `GET` | `/menus/my/overrides` | [Get current admin's menu overrides] | JWT | -- |
| `POST` | `/menus` | [Create new menu item] | JWT | `menus.create` |
| `PUT` | `/menus/{id}` | [Update menu item] | JWT | `menus.edit` |
| `DELETE` | `/menus/{id}` | [Soft-delete menu item] | JWT | `menus.delete` |
| `PUT` | `/menus/reorder` | [Drag-drop reorder (bulk update Order + ParentMenuItemId)] | JWT | `menus.edit` |
| `PUT` | `/menus/{id}/role-visibility` | [Set which roles can see this item] | JWT | `menus.edit` |
| `POST` | `/menus/overrides` | [Save personal/tenant override] | JWT | -- |
| `DELETE` | `/menus/overrides/{id}` | [Delete override] | JWT | -- |

## 菜单过滤管道

请求 /menus/my 时，系统会顺序应用 6 个过滤器确保管理员仅看到授权的菜单。

**Menu Filtering Pipeline**

```mermaid
graph LR
    all["All MenuItems"]
    active(["Filter: IsDeleted = false"])
    tenant(["Filter: TenantScopeJson matches admin's tenant"])
    perm(["Filter: Resource  admin has {resource}.view"])
    role(["Filter: RoleMenuItem IsVisible for admin's roles"])
    override{{"Apply: TenantMenuOverride"}}
    tree(["Build: Tree structure"])
    all --> active
    active --> tenant
    tenant --> perm
    perm --> role
    role --> override
    override --> tree
```

## [features.menuSystem.customDomainTitle]

[features.menuSystem.customDomainIntro]

<!-- TenantUrlResolver.cs -->
```csharp
public async Task<string> GetTenantUrlAsync(Guid tenantId, string tenantCode, string path, CancellationToken ct)
{
    var baseUrl = _tenancySettings.FrontendBaseUrl.TrimEnd('/');
    path = path.TrimStart('/');

    // DEV MODE: localhost doesn't support subdomains — always use base URL + query param
    if (IsDevMode(baseUrl))
    {
        var separator = path.Contains('?') ? "&" : "?";
        return `${baseUrl}/${path}${separator}_tenant=${tenantCode}`;
    }

    // PRODUCTION MODE: Resolve tenant's primary verified custom domain or auto-generated domain
    var tenantBaseUrl = await GetFrontendBaseUrlAsync(tenantId, ct);
    if (!tenantBaseUrl.Equals(baseUrl, StringComparison.OrdinalIgnoreCase))
        return `${tenantBaseUrl}/${path}`;

    // Fallback: base URL with query param
    var sep = path.Contains('?') ? "&" : "?";
    return `${baseUrl}/${path}${sep}_tenant=${tenantCode}`;
}
```

## 覆盖系统 (Override)

| Scope | Who Sets It | Effect |
| --- | --- | --- |
| MenuOverrideScope.Personal | Individual admin | Personal menu customization |
| MenuOverrideScope.Tenant | Tenant super admin | All admins in tenant see override |

允许用户和租户覆盖菜单的名称和可见性。用户的覆盖优先级高于租户。

## 拖拽重排序 (Drag-Drop)

<!-- MenusController.cs -->
```csharp
// PUT /menus/reorder  batch update
// Request body: [{ menuItemId, newOrder, newParentId }, ...]
// Updates both Order AND ParentMenuItemId in a single transaction
// Enables full tree restructuring via drag-drop UI
```

---

## See Also

- [角色与权限 (RBAC)](../../technical-docs/03-features)
- [用户管理](../../technical-docs/03-features)

