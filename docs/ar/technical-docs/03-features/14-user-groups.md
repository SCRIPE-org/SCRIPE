# مجموعات المستخدمين (User Groups)

تعيين الأدوار والقيود المستند إلى المجموعات مع نطاق المستأجر والدمج التضافي.

توفر مجموعات المستخدمين طريقة قابلة للتطوير لتعيين الأدوار والقيود على مستوى الحقول لأعداد كبيرة من المشرفين.

## البنية

تنتمي كل مجموعة مستخدمين إلى مستأجر واحد وتتكون من ثلاثة أقسام: الأعضاء، الأدوار، والقيود.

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

## نموذج النطاق (Domain Model)

الكيانات الخاصة بمجموعات المستخدمين في وحدة الهوية.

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

## كيف يعمل عند تسجيل الدخول

عند دخول المشرف، تُجمع كل الأدوار من كل المجموعات بالدمج التضافي.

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
> أدوار المجموعة والقيود تكون إضافية — لا يمكنها أبدًا إزالة التعيينات المباشرة للدور.

## إدارة الأعضاء

إضافة الأعضاء لا تتأثر بالتكرار (Idempotent).

| Operation | Method | Behavior |
| --- | --- | --- |
| Add Members | POST /usergroups/{id}/members | Idempotent — duplicates are silently ignored |
| Remove Member | DELETE /usergroups/{id}/members/{adminId} | Removes junction record; admin keeps direct roles |
| List Members | GET /usergroups/{id} | Detail response includes members array with admin metadata |

## تعيين الأدوار

تتبع تعيينات أدوار المجموعة نمط Nuke and Pave للتأكد من مطابقة قاعدة البيانات لواجهة المستخدم تمامًا.

## تقييدات الحقول

تتبع تقييدات المجموعة نفس نموذج الأدوار وتدمج جميع القيود بشكل موحد.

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

## العمليات المتتالية (Cascade Operations)

تدعم المجموعات العمليات المجمعة الضخمة والحذف المتتالي (Soft Delete) للمشرفين المنتمين بشكل حصري لها.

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
> تتخطى العمليات المتتالية المشرفين المحميين بشكل آمن للحفاظ عليهم.

## نقاط نهاية الـ API (12)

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

## وحدة الواجهة الأمامية

تتبع وحدة الواجهة الأمامية هيكل SCRIPE القياسي، وتقدم قائمة وأقسام للتحكم المستقل.

| Route | View | Description |
| --- | --- | --- |
| /user-groups | UserGroupsView | CRUD list with GenericCrudView — search, paginate, create, edit, delete |
| /user-groups/[id] | UserGroupDetailView | 3-tab detail — Members, Roles, Restrictions with mutation support |

> [!NOTE]
> يتم نطاقها للمستأجر ومراجعتها أمنياً بعناية.

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)
- [تعدد المستأجرين (Multi-Tenancy)](../../technical-docs/03-features)
- [إدارة المستخدمين](../../technical-docs/03-features)

