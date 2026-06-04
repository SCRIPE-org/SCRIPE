# Groupes d'Utilisateurs (User Groups)

Affectation de rôles et de restrictions basée sur les groupes avec fusion additive lors de la connexion.

Fournit un moyen évolutif d'affecter des rôles et des restrictions au niveau des champs à un grand nombre d'administrateurs.

## Architecture

Chaque UserGroup appartient à un locataire unique et contient trois collections : Membres, Rôles et Restrictions.

**User Group Hierarchy**

```mermaid
graph TD
    tenant["Tenant"]
    group["UserGroup"]
    members["Members (Admins)"]
    roles["Assigned Roles"]
    restrictions["Field Restrictions"]
    jwt["JWT Claims"]
    tenant -->|"owns"| group
    group -->|"AdminUserGroup"| members
    group -->|"UserGroupRole"| roles
    group -->|"UserGroupRestriction"| restrictions
    members -->|"inherits"| jwt
    roles -->|"merge"| jwt
    restrictions -->|"merge"| jwt
```

## Modèle de Domaine

La fonctionnalité ajoute 4 entités au domaine d'Identité pour lier dynamiquement les groupes aux administrateurs.

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| UserGroup | Named container for batch assignments | NameEn, NameAr, Code, TenantId, IsActive, Description |
| AdminUserGroup | Many-to-many junction (Admin ↔ Group) | AdminId, UserGroupId, JoinedAt |
| UserGroupRole | Assigns a Role to a Group | UserGroupId, RoleId |
| UserGroupRestriction | Field-level restriction per permission | UserGroupId, PermissionCode, RestrictedFieldsJson |

<!-- UserGroup.cs — Domain Entity -->
<!-- highlight lines: 1, 12, 13, 17, 18, 19, 20 -->
```csharp
public class UserGroup : AuditableEntity<Guid>, ITenantAwareEntity
{
    [Required, MaxLength(200)]
    public string NameEn { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? NameAr { get; set; }

    [Required, MaxLength(100)]
    public string Code { get; set; } = string.Empty;

    public Guid TenantId { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public virtual Tenant Tenant { get; set; } = null!;
    public virtual ICollection<AdminUserGroup> Members { get; set; } = [];
    public virtual ICollection<UserGroupRole> Roles { get; set; } = [];
    public virtual ICollection<UserGroupRestriction> Restrictions { get; set; } = [];
}
```

## Fonctionnement lors de la Connexion

Les permissions effectives dans le JWT sont l'UNION des rôles directs et de tous les rôles hérités via les groupes.

**Login → Group Resolution → JWT**

```mermaid
graph LR
    login["Admin Login"]
    direct["Direct Roles"]
    groups["Group Roles + Restrictions"]
    merge["Union/Merge"]
    cache["Cache Prime"]
    jwt["JWT Token"]
    login -->|"AdminRoles"| direct
    login -->|"AdminUserGroups"| groups
    direct --> merge
    groups --> merge
    merge -->|"Effective perms"| cache
    cache --> jwt
```

> [!NOTE]
> Les rôles et restrictions de groupe sont additifs : ils ne peuvent qu'ÉTENDRE les restrictions (principe 'deny wins' ou le refus l'emporte).

## Gestion des Membres

Endpoints de type PUT idempotents pour ajouter et supprimer des membres.

| Operation | Method | Behavior |
| --- | --- | --- |
| Add Members | POST /usergroups/{id}/members | Idempotent — duplicates are silently ignored |
| Remove Member | DELETE /usergroups/{id}/members/{adminId} | Removes junction record; admin keeps direct roles |
| List Members | GET /usergroups/{id} | Detail response includes members array with admin metadata |

## Affectation des Rôles

Les rôles de groupe utilisent le modèle Nuke & Pave (le PUT remplace tout) pour une synchronisation stricte avec l'interface utilisateur.

## Restrictions de Champs

Les restrictions de groupes s'additionnent dynamiquement avec les autres restrictions directes de l'administrateur.

<!-- UserGroupRestriction Example -->
<!-- highlight lines: 3, 4, 11 -->
```json
// Group "Finance Team" restriction for "admins.view" permission
{
  "permissionCode": "admins.view",
  "restrictedFieldsJson": "["salary", "bankAccount", "ssn"]"
}

// At login, these fields are merged with direct role restrictions:
// Direct:   ["salary"]
// Group 1:  ["salary", "bankAccount", "ssn"]
// Group 2:  ["nationalId"]
// Effective: ["salary", "bankAccount", "ssn", "nationalId"]  ← UNION
```

## Opérations en Cascade

Les opérations de groupe massives peuvent éventuellement déclencher une suppression logique (soft-delete) en cascade de tous les administrateurs exclusifs.

**Cascade Delete Logic with Root Immunity**

```mermaid
graph TD
    trigger["Bulk Delete (Cascade = true)"]
    soft_del_group{{"Soft Delete Selected UserGroups"}}
    find_admins(["Retrieve Assigned Admins"])
    is_protected(["Check: IsProtected Admin?"])
    immune(["Skip (Root Admin Immune)"])
    soft_del_admin["Soft Delete Admin"]
    trigger --> soft_del_group
    soft_del_group --> find_admins
    find_admins --> is_protected
    is_protected -->|"Yes (System Root)"| immune
    is_protected -->|"No (Cascades)"| soft_del_admin
```

> [!NOTE]
> Les opérations en cascade ignorent automatiquement les Administrateurs Protégés (propriétaire du locataire).

## Endpoints de l'API (12)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | [Paginated list (SuperAdmin: all tenants)] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | [Groups for current user's tenant] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | [Full detail with members, roles, restrictions] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | [Groups for a specific tenant] | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | [Create group (specify tenant)] | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | [Create group for JWT tenant] | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | [Update group metadata] | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | [Soft-delete group] | user_groups.delete | -- |
| `POST` | `/api/v1/usergroups/bulk/activate` | [Bulk activate groups (supports Cascade Admins)] | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | [Bulk deactivate groups (supports Cascade Admins)] | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | [Bulk soft-delete groups (supports Cascade Admins)] | user_groups.delete | -- |
| `POST` | `/api/v1/usergroups/{id}/members` | [Add members (idempotent)] | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | [Remove member] | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/roles` | [Set roles (nuke-and-pave)] | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | [Set restrictions (nuke-and-pave)] | user_groups.update | -- |

## Module Frontend

Utilise le GenericCrudView avec 3 onglets pour gérer les membres, les rôles et les restrictions indépendamment.

| Route | View | Description |
| --- | --- | --- |
| /user-groups | UserGroupsView | CRUD list with GenericCrudView — search, paginate, create, edit, delete |
| /user-groups/[id] | UserGroupDetailView | 3-tab detail — Members, Roles, Restrictions with mutation support |

> [!NOTE]
> Les groupes d'utilisateurs sont cloisonnés par locataire. Les SuperAdmins ont une vue globale de l'ensemble.

---

## See Also

- [Rôles et Permissions (RBAC)](../../technical-docs/03-features)
- [Multi-locataire (Multi-Tenancy)](../../technical-docs/03-features)
- [Gestion des Utilisateurs](../../technical-docs/03-features)

