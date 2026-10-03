# User Groups

Group-based role and restriction assignment with tenant scoping, member management, and additive merge at login.

User Groups provide a scalable way to assign roles and field-level restrictions to large numbers of administrators. Instead of assigning roles individually to each admin, you create a group, add roles and restrictions to it, then add admins as members. All members automatically inherit the group's roles and restrictions on their next login.

## Architecture

Each UserGroup belongs to a tenant and has junction links: AdminUserGroup for members, UserGroupRole for roles, and UserGroupRestriction for field-level security. Relations are configured with Cascade Delete on the UserGroup side, so deleting a group automatically removes member links, roles, and restrictions, but Restrict Delete on the Tenant side prevents removing a Tenant with active groups.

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

## Domain Model & Configurations

The User Groups feature utilizes four domain entities: UserGroup (aggregate root), AdminUserGroup (many-to-many junction), UserGroupRole (many-to-many junction), and UserGroupRestriction (field restrictions). Database configurations enforce unique composite indexes on {TenantId, Code} for UserGroup, {AdminId, UserGroupId} for AdminUserGroup, and {UserGroupId, RoleId} for UserGroupRole to prevent duplicate mappings.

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

## How It Works at Login

At authentication, the AdminRepository implements a single-query projection pattern (GetWithRolesAsync) to fetch direct and group-inherited roles and restrictions in one database round-trip. Group-inherited roles are projected into synthetic AdminRole instances (with Id = Guid.Empty) and appended to the admin's Roles collection. AdminSecurityService then performs an additive union merge of role-level and group-level field restrictions (where 'deny wins' for FLS).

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
> Group roles and restrictions are additive — they can only expand an admin's effective restrictions, never remove direct role assignments. This matches the 'deny wins' security principle.

## Member Management

Adding members is idempotent — posting an admin ID that is already a member silently succeeds. Removing a member removes the junction record; the admin retains all directly-assigned roles. The member list is queryable with admin metadata (name, email, status).

## Role Assignment

Group roles use a nuke-and-pave pattern (PUT replaces all). This ensures the database always matches the UI state. Each role must belong to the same tenant as the group. Roles assigned via groups appear alongside directly-assigned roles in the admin's effective permission set.

## Field Restrictions

Group restrictions follow the same model as role-level RestrictedFields. Each restriction targets a specific permission code and lists the fields to hide. At login, the system takes the UNION of all restricted fields across direct roles and all group memberships — if any source restricts 'salary', it's restricted regardless of other assignments.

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

## Cascade Operations

User Groups support bulk operations (activate, deactivate, delete, and their filter-based -all variants). If cascadeAdmins is enabled, deactivation or soft-delete cascades to group members. Cascade operations automatically skip Protected Admins (like the tenant creator). If cascadeAdmins is false, any orphaned admin who loses all role assignments is automatically transferred to the SYSTEM_DEFAULT fallback role.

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
> Cascade operations automatically skip Protected Admins (like the tenant creator). This ensures that a massive group deletion cannot accidentally wipe out the tenant's primary recovery account.

## API Endpoints (18)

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

## Frontend Module

The frontend utilizes a clean MVVM pattern. UserGroupService communicates with the backend, UserGroupRepository validates contracts with Zod schema verification (UserGroupModelSchema), and UserGroupMapper maps response DTOs. The useUserGroupsViewModel coordinates CRUD states, including custom deleteDialog and statusDialog state handlers for cascading actions.

| Component/File | MVVM Pattern Role | Description / Responsibilities |
| --- | --- | --- |
| UserGroupService.ts | API Data Service | Communicates with backend PascalCase routes (/api/v1/UserGroups) and handles payload mapping. |
| UserGroupRepository.ts | Data Layer Repository | Mediates between UI and service. Leverages Zod schema validation to verify contract compliance. |
| UserGroupMapper.ts | Data Mapper | Converts response DTOs to UI domain entities, null-coalescing missing properties. |
| useUserGroupsViewModel.ts | Presentation ViewModel | Consumes repository via DI, drives table state, filters, and manages cascade delete/status modal dialogs. |
| UserGroupsView.tsx | Presentation View | Renders table columns, localized names, member badges, and links to bulk action execution. |
| UserGroupDetailView.tsx | Presentation View | Tabbed workspace details (Members, Roles, Restrictions) supporting nuke-and-pave updates. |

> [!NOTE]
> User Groups are tenant-scoped. SuperAdmins see all groups across tenants. Tenant admins can only manage groups within their own tenant. All mutations are audited and require the user_groups.* permission set.

---

## See Also

- [Roles & Permissions](../../technical-docs/03-module-identity)
- [Multi-Tenancy](../../technical-docs/03-module-identity)
- [User Management](../../technical-docs/03-module-identity)

