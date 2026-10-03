# Groupes d'Utilisateurs (User Groups)

Assignation de rôles et de restrictions par groupe avec isolation de locataire, gestion des membres et fusion additive lors de la connexion.

Les groupes d'utilisateurs offrent un moyen évolutif d'assigner des rôles et des restrictions au niveau des champs à un grand nombre d'administrateurs. Au lieu d'assigner des rôles individuellement à chaque administrateur, vous créez un groupe, lui ajoutez des rôles et des restrictions, puis ajoutez des administrateurs en tant que membres. Tous les membres héritent automatiquement des rôles et des restrictions du groupe lors de leur prochaine connexion.

## Architecture

Chaque UserGroup appartient à un locataire (tenant) et possède des liens de jonction : AdminUserGroup pour les membres, UserGroupRole pour les rôles et UserGroupRestriction pour la sécurité au niveau des champs (FLS). Les relations sont configurées avec Cascade Delete du côté de UserGroup, ainsi la suppression d'un groupe supprime automatiquement les liens de membres, rôles et restrictions. Cependant, un Restrict Delete du côté de Tenant empêche la suppression d'un locataire contenant des groupes d'utilisateurs actifs.

**User Group Membership Mapping Tree**

```mermaid
graph TD
    tenant(["Tenant Entity"])
    group(["UserGroup (Aggregate Root)"])
    junction_member["AdminUserGroup Junction"]
    admin(["Admin User"])
    junction_role["UserGroupRole Junction"]
    role(["Role Entity"])
    restr{{"UserGroupRestriction"}}
    jwt(["Merged Claims Set (JWT)"])
    tenant -->|"1:N (Restrict Delete)"| group
    group -->|"1:N (Cascade Delete)"| junction_member
    junction_member -->|"N:1 (Cascade Delete)"| admin
    group -->|"1:N (Cascade Delete)"| junction_role
    junction_role -->|"N:1 (Restrict Delete)"| role
    group -->|"1:N (Cascade Delete)"| restr
    admin -->|"Inherits Group Roles"| jwt
    role -->|"Union Permissions"| jwt
    restr -->|"Union Field Restrictions"| jwt
```

## Modèle de Domaine & Configurations

La fonctionnalité de groupes d'utilisateurs utilise quatre entités de domaine : UserGroup (racine d'agrégat), AdminUserGroup (jonction plusieurs-à-plusieurs), UserGroupRole (jonction plusieurs-à-plusieurs) et UserGroupRestriction (restrictions de champs). Les configurations de base de données imposent des index composites uniques sur {TenantId, Code} pour UserGroup, {AdminId, UserGroupId} pour AdminUserGroup, et {UserGroupId, RoleId} pour UserGroupRole afin d'éviter les mappages en double.

| Entity | Purpose | Database Table | Keys & Composite Indexes | Cascade Deletion Rule |
| --- | --- | --- | --- | --- |
| UserGroup | Belongs to Tenant (or null for global groups). Group names are localizable. | UserGroups | PK: Id, Unique Composite: { TenantId, Code }, Indexes: TenantId, IsActive, IsDeleted | Tenant: Restrict (cannot delete Tenant if active groups exist). |
| AdminUserGroup | Links an Admin to a UserGroup (enrollment junction). | AdminUserGroups | PK: Id, Unique Composite: { AdminId, UserGroupId }, Indexes: AdminId, UserGroupId, IsDeleted | Admin: Cascade, UserGroup: Cascade (junction deleted if either side is removed). |
| UserGroupRole | Maps group memberships to RBAC Roles. | UserGroupRoles | PK: Id, Unique Composite: { UserGroupId, RoleId }, Indexes: UserGroupId, RoleId, IsDeleted | UserGroup: Cascade, Role: Restrict (cannot delete Role if mapped to active groups). |
| UserGroupRestriction | Defines group-level field restrictions per permission code. | UserGroupRestrictions | PK: Id, Indexes: UserGroupId, IsDeleted | UserGroup: Cascade (restrictions deleted when the group is deleted). |

#### UserGroup.cs

<!-- UserGroup.cs — Domain Entity -->
```csharp
public class UserGroup : AuditableEntity<Guid>
{
    [Required]
    [MaxLength(100)]
    public string NameEn { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string NameAr { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Code { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? DescriptionEn { get; set; }

    [MaxLength(500)]
    public string? DescriptionAr { get; set; }

    public Guid? TenantId { get; set; }

    public new bool IsActive { get; set; } = true;

    // Navigation Properties
    public virtual Tenant? Tenant { get; set; }
    public virtual ICollection<AdminUserGroup> AdminUserGroups { get; set; } = [];
    public virtual ICollection<UserGroupRole> UserGroupRoles { get; set; } = [];
    public virtual ICollection<UserGroupRestriction> UserGroupRestrictions { get; set; } = [];
}
```

#### UserGroupConfiguration.cs

<!-- UserGroupConfiguration.cs — EF Core Configuration -->
```csharp
public class UserGroupConfiguration : IEntityTypeConfiguration<UserGroup>
{
    public void Configure(EntityTypeBuilder<UserGroup> builder)
    {
        builder.ToTable("UserGroups");
        builder.HasKey(g => g.Id);

        builder.Property(g => g.NameEn).IsRequired().HasMaxLength(100);
        builder.Property(g => g.NameAr).IsRequired().HasMaxLength(100);
        builder.Property(g => g.Code).IsRequired().HasMaxLength(50);
        builder.Property(g => g.DescriptionEn).HasMaxLength(500);
        builder.Property(g => g.DescriptionAr).HasMaxLength(500);

        // Unique composite index per Tenant scope
        builder.HasIndex(g => new { g.TenantId, g.Code }).IsUnique();
        builder.HasIndex(g => g.TenantId);
        builder.HasIndex(g => g.IsActive);
        builder.HasIndex(g => g.IsDeleted);

        builder
            .HasOne(g => g.Tenant)
            .WithMany(t => t.UserGroups)
            .HasForeignKey(g => g.TenantId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
```

## Fonctionnement à la Connexion

Lors de l'authentification, l'AdminRepository implémente un modèle de projection à requête unique (GetWithRolesAsync) pour récupérer les rôles et restrictions directs et hérités du groupe en un seul aller-retour de base de données. Les rôles hérités du groupe sont projetés dans des instances synthétiques d'AdminRole (avec Id = Guid.Empty) et ajoutés à la collection de rôles de l'administrateur. L'AdminSecurityService effectue ensuite une fusion additive d'union des restrictions de champs au niveau du rôle et du groupe (le principe 'le refus l'emporte' s'applique pour FLS).

**Single-Query Projection & Additive Merge Flow**

```mermaid
graph LR
    login(["Admin Auth Trigger"])
    repo(["AdminRepository Single-Query"])
    direct_roles["Direct Roles"]
    group_roles["Group-Inherited Roles"]
    synthetic{{"Synthetic AdminRoles (Guid.Empty)"}}
    restrictions["Union-Merge FLS"]
    claims(["JWT Token & Claims"])
    login --> repo
    repo -->|"Project Direct"| direct_roles
    repo -->|"Project Inherited"| group_roles
    repo -->|"Project FLS"| restrictions
    group_roles -->|"Map In-Memory"| synthetic
    direct_roles -->|"Additive Merge"| restrictions
    synthetic -->|"Additive Merge"| restrictions
    restrictions -->|"Deny Wins Union"| claims
```

> [!NOTE]
> Les rôles et restrictions de groupe sont additifs — ils ne peuvent qu'élargir les restrictions effectives d'un administrateur, sans jamais supprimer les affectations de rôles directes. Cela correspond au principe de sécurité 'le refus l'emporte' (Deny Wins).

## Gestion des Membres

L'ajout de membres est idempotent — l'envoi d'un ID d'administrateur déjà membre réussit silencieusement. La suppression d'un membre supprime l'enregistrement de jonction ; l'administrateur conserve tous les rôles directement assignés. La liste des membres peut être interrogée avec les métadonnées de l'administrateur (nom, e-mail, statut).

## Assignation de Rôles

Les rôles de groupe utilisent un modèle nuke-and-pave (PUT remplace tout). Cela garantit que la base de données correspond toujours exactement à l'état de l'interface utilisateur. Chaque rôle doit appartenir au même locataire que le groupe. Les rôles attribués via les groupes apparaissent aux côtés des rôles directement attribués dans l'ensemble d'autorisations effectives de l'administrateur.

## Restrictions de Champs

Les restrictions de groupe suivent le même modèle que les RestrictedFields au niveau du rôle. Chaque restriction cible un code d'autorisation spécifique et répertorie les champs à masquer. Lors de la connexion, le système effectue l'UNION de tous les champs restreints à travers les rôles directs et toutes les adhésions aux groupes — si une source restreint 'salary', il sera restreint quelles que soient les autres affectations.

<!-- UserGroupRestriction Configuration Example -->
```json
// Group-level field restriction stored in UserGroupRestrictions table
{
  "permissionCode": "admins.view",
  "restrictedFieldsJson": "[\"salary\", \"bankAccount\", \"ssn\"]"
}

// Additive Field-Level Security Merging Example:
// 1. Direct role restrictions:     ["salary"]
// 2. UserGroup A restrictions:    ["salary", "bankAccount", "ssn"]
// 3. UserGroup B restrictions:    ["nationalId"]
// 4. Merged result in JWT:        ["salary", "bankAccount", "ssn", "nationalId"] (Union - Deny Wins)
```

## Opérations en Cascade

Les groupes d'utilisateurs prennent en charge les opérations en bloc (activer, désactiver, supprimer et leurs variantes -all basées sur des filtres). Si cascadeAdmins est activé, la désactivation ou la suppression logique (Soft Delete) se propage aux membres du groupe. Les opérations en cascade ignorent automatiquement les administrateurs protégés (comme le créateur du locataire). Si cascadeAdmins est false, tout administrateur orphelin qui perd toutes ses affectations de rôles est automatiquement transféré vers le rôle de secours SYSTEM_DEFAULT.

**Cascading Delete & Status Toggle Logic**

```mermaid
graph TD
    request(["UserGroup Operation (Delete/Deactivate)"])
    cascade_check(["Is cascadeAdmins == true?"])
    group_op{{"Update/Soft-Delete UserGroup"}}
    find_members["Query Enrolled Members"]
    admin_check(["Is Admin Protected (Tenant Creator)?"])
    skip_admin(["Skip Admin (Immunity Safeguard)"])
    admin_op["Deactivate/Soft-Delete Admin"]
    orphan_check(["Is Orphaned (No direct/other group roles)?"])
    fallback_role{{"Assign SYSTEM_DEFAULT Fallback Role"}}
    retain_admin(["Retain Admin Account Active"])
    request --> group_op
    group_op --> cascade_check
    cascade_check -->|"Yes"| find_members
    cascade_check -->|"No"| orphan_check
    find_members --> admin_check
    admin_check -->|"Yes"| skip_admin
    admin_check -->|"No"| admin_op
    orphan_check -->|"Yes"| fallback_role
    orphan_check -->|"No"| retain_admin
```

> [!WARNING]
> Les opérations en cascade ignorent automatiquement les administrateurs protégés (comme le créateur du locataire). Cela garantit qu'une suppression massive de groupe ne puisse pas effacer accidentellement le compte de récupération principal du locataire.

## Points de Terminaison API (18)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/UserGroups` | [Paginated list (filterable by TenantId, search, status)] | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/myTenantGroups` | [Paginated groups for current user's Tenant scope] | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/{id}` | [Detail response (contains active members, roles, and restrictions)] | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/byTenantId/{tenantId}` | [All groups belonging to a specific TenantId (SuperAdmin only)] | user_groups.view | -- |
| `POST` | `/api/v1/UserGroups` | [Create User Group for an explicit Tenant] | user_groups.create | -- |
| `POST` | `/api/v1/UserGroups/createForMyTenant` | [Create User Group bound to current tenant scope] | user_groups.create | -- |
| `PUT` | `/api/v1/UserGroups/{id}` | [Update metadata and perform nuke-and-pave of RoleIds] | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{id}` | [Soft-delete User Group (supports cascadeAdmins query param)] | user_groups.delete | -- |
| `POST` | `/api/v1/UserGroups/{groupId}/members` | [Add members (admins) to a group (idempotent)] | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{groupId}/members/{adminId}` | [Remove member admin from a group] | user_groups.update | -- |
| `PUT` | `/api/v1/UserGroups/{groupId}/roles` | [Nuke-and-pave sync of group roles] | user_groups.update | -- |
| `PUT` | `/api/v1/UserGroups/{groupId}/restrictions` | [Nuke-and-pave sync of field restrictions] | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/activate` | [Bulk activate groups (supports cascadeAdmins body property)] | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate` | [Bulk deactivate groups (supports cascadeAdmins body property)] | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete` | [Bulk soft-delete groups (supports cascadeAdmins body property)] | user_groups.delete | -- |
| `POST` | `/api/v1/UserGroups/bulk/activate-all` | [Bulk activate all matching filter (supports cascadeAdmins)] | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate-all` | [Bulk deactivate all matching filter (supports cascadeAdmins)] | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete-all` | [Bulk soft-delete all matching filter (supports cascadeAdmins)] | user_groups.delete | -- |

## Module Frontend

Le frontend utilise un modèle MVVM propre. UserGroupService communique avec le backend, UserGroupRepository valide les contrats avec la vérification du schéma Zod (UserGroupModelSchema), et UserGroupMapper mappe les DTO de réponse. Le useUserGroupsViewModel coordonne les états CRUD, y compris les gestionnaires d'état personnalisés deleteDialog et statusDialog pour les actions en cascade.

| Component/File | MVVM Pattern Role | Description / Responsibilities |
| --- | --- | --- |
| UserGroupService.ts | API Data Service | Communicates with backend PascalCase routes (/api/v1/UserGroups) and handles payload mapping. |
| UserGroupRepository.ts | Data Layer Repository | Mediates between UI and service. Leverages Zod schema validation to verify contract compliance. |
| UserGroupMapper.ts | Data Mapper | Converts response DTOs to UI domain entities, null-coalescing missing properties. |
| useUserGroupsViewModel.ts | Presentation ViewModel | Consumes repository via DI, drives table state, filters, and manages cascade delete/status modal dialogs. |
| UserGroupsView.tsx | Presentation View | Renders table columns, localized names, member badges, and links to bulk action execution. |
| UserGroupDetailView.tsx | Presentation View | Tabbed workspace details (Members, Roles, Restrictions) supporting nuke-and-pave updates. |

> [!NOTE]
> Les groupes d'utilisateurs sont isolés par locataire. Les SuperAdmins voient tous les groupes de tous les locataires. Les administrateurs de locataire ne peuvent gérer que les groupes de leur propre locataire. Toutes les mutations sont auditées et nécessitent le jeu d'autorisations user_groups.*.

---

## See Also

- [Rôles et Permissions (RBAC)](../../technical-docs/03-module-identity)
- [Multi-locataire (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Gestion des Utilisateurs](../../technical-docs/03-module-identity)

