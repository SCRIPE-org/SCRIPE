# Rôles et Permissions (RBAC)

Système RBAC avec remplacement de portée (scope override), restrictions au niveau des champs et rôles cloisonnés par locataire.

SCRIPE met en œuvre un système complet de contrôle d'accès basé sur les rôles (RBAC) mis en cache côté serveur pour des performances optimales.

## Hiérarchie des Permissions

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

## Système de Permissions

Les permissions sont organisées en catégories suivant le modèle {resource}.{action}.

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

## Remplacement de Portée (Scope Override)

Chaque RolePermission peut remplacer la portée par défaut, contrôlant l'accès aux données de manière fine.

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
> Chaque RolePermission peut remplacer la portée par défaut, contrôlant l'accès aux données de manière fine.

## Pipeline d'Autorisation

Le DynamicPermissionPolicyProvider crée des politiques d'autorisation ASP.NET Core à la volée à partir des attributs.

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

## Restrictions au Niveau des Champs

Les rôles peuvent restreindre l'accès à des champs spécifiques (ex: masquer 'salaire' ou 'numéro de sécurité sociale') dans les réponses de l'API.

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

## Clonage de Rôle (Anti-Escalade)

Pour éviter l'escalade de privilèges, un rôle cloné ne reçoit que les permissions que l'administrateur clonateur possède également.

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

## Propriétés de l'Entité Rôle

Le comportement et la protection des rôles sont gérés par des drapeaux (flags) du système.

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

## Endpoints API des Rôles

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

## Endpoints de Mon Locataire

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## Endpoints des Permissions

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [Authentification](../../technical-docs/03-features)
- [Multi-locataire (Multi-Tenancy)](../../technical-docs/03-features)

