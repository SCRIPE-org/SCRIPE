# Sistema de Menú

Árbol de menú dinámico con filtrado de permisos, alcance por inquilino, visibilidad por rol y reordenamiento de arrastrar y soltar.

## Arquitectura del Menú

Estructura de árbol autorreferenciada (ParentMenuItemId) que pasa por un pipeline de 6 filtros de seguridad.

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

## Entidad MenuItem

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

## Endpoints de Menú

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

## Pipeline de Filtrado de Menú

Al solicitar su menú (/menus/my), un usuario pasa por 6 filtros estrictos que aseguran que solo vea lo permitido por su rol.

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

## Compatibilidad con Dominios Personalizados en Menús

Adaptación en tiempo real de hipervínculos y rutas internas al navegar mediante dominios propios de cada inquilino.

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

## Sistema de Sobreescritura (Override)

| Scope | Who Sets It | Effect |
| --- | --- | --- |
| MenuOverrideScope.Personal | Individual admin | Personal menu customization |
| MenuOverrideScope.Tenant | Tenant super admin | All admins in tenant see override |

Las anulaciones/sobreescrituras del usuario tienen prioridad sobre las configuraciones del inquilino, permitiendo personalizar la barra lateral libremente.

## Reordenar con Arrastrar y Soltar (Drag & Drop)

<!-- MenusController.cs -->
```csharp
// PUT /menus/reorder  batch update
// Request body: [{ menuItemId, newOrder, newParentId }, ...]
// Updates both Order AND ParentMenuItemId in a single transaction
// Enables full tree restructuring via drag-drop UI
```

---

## See Also

- [Roles y Permisos (RBAC)](../../technical-docs/03-module-identity)
- [Gestión de Usuarios](../../technical-docs/03-module-identity)

