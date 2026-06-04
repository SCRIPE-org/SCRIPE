# نظام القوائم (Menu)

شجرة قوائم ديناميكية مع فلاتر الصلاحيات، والسحب والإفلات.

## بنية القائمة

تستخدم بنية شجرة مرجعية ذاتية مع فلتر سداسي الخطوات للتحكم في الوصول للمستخدم.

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

## كيان MenuItem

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

## نقاط نهاية القائمة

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

## مسار تصفية القائمة

عند طلب القائمة، يطبق النظام 6 فلاتر متتالية لضمان الوصول الصحيح.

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

## نظام التجاوز (Override)

| Scope | Who Sets It | Effect |
| --- | --- | --- |
| MenuOverrideScope.User | Individual admin | Personal menu customization |
| MenuOverrideScope.Tenant | Tenant super admin | All admins in tenant see override |

عندما تتواجد تجاوزات المستخدم والمستأجر معاً، تُعطى الأولوية لتجاوزات المستخدم.

## إعادة الترتيب بالسحب والإفلات

<!-- MenusController.cs -->
```csharp
// PUT /menus/reorder  batch update
// Request body: [{ menuItemId, newOrder, newParentId }, ...]
// Updates both Order AND ParentMenuItemId in a single transaction
// Enables full tree restructuring via drag-drop UI
```

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)
- [إدارة المستخدمين](../../technical-docs/03-features)

