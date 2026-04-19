---
title: "Menu System"
description: "Dynamic menu tree with permission filtering, tenant scoping, role visibility, and drag-drop reordering."
category: "features"
order: 8
last_updated: "2026-02-20"
---

# Menu System

Dynamic menu tree with permission filtering, tenant scoping, role visibility, and drag-drop reordering.

## Menu Architecture

The Menu System uses a self-referencing tree structure. Each MenuItem can have children via ParentMenuItemId. Menus are filtered through a 6-step pipeline before reaching the admin's browser.

**Flow Description:**

- MenuItem Entity ➔ Tree Structure (Self-ref)
- MenuItem Entity ➔ Permission Filtering
- MenuItem Entity ➔ Tenant Visibility
- RoleMenuItem ➔ MenuItem Entity
- TenantMenuOverride ➔ MenuItem Entity

```mermaid
graph TD
    mi["MenuItem Entity"]
    tree["Tree Structure (Self-ref)"]
    perm["Permission Filtering"]
    tenant["Tenant Visibility"]
    rmi["RoleMenuItem"]
    tmo["TenantMenuOverride"]
    mi --> tree
    mi --> perm
    mi --> tenant
    rmi --> mi
    tmo --> mi
```

## MenuItem Entity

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
    
    public Guid? ParentMenuItemId { get; set; } // Self-referencing FK †’ tree
    
    [MaxLength(100)]
    public string? Resource { get; set; }      // Permission resource e.g. "admins" †’ checks "admins.view"
    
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

## Menu API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/menus` | Get ALL menu items as admin tree (includes inactive) | Public | `menus.view` |
| `GET` | `/menus/my` | Get filtered menu for current admin (based on permissions & tenant) | Public | `None` |
| `GET` | `/menus/my/overrides` | Get current admin's menu overrides | Public | `None` |
| `POST` | `/menus` | Create new menu item | Public | `menus.create` |
| `PUT` | `/menus/{id}` | Update menu item | Public | `menus.edit` |
| `DELETE` | `/menus/{id}` | Soft-delete menu item | Public | `menus.delete` |
| `PUT` | `/menus/reorder` | Drag-drop reorder (bulk update Order + ParentMenuItemId) | Public | `menus.edit` |
| `PUT` | `/menus/{id}/role-visibility` | Set which roles can see this item | Public | `menus.edit` |
| `POST` | `/menus/overrides` | Save personal/tenant override | Public | `None` |
| `DELETE` | `/menus/overrides/{id}` | Delete override | Public | `None` |

## Menu Filtering Pipeline

When an admin requests their menu (/menus/my), the system applies 6 sequential filters before building the tree structure. This ensures admins only see menu items they have access to.

**Flow Description:**

- All MenuItems ➔ Filter: IsDeleted = false
- Filter: IsDeleted = false ➔ Filter: TenantScopeJson matches admin's tenant
- Filter: TenantScopeJson matches admin's tenant ➔ Filter: Resource  admin has {resource}.view
- Filter: Resource  admin has {resource}.view ➔ Filter: RoleMenuItem IsVisible for admin's roles
- Filter: RoleMenuItem IsVisible for admin's roles ➔ Apply: TenantMenuOverride
- Apply: TenantMenuOverride ➔ Build: Tree structure

```mermaid
graph LR
    all["All MenuItems"]
    active["Filter: IsDeleted = false"]
    tenant["Filter: TenantScopeJson matches admin's tenant"]
    perm["Filter: Resource  admin has {resource}.view"]
    role["Filter: RoleMenuItem IsVisible for admin's roles"]
    override["Apply: TenantMenuOverride"]
    tree["Build: Tree structure"]
    all --> active
    active --> tenant
    tenant --> perm
    perm --> role
    role --> override
    override --> tree
```

## Override System

| Scope | Who Sets It | Effect |
| --- | --- | --- |
| MenuOverrideScope.User | Individual admin | Personal menu customization |
| MenuOverrideScope.Tenant | Tenant super admin | All admins in tenant see override |

When both User and Tenant overrides exist, User overrides take precedence. This allows individual admins to customize their sidebar while still respecting tenant-level configurations.

## Drag-Drop Reorder

<!-- MenusController.cs -->
```csharp
// PUT /menus/reorder  batch update
// Request body: [{ menuItemId, newOrder, newParentId }, ...]
// Updates both Order AND ParentMenuItemId in a single transaction
// Enables full tree restructuring via drag-drop UI
```

