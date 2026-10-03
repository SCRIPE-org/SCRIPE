# Grupos de Usuarios (User Groups)

Asignación de roles y restricciones basada en grupos con delimitación de inquilino (tenant), gestión de miembros y fusión aditiva al iniciar sesión.

Los grupos de usuarios proporcionan una forma escalable de asignar roles y restricciones a nivel de campo a una gran cantidad de administradores. En lugar de asignar roles individualmente a cada administrador, usted crea un grupo, le agrega roles y restricciones, y luego agrega administradores como miembros. Todos los miembros heredan automáticamente los roles y restricciones del grupo en su próximo inicio de sesión.

## Arquitectura

Cada UserGroup pertenece a un inquilino y tiene enlaces de unión: AdminUserGroup para miembros, UserGroupRole para roles y UserGroupRestriction para la seguridad a nivel de campo (FLS). Las relaciones están configuradas con Cascade Delete en el lado de UserGroup, por lo que eliminar un grupo elimina automáticamente los enlaces de miembros, roles y restricciones. Sin embargo, un Restrict Delete en el lado de Tenant evita la eliminación de un inquilino que contenga grupos de usuarios activos.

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

## Modelo de Dominio & Configuraciones

La funcionalidad de grupos de usuarios utiliza cuatro entidades de dominio: UserGroup (raíz agregada), AdminUserGroup (unión de muchos a muchos), UserGroupRole (unión de muchos a muchos) y UserGroupRestriction (restricciones de campo). Las configuraciones de la base de datos imponen índices compuestos únicos en {TenantId, Code} para UserGroup, {AdminId, UserGroupId} para AdminUserGroup y {UserGroupId, RoleId} para UserGroupRole para evitar mapeos duplicados.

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

## Cómo Funciona al Iniciar Sesión

Durante la autenticación, el AdminRepository implementa un patrón de proyección de consulta única (GetWithRolesAsync) para recuperar roles y restricciones directos y heredados de grupos en un solo viaje de ida y vuelta a la base de datos. Los roles heredados de grupos se proyectan en instancias sintéticas de AdminRole (con Id = Guid.Empty) y se añaden a la colección de roles del administrador. Luego, el AdminSecurityService realiza una fusión de unión aditiva de las restricciones de campo a nivel de rol y de grupo (donde 'el rechazo gana' para FLS).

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
> Los roles y restricciones de grupo son aditivos: solo pueden expandir las restricciones efectivas de un administrador, nunca eliminar las asignaciones de roles directas. Esto coincide con el principio de seguridad 'el rechazo gana' (Deny Wins).

## Gestión de Miembros

Agregar miembros es idempotente: enviar un ID de administrador que ya es miembro tiene éxito silenciosamente. Eliminar un miembro elimina el registro de unión; el administrador conserva todos los roles asignados directamente. La lista de miembros se puede consultar con los metadatos del administrador (nombre, correo electrónico, estado).

## Asignación de Roles

Los roles de grupo utilizan un patrón de reemplazo total (PUT reemplaza todo). Esto garantiza que la base de datos coincida exactamente con el estado de la interfaz de usuario. Cada rol debe pertenecer al mismo inquilino que el grupo. Los roles asignados a través de grupos aparecen junto a los roles directamente asignados en el conjunto de permisos efectivos del administrador.

## Restricciones de Campo

Las restricciones de grupo siguen el mismo modelo que RestrictedFields a nivel de rol. Cada restricción se dirige a un código de permiso específico y enumera los campos a ocultar. Al iniciar sesión, el sistema realiza la UNIÓN de todos los campos restringidos a través de los roles directos y todos los grupos miembros: si cualquier fuente restringe 'salary', se restringirá independientemente de otras asignaciones.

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

## Operaciones en Cascada

Los grupos de usuarios admiten operaciones masivas (activar, desactivar, eliminar y sus variantes -all basadas en filtros). Si cascadeAdmins está habilitado, la desactivación o eliminación lógica (Soft Delete) se extiende a los miembros del grupo. Las operaciones en cascada omiten automáticamente a los administradores protegidos (como el creador del inquilino). Si cascadeAdmins es false, cualquier administrador huérfano que pierda todas las asignaciones de roles se transfiere automáticamente al rol de respaldo SYSTEM_DEFAULT.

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
> Las operaciones en cascada omiten automáticamente a los administradores protegidos (como el creador del inquilino). Esto garantiza que una eliminación masiva de grupos no pueda borrar accidentalmente la cuenta de recuperación principal del inquilino.

## Endpoints de la API (18)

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

## Módulo Frontend

El frontend utiliza un patrón MVVM limpio. UserGroupService se comunica con el backend, UserGroupRepository valida los contratos con la verificación del esquema Zod (UserGroupModelSchema) y UserGroupMapper mapea los DTO de respuesta. El useUserGroupsViewModel coordina los estados CRUD, incluidos los controladores de estado personalizados deleteDialog y statusDialog para acciones en cascada.

| Component/File | MVVM Pattern Role | Description / Responsibilities |
| --- | --- | --- |
| UserGroupService.ts | API Data Service | Communicates with backend PascalCase routes (/api/v1/UserGroups) and handles payload mapping. |
| UserGroupRepository.ts | Data Layer Repository | Mediates between UI and service. Leverages Zod schema validation to verify contract compliance. |
| UserGroupMapper.ts | Data Mapper | Converts response DTOs to UI domain entities, null-coalescing missing properties. |
| useUserGroupsViewModel.ts | Presentation ViewModel | Consumes repository via DI, drives table state, filters, and manages cascade delete/status modal dialogs. |
| UserGroupsView.tsx | Presentation View | Renders table columns, localized names, member badges, and links to bulk action execution. |
| UserGroupDetailView.tsx | Presentation View | Tabbed workspace details (Members, Roles, Restrictions) supporting nuke-and-pave updates. |

> [!NOTE]
> Los grupos de usuarios están delimitados por inquilino. Los SuperAdmins ven todos los grupos de todos los inquilinos. Los administradores de inquilino solo pueden administrar grupos dentro de su propio inquilino. Todas las mutaciones se auditan y requieren el conjunto de permisos user_groups.*.

---

## See Also

- [Roles y Permisos (RBAC)](../../technical-docs/03-module-identity)
- [Multitenencia (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Gestión de Usuarios](../../technical-docs/03-module-identity)

