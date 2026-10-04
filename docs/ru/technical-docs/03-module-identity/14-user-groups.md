# Группы пользователей (User Groups)

Групповое назначение ролей и ограничений с привязкой к арендатору (tenant), управление участниками и аддитивное объединение при входе.

Группы пользователей предоставляют масштабируемый способ назначения ролей и ограничений на уровне полей для большого числа администраторов. Вместо назначения ролей каждому администратору индивидуально, вы создаете группу, добавляете в нее роли и ограничения, а затем добавляете администраторов в качестве участников. Все участники автоматически наследуют роли и ограничения группы при следующем входе в систему.

## Архитектура

Каждая группа UserGroup принадлежит арендатору и имеет связующие таблицы: AdminUserGroup для участников, UserGroupRole для ролей и UserGroupRestriction для безопасности на уровне полей (FLS). Связи настроены с каскадным удалением (Cascade Delete) на стороне UserGroup, поэтому удаление группы автоматически удаляет связи участников, роли и ограничения. Однако ограничение удаления (Restrict Delete) на стороне Tenant предотвращает удаление арендатора с активными группами пользователей.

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

## Модель домена и конфигурации

Функция групп пользователей использует четыре доменных сущности: UserGroup (агрегированный корень), AdminUserGroup (связующая таблица многие-ко-многим), UserGroupRole (связующая таблица многие-ко-многим) и UserGroupRestriction (ограничения полей). Конфигурации базы данных обеспечивают уникальные составные индексы на {TenantId, Code} для UserGroup, {AdminId, UserGroupId} для AdminUserGroup и {UserGroupId, RoleId} для UserGroupRole для предотвращения дублирования сопоставлений.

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

## Принцип работы при входе

При аутентификации репозиторий AdminRepository использует шаблон проекции одного запроса (GetWithRolesAsync) для извлечения прямых и унаследованных от группы ролей и ограничений за один круглый запрос к базе данных. Унаследованные ролями проецируются в виртуальные экземпляры AdminRole (с Id = Guid.Empty) и добавляются к коллекции ролей администратора. Затем служба безопасности администратора (AdminSecurityService) выполняет аддитивное объединение ограничений полей на уровне роли и группы (где при FLS приоритет имеет запрет 'Deny Wins').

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
> Групповые роли и ограничения являются аддитивными — они могут только расширять действующие ограничения администратора, но не удалять прямые назначения ролей. Это соответствует принципу безопасности 'запрет побеждает' (Deny Wins).

## Управление участниками

Добавление участников идемпотентно — передача идентификатора администратора, который уже является участником, завершается успешно без ошибок. Удаление участника удаляет запись в связующей таблице; администратор сохраняет все напрямую назначенные роли. Список участников можно запрашивать с метаданными администратора (имя, электронная почта, статус).

## Назначение ролей

Групповые роли используют шаблон полной очистки и замены (PUT заменяет всё). Это гарантирует, что база данных всегда точно соответствует состоянию интерфейса. Каждая роль должна принадлежать тому же арендатору, что и группа. Роли, назначенные через группы, отображаются наряду с напрямую назначенными ролями в действующем наборе разрешений администратора.

## Ограничения полей

Групповые ограничения следуют той же модели, что и RestrictedFields на уровне роли. Каждое ограничение нацелено на определенный код разрешения и перечисляет скрываемые поля. При входе система выполняет объединение (UNION) всех ограниченных полей во всех прямых ролях и во всех групповых членствах — если какой-либо источник ограничивает 'salary', оно будет ограничено независимо от других назначений.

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

## Каскадные операции

Группы пользователей поддерживают массовые операции (активация, деактивация, удаление и их варианты -all на основе фильтров). Если параметр cascadeAdmins включен, деактивация или мягкое удаление (Soft Delete) каскадно распространяются на участников группы. Каскадные операции автоматически пропускают защищенных администраторов (например, создателя арендатора). Если cascadeAdmins равен false, любой осиротевший администратор, потерявший все назначения ролей, автоматически переводится на резервную роль SYSTEM_DEFAULT.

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
> Каскадные операции автоматически пропускают защищенных администраторов (таких как создатель арендатора). Это гарантирует, что массовое удаление групп не сможет случайно стереть основную учетную запись восстановления арендатора.

## Точки доступа API (18)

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

## Фронтенд модуль

Фронтенд использует чистый шаблон MVVM. UserGroupService взаимодействует с бэкендом, UserGroupRepository проверяет контракты с помощью Zod-валидации (UserGroupModelSchema), а UserGroupMapper сопоставляет DTO ответов. Модель представления useUserGroupsViewModel координирует состояния CRUD, включая пользовательские обработчики состояний deleteDialog и statusDialog для каскадных действий.

| Component/File | MVVM Pattern Role | Description / Responsibilities |
| --- | --- | --- |
| UserGroupService.ts | API Data Service | Communicates with backend PascalCase routes (/api/v1/UserGroups) and handles payload mapping. |
| UserGroupRepository.ts | Data Layer Repository | Mediates between UI and service. Leverages Zod schema validation to verify contract compliance. |
| UserGroupMapper.ts | Data Mapper | Converts response DTOs to UI domain entities, null-coalescing missing properties. |
| useUserGroupsViewModel.ts | Presentation ViewModel | Consumes repository via DI, drives table state, filters, and manages cascade delete/status modal dialogs. |
| UserGroupsView.tsx | Presentation View | Renders table columns, localized names, member badges, and links to bulk action execution. |
| UserGroupDetailView.tsx | Presentation View | Tabbed workspace details (Members, Roles, Restrictions) supporting nuke-and-pave updates. |

> [!NOTE]
> Группы пользователей изолированы по арендаторам. Суперадминистраторы (SuperAdmins) видят все группы всех арендаторов. Администраторы арендаторов могут управлять только группами в своем арендаторе. Все изменения проверяются и требуют набора разрешений user_groups.*.

---

## See Also

- [Роли и права (RBAC)](../../technical-docs/03-module-identity)
- [Мультитенантность (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Управление пользователями](../../technical-docs/03-module-identity)

