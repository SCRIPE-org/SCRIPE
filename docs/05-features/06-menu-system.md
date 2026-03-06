# Menu System

> **Source**: `MenusController.cs` (394 lines, 12.7KB), `MenuItem` entity (66 lines), `RoleMenuItem`, `TenantMenuOverride`, `MenuOverrideScope`, 8 NEXORA command/query handlers, 3 repositories, `MenuItemSeeder`
> **Depth**: Tree structure, permission-based filtering, tenant overrides, role visibility, drag-drop reorder.

---

## Menu Architecture

```mermaid
graph TB
    MI[MenuItem Entity] --> |Self-referencing| MI
    MI --> |ParentMenuItemId| TREE[Tree Structure]
    MI --> |Resource field| PERM[Permission Filtering]
    MI --> |TenantScopeJson| TENANT[Tenant Visibility]
    
    RMI[RoleMenuItem] --> MI
    RMI --> ROLE[Role]
    RMI --> |IsVisible flag| VIS[Role-Level Visibility]
    
    TMO[TenantMenuOverride] --> MI
    TMO --> |Scope enum| SCOPE[User / Tenant / Global]
    TMO --> |JSON overrides| CUSTOM[Label, Icon, Order, Hidden]
```

## MenuItem Entity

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
    
    public Guid? ParentMenuItemId { get; set; } // Self-referencing FK → tree
    
    [MaxLength(100)]
    public string? Resource { get; set; }      // Permission resource e.g. "admins" → checks "admins.view"
    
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

## Controller Endpoints (9 Endpoints)

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| GET | `/menus` | `menus.view` | Get ALL menu items as admin tree (includes inactive) |
| GET | `/menus/my` | Auth | Get filtered menu for current admin (based on permissions & tenant) |
| GET | `/menus/my/overrides` | Auth | Get current admin's menu overrides |
| POST | `/menus` | `menus.create` | Create new menu item |
| PUT | `/menus/{id}` | `menus.edit` | Update menu item |
| DELETE | `/menus/{id}` | `menus.delete` | Soft-delete menu item |
| PUT | `/menus/reorder` | `menus.edit` | Drag-drop reorder (bulk update `Order` + `ParentMenuItemId`) |
| PUT | `/menus/{id}/role-visibility` | `menus.edit` | Set which roles can see this item |
| POST | `/menus/overrides` | Auth | Save personal/tenant override |
| DELETE | `/menus/overrides/{id}` | Auth | Delete override |

## Menu Filtering Pipeline

```mermaid
flowchart LR
    ALL[All MenuItems] --> ACTIVE[Filter: IsDeleted = false]
    ACTIVE --> TENANT[Filter: TenantScopeJson<br/>matches admin's tenant]
    TENANT --> PERM[Filter: Resource<br/>admin has {resource}.view]
    PERM --> ROLE[Filter: RoleMenuItem<br/>IsVisible for admin's roles]
    ROLE --> OVERRIDE[Apply: TenantMenuOverride<br/>custom labels, icons, hidden]
    OVERRIDE --> TREE[Build: Tree structure<br/>nested children]
```

## Override System

| Scope | Who Sets It | Effect |
|-------|-------------|--------|
| `MenuOverrideScope.User` | Individual admin | Personal menu customization |
| `MenuOverrideScope.Tenant` | Tenant super admin | All admins in tenant see override |

Overrides can change: `Label`, `Icon`, `Order`, `IsHidden`. The original `MenuItem` is unchanged.

## Drag-Drop Reorder

```csharp
// PUT /menus/reorder — batch update
// Request body: [{ menuItemId, newOrder, newParentId }, ...]
// Updates both Order AND ParentMenuItemId in a single transaction
// Enables full tree restructuring via drag-drop UI
```
