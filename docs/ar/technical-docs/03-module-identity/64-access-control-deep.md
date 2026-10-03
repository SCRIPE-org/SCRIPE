# التعمق في التحكم بالوصول

توثيق على مستوى الكيان لـ AdminRole (تقاطع تعيين الأدوار مع نطاق المستأجر وانتهاء الصلاحية) وAdminUserGroup (عضوية المجموعة) وUserGroupRestriction (قيود الحقول التراكمية لأعضاء المجموعة).

يُبنى نظام التحكم بالوصول في SCRIPE على ثلاثة كيانات تقاطع/قيود. يربط AdminRole مسؤولًا بدور، اختياريًا محدد النطاق بمستأجر معين مع تاريخ انتهاء اختياري. يربط AdminUserGroup مسؤولًا بمجموعة مستخدمين، منحًا جميع الأدوار التي ترثها المجموعة. يعرّف UserGroupRestriction قيودًا على مستوى الحقول تُطبَّق بشكل تراكمي (UNION) على استجابات API لجميع أعضاء المجموعة.

## كيان AdminRole

AdminRole هو كيان التقاطع بين Admin وRole. يمكّن نطاق TenantId مسؤولًا واحدًا من امتلاك أدوار مختلفة عبر مستأجرين مختلفين. InheritToChildren يتتالى الدور لجميع المستأجرين الفرعيين في التسلسل الهرمي. ExpiresAt يتيح منح الدور محدود الوقت للمقاولين أو الوصول المؤقت.

| Field | Type | Notes |
| --- | --- | --- |
| AdminId | Guid | FK → Admin receiving the role assignment |
| RoleId | Guid | FK → Role being assigned |
| TenantId | Guid? | Tenant scope for this assignment. null = platform-level role. GUID = tenant-scoped role (admin only has this role when operating within that tenant) |
| InheritToChildren | bool | When true, this role assignment cascades to child tenants in a tenant hierarchy |
| ExpiresAt | DateTime? | Optional expiry for time-limited role grants. null = permanent |
| AssignedBy | Guid? | The admin who created this assignment (kept alongside AuditableEntity.CreatedBy for explicit tracking) |

<!-- Identity.Domain/Entities/AdminRole.cs -->
```csharp
public class AdminRole : AuditableEntity<Guid>
{
    public Guid AdminId { get; set; }
    public Guid RoleId { get; set; }
    public Guid? TenantId { get; set; }
    public bool InheritToChildren { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public Guid? AssignedBy { get; set; }

    // Navigation
    public virtual Admin Admin { get; set; } = null!;
    public virtual Role Role { get; set; } = null!;
    public virtual Tenant? Tenant { get; set; }
}
```

> [!NOTE]
> سجلات AdminRole منتهية الصلاحية (ExpiresAt < UtcNow) تُعامَل كغير نشطة بواسطة خط أنابيب AuthorizationBehavior دون الحاجة للحذف. مهمة يومية تزيل السجلات منتهية الصلاحية بعد فترة سماح. يُحتفظ بـ AssignedBy جنبًا إلى جنب مع AuditableEntity.CreatedBy للتتبع الصريح في تقارير تدقيق الأذونات.

## كيان AdminUserGroup

AdminUserGroup هو تقاطع العضوية بين Admin وUserGroup. يرث المسؤول جميع الأدوار المعينة لمجموعة عبر سجلات RolePermission. تبسّط المجموعات إدارة الأدوار الجماعية — بدلًا من تعيين الأدوار بشكل فردي، عيّنها لمجموعة وأضف المسؤولين إليها. AdminUserGroup قابل للتدقيق عبر AuditableEntity.

| Field | Type | Notes |
| --- | --- | --- |
| AdminId | Guid | FK → Admin who is a member of the group |
| UserGroupId | Guid | FK → UserGroup the admin belongs to |

> [!NOTE]
> وراثة الدور عبر المجموعات تراكمية: الأذونات الفعلية للمسؤول هي UNION لتعيينات AdminRole المباشرة وجميع الأدوار الموروثة عبر كل مجموعة ينتمي إليها. إزالة مسؤول من مجموعة تلغي فورًا الأذونات الموروثة من المجموعة.

## كيان UserGroupRestriction

يعرّف UserGroupRestriction قيودًا على بيانات مستوى الحقول لمجموعة مستخدمين. عندما ينتمي مسؤول لمجموعة بقيود، تُلغى الحقول المدرجة في استجابات API لذلك المورد. القيود تراكمية — قيود المجموعة UNION مع قيود مستوى الدور، لا تتجاوزها أو تقللها. هذا يعني الانتماء لمزيد من المجموعات يمكن فقط زيادة القيود وليس تقليلها.

| Field | Type | Notes |
| --- | --- | --- |
| UserGroupId | Guid | FK → UserGroup that owns this restriction |
| PermissionCode | string (max 100) | Permission resource code (e.g., 'admins', 'users', 'employees'). Matched case-insensitively during restriction merging |
| RestrictedFieldsJson | string (max 2000) | JSON array of field names to restrict (e.g., ['salary','ssn','bankAccount']). These fields are nullified in API responses for group members |

<!-- Identity.Domain/Entities/UserGroupRestriction.cs -->
```csharp
public class UserGroupRestriction : AuditableEntity<Guid>
{
    public Guid UserGroupId { get; set; }

    // Permission resource code (e.g., "admins", "users", "employees")
    [MaxLength(100)]
    public string PermissionCode { get; set; } = null!;

    // JSON array: ["salary","ssn","bankAccount"]
    // These fields are nullified in API responses for group members
    [MaxLength(2000)]
    public string RestrictedFieldsJson { get; set; } = null!;

    public virtual UserGroup UserGroup { get; set; } = null!;
}
```

> [!WARNING]
> تُطبَّق قيود الحقول من جانب الخادم في سلوك خط أنابيب FieldProjection — هي ليست ميزة واجهة مستخدم من جانب العميل. ومع ذلك، القيود تُلغي فقط قيم الحقول في الاستجابات؛ لا تمنع عمليات الإنشاء/التحديث على تلك الحقول. استخدم أذونات الدور للتحكم في وصول الكتابة، وUserGroupRestriction للتحكم في رؤية القراءة.

## تدفق تقييم القيود

عندما يُقدم مسؤول طلب API لمورد مقيَّد، يُقيّم SCRIPE جميع القيود المعمول بها ويطبقها كـ UNION على حمولة الاستجابة.

```mermaid
graph LR
    A(["Admin makes API request"])
    B["Load admin's direct
role restrictions"]
    C["Load group memberships
(AdminUserGroup)"]
    D["Load group restrictions
(UserGroupRestriction)"]
    E(["UNION all restricted fields
(additive, never reduces)"])
    F["Nullify restricted fields
in API response"]
    A --> B
    A --> C
    C --> D
    B --> E
    D --> E
    E --> F
```

> [!NOTE]
> تقييم القيود كسول — يعمل عند كل طلب، وليس عند تسجيل الدخول. هذا يعني إضافة قيود لمجموعة تسري فورًا في استدعاء API التالي دون الحاجة لتحديث الجلسة. تضمن استراتيجية دمج UNION أن القيود تتراكم فقط — المسؤول الذي ينتمي لمجموعتين بقيود متداخلة يرى كلا مجموعتي القيود مطبَّقتين.

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-module-identity)
- [مجموعات المستخدمين (User Groups)](../../technical-docs/03-module-identity)
- [جلسات المصادقة وإدارة الرموز](../../technical-docs/03-module-identity)

