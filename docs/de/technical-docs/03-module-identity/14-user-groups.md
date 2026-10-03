# Benutzergruppen (User Groups)

Gruppenbasierte Rollen- und Einschränkungszuweisung mit Mandantenscope, Mitgliederverwaltung und additivem Merge beim Login.

Benutzergruppen bieten eine skalierbare Methode zur Zuweisung von Rollen und Feldeinschränkungen für eine große Anzahl von Administratoren. Anstatt jedem Admin einzeln Rollen zuzuweisen, erstellen Sie eine Gruppe, fügen ihr Rollen und Einschränkungen hinzu und tragen Admins als Mitglieder ein. Alle Mitglieder erben automatisch die Rollen und Einschränkungen der Gruppe bei ihrem nächsten Login.

## Architektur

Jede UserGroup gehört zu einem Mandanten und besitzt Junction-Verbindungen: AdminUserGroup für Mitglieder, UserGroupRole für Rollen und UserGroupRestriction für Feldeinschränkungen (FLS). Die Beziehungen sind auf der UserGroup-Seite mit Cascade Delete konfiguriert, sodass das Löschen einer Gruppe automatisch Mitgliedschaften, Rollen und Einschränkungen entfernt. Ein Restrict Delete auf der Tenant-Seite verhindert jedoch das Löschen eines Mandanten mit aktiven Benutzergruppen.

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

## Domain-Modell & Konfigurationen

Das Benutzergruppen-Feature nutzt vier Domain-Entitäten: UserGroup (Aggregate Root), AdminUserGroup (n:m Junction), UserGroupRole (n:m Junction) und UserGroupRestriction (Feldeinschränkungen). Datenbankkonfigurationen erzwingen eindeutige zusammengesetzte Indizes auf {TenantId, Code} für UserGroup, {AdminId, UserGroupId} für AdminUserGroup und {UserGroupId, RoleId} für UserGroupRole, um doppelte Mappings zu verhindern.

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

## Funktionsweise beim Login

Bei der Authentifizierung nutzt das AdminRepository ein Single-Query-Projektionsmuster (GetWithRolesAsync), um direkte sowie gruppenvererbte Rollen und Einschränkungen in einem einzigen Datenbank-Roundtrip abzurufen. Gruppenvererbte Rollen werden als synthetische AdminRole-Instanzen (mit Id = Guid.Empty) im Speicher abgebildet und an die Rollen-Sammlung des Admins angehängt. Der AdminSecurityService führt anschließend einen additiven Union-Merge von Rollen- und Gruppeneinschränkungen durch (wobei 'Deny Wins' für FLS gilt).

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
> Gruppenrollen und -einschränkungen sind additiv – sie können die effektiven Einschränkungen eines Admins nur erweitern, niemals direkte Rollenzuweisungen entfernen. Dies entspricht dem Sicherheitsprinzip 'Deny Wins'.

## Mitgliederverwaltung

Das Hinzufügen von Mitgliedern ist idempotent – das Übermitteln einer bereits vorhandenen Admin-ID ist geräuschlos erfolgreich. Das Entfernen eines Mitglieds löscht den Junction-Datensatz; der Admin behält alle direkt zugewiesenen Rollen. Die Mitgliederliste kann mit Admin-Metadaten (name, E-Mail, Status) abgefragt werden.

## Rollenzuweisung

Gruppenrollen verwenden ein Nuke-and-Pave-Muster (PUT ersetzt alle). Dies stellt sicher, dass die Datenbank immer exakt mit dem UI-Zustand übereinstimmt. Jede Rolle muss zum selben Mandanten wie die Gruppe gehören. Über Gruppen zugewiesene Rollen erscheinen neben direkt zugewiesenen Rollen im effektiven Berechtigungssatz des Admins.

## Feldeinschränkungen

Gruppeneinschränkungen folgen demselben Modell wie RestrictedFields auf Rollenebene. Jede Einschränkung zielt auf einen bestimmten Berechtigungscode ab und listet die auszublendenden Felder auf. Beim Login bildet das System die UNION aller eingeschränkten Felder über direkte Rollen und alle Gruppenmitgliedschaften – schränkt eine Quelle 'salary' ein, ist es unabhängig von anderen Zuweisungen eingeschränkt.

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

## Kaskadierende Operationen

Benutzergruppen unterstützen Massenoperationen (Aktivieren, Deaktivieren, Löschen und ihre filterbasierten -all Varianten). Wenn cascadeAdmins aktiviert ist, kaskadiert die Deaktivierung oder das Soft-Delete auf die Gruppenmitglieder. Kaskadierende Operationen überspringen automatisch geschützte Admins (wie den Mandantenersteller). Wenn cascadeAdmins false ist, wird jeder verwaiste Admin, der alle Rollenzuweisungen verliert, automatisch der Fallback-Rolle SYSTEM_DEFAULT zugewiesen.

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
> Kaskadierende Operationen überspringen automatisch geschützte Admins (wie den Mandantenersteller). Dies stellt sicher, dass eine massive Gruppenlöschung nicht versehentlich das primäre Wiederherstellungskonto des Mandanten löscht.

## API-Endpunkte (18)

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

## Frontend-Modul

Das Frontend nutzt ein sauberes MVVM-Muster. Der UserGroupService kommuniziert mit dem Backend, das UserGroupRepository validiert Verträge via Zod-Schema-Verifizierung (UserGroupModelSchema) und der UserGroupMapper transformiert Antwort-DTOs. Das useUserGroupsViewModel koordiniert CRUD-Zustände, einschließlich benutzerdefinierter deleteDialog- und statusDialog-Status-Handler für kaskadierende Aktionen.

| Component/File | MVVM Pattern Role | Description / Responsibilities |
| --- | --- | --- |
| UserGroupService.ts | API Data Service | Communicates with backend PascalCase routes (/api/v1/UserGroups) and handles payload mapping. |
| UserGroupRepository.ts | Data Layer Repository | Mediates between UI and service. Leverages Zod schema validation to verify contract compliance. |
| UserGroupMapper.ts | Data Mapper | Converts response DTOs to UI domain entities, null-coalescing missing properties. |
| useUserGroupsViewModel.ts | Presentation ViewModel | Consumes repository via DI, drives table state, filters, and manages cascade delete/status modal dialogs. |
| UserGroupsView.tsx | Presentation View | Renders table columns, localized names, member badges, and links to bulk action execution. |
| UserGroupDetailView.tsx | Presentation View | Tabbed workspace details (Members, Roles, Restrictions) supporting nuke-and-pave updates. |

> [!NOTE]
> Benutzergruppen sind mandantengebunden. SuperAdmins sehen alle Gruppen über Mandanten hinweg. Mandanten-Admins können nur Gruppen innerhalb ihres eigenen Mandanten verwalten. Alle Mutationen werden auditiert und erfordern das user_groups.* Berechtigungsset.

---

## See Also

- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-module-identity)
- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Benutzerverwaltung](../../technical-docs/03-module-identity)

