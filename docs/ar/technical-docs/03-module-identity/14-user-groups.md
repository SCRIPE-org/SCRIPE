# مجموعات المستخدمين (User Groups)

تعيين الأدوار والقيود المستند إلى المجموعات مع تحديد نطاق المستأجر، وإدارة الأعضاء، والدمج التضافي عند تسجيل الدخول.

توفر مجموعات المستخدمين طريقة قابلة للتطوير لتعيين الأدوار والقيود على مستوى الحقول لأعداد كبيرة من المسؤولين. بدلاً من تعيين الأدوار بشكل فردي لكل مسؤول، يمكنك إنشاء مجموعة وتعيين الأدوار والقيود لها، ثم إضافة المسؤولين كأعضاء. يرث جميع الأعضاء تلقائياً أدوار المجموعة وقيودها عند تسجيل دخولهم التالي.

## البنية الهيكلية

تنتمي كل مجموعة مستخدمين (UserGroup) إلى مستأجر معين، وتتضمن روابط ربط مشتركة: AdminUserGroup للأعضاء، و UserGroupRole للأدوار، و UserGroupRestriction لتقييد الحقول (FLS). تم تكوين العلاقات باستخدام الحذف المتتالي (Cascade Delete) من جهة مجموعة المستخدمين، بحيث يؤدي حذف المجموعة تلقائياً إلى حذف روابط الأعضاء والأدوار والقيود؛ في حين يمنع الحذف المقيد (Restrict Delete) من جهة المستأجر حذف أي مستأجر يحتوي على مجموعات مستخدمين نشطة.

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

## نموذج النطاق والتكوينات

تستخدم ميزة مجموعات المستخدمين أربعة كيانات في نطاق الهوية: UserGroup (الجذر التجميعي)، و AdminUserGroup (جدول ربط متعدد لمتعدد)، و UserGroupRole (جدول ربط أدوار متعدد لمتعدد)، و UserGroupRestriction (تقييدات الحقول). تفرض تكوينات قاعدة البيانات فهارس مركبة فريدة على {TenantId, Code} لـ UserGroup، و {AdminId, UserGroupId} لـ AdminUserGroup، و {UserGroupId, RoleId} لـ UserGroupRole لمنع التعيينات المكررة.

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

## كيف يعمل عند تسجيل الدخول

عند المصادقة، يطبق مستودع المسؤولين (AdminRepository) نمط الإسقاط أحادي الاستعلام (GetWithRolesAsync) لجلب الأدوار والقيود المباشرة والموروثة من المجموعات في رحلة واحدة لقاعدة البيانات. يتم إسقاط الأدوار الموروثة من المجموعات ككائنات AdminRole وهمية في الذاكرة (مع معرف Id = Guid.Empty) وإلحاقها بمجموعة أدوار المسؤول. بعد ذلك، تقوم خدمة أمان المسؤول (AdminSecurityService) بدمج تقييدات الحقول على مستوى الدور والمجموعة دمجاً تضافياً (حيث يسود التقييد في FLS).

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
> أدوار المجموعة وقيودها إضافية — لا يمكنها إلا توسيع القيود الفعلية للمسؤول، ولا يمكنها إزالة تعيينات الأدوار المباشرة. هذا يطابق مبدأ الأمان 'المنع يفوز' (Deny Wins).

## إدارة الأعضاء

إضافة الأعضاء عملية غير متأثرة بالتكرار (Idempotent) — فإضافة معرف مسؤول موجود بالفعل كعضو تنجح بصمت. يؤدي إزالة عضو إلى حذف سجل جدول الربط، مع احتفاظ المسؤول بجميع الأدوار المعينة له مباشرة. قائمة الأعضاء قابلة للاستعلام مع البيانات الوصفية للمسؤول (الاسم، البريد الإلكتروني، الحالة).

## تعيين الأدوار

تستخدم أدوار المجموعة نمط المسح وإعادة الإنشاء (Nuke-and-Pave) حيث يستبدل طلب PUT جميع الأدوار الحالية. يضمن ذلك مطابقة قاعدة البيانات لواجهة المستخدم تماماً. يجب أن ينتمي كل دور إلى نفس مستأجر المجموعة. تظهر الأدوار المعينة عبر المجموعات إلى جانب الأدوار المعينة مباشرة في مجموعة الأذونات الفعلية للمسؤول.

## تقييدات الحقول

تتبع تقييدات المجموعة نفس نموذج حقول القيود (RestrictedFields) على مستوى الدور. يستهدف كل تقييد رمز إذن معين ويسرد الحقول المراد إخفاؤها. عند تسجيل الدخول، يأخذ النظام اتحاد (UNION) جميع الحقول المقيدة عبر الأدوار المباشرة وجميع عضويات المجموعات — إذا قام أي مصدر بتقييد حقل 'الراتب' (salary)، فسيتم تقييده بغض النظر عن التعيينات الأخرى.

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

## العمليات المتتالية (Cascade Operations)

تدعم مجموعات المستخدمين العمليات المجمعة (التنشيط، إلغاء التنشيط، الحذف، والمتغيرات القائمة على الفلترة -all). إذا تم تمكين cascadeAdmins، ينتقل إلغاء التنشيط أو الحذف اللطيف (Soft Delete) تلقائياً إلى أعضاء المجموعة. تتخطى العمليات المتتالية تلقائياً المسؤولين المحميين (مثل منشئ المستأجر). إذا كان cascadeAdmins خطأ (false)، فإن أي مسؤول يفقد جميع تعيينات أدواره يتم نقله تلقائياً إلى الدور الافتراضي للنظام SYSTEM_DEFAULT.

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
> تتخطى العمليات المتتالية تلقائياً المسؤولين المحميين (مثل منشئ المستأجر). يضمن ذلك ألا يؤدي حذف مجموعة ضخم إلى إزالة حساب الاسترداد الرئيسي للمسؤول بالخطأ.

## نقاط نهاية الـ API (18)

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

## وحدة الواجهة الأمامية

تستخدم الواجهة الأمامية نمط MVVM نظيفاً. تتواصل خدمة UserGroupService مع الخلفية، وتتحقق مستودعات UserGroupRepository من العقود باستخدام نموذج Zod للمطابقة (UserGroupModelSchema)، ويقوم المحول UserGroupMapper برسم خرائط استجابات DTO. ينسق النموذج المرئي useUserGroupsViewModel حالات CRUD، بما في ذلك معالجات النوافذ المنبثقة المخصصة للحذف والتعطيل المتتالي (deleteDialog و statusDialog).

| Component/File | MVVM Pattern Role | Description / Responsibilities |
| --- | --- | --- |
| UserGroupService.ts | API Data Service | Communicates with backend PascalCase routes (/api/v1/UserGroups) and handles payload mapping. |
| UserGroupRepository.ts | Data Layer Repository | Mediates between UI and service. Leverages Zod schema validation to verify contract compliance. |
| UserGroupMapper.ts | Data Mapper | Converts response DTOs to UI domain entities, null-coalescing missing properties. |
| useUserGroupsViewModel.ts | Presentation ViewModel | Consumes repository via DI, drives table state, filters, and manages cascade delete/status modal dialogs. |
| UserGroupsView.tsx | Presentation View | Renders table columns, localized names, member badges, and links to bulk action execution. |
| UserGroupDetailView.tsx | Presentation View | Tabbed workspace details (Members, Roles, Restrictions) supporting nuke-and-pave updates. |

> [!NOTE]
> يتم نطاق مجموعات المستخدمين على مستوى المستأجر. يرى المشرفون الفائقون (SuperAdmins) جميع المجموعات عبر المستأجرين. يمكن لمديري المستأجر إدارة المجموعات داخل مستأجرهم فقط. يتم تدقيق جميع التغييرات وتتطلب أذونات user_groups.*.

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-module-identity)
- [تعدد الوحدات (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [إدارة المستخدمين](../../technical-docs/03-module-identity)

