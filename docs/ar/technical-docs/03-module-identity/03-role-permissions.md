# الأدوار والصلاحيات (RBAC)

نظام التحكم بالوصول مع تجاوز النطاق، تقييد الحقول، منع تصعيد الامتيازات، والأدوار المخصصة للوحدات.

تنفذ SCRIPE نظاماً شاملاً ومحسناً للتحكم في الوصول المعتمد على الأدوار (RBAC) مع صلاحيات فئوية معيارية، وتجاوز النطاق، وقيود مستوى الحقول (FLS)، وتخصيص للوحدات. يتم تحميل الصلاحيات ديناميكياً من الموفرين وتخزينها مؤقتاً في خادم النظام باستخدام IMemoryCache، والتحقق منها برمجياً.

## هرمية الصلاحيات

**Permission Hierarchy**

```mermaid
graph TD
    super["System Protected Admin (Full Access)"]
    admin{{"Tenant Super Admin"}}
    manager(["Custom Tenant Roles"])
    user["Default / Regular User Roles"]
    super -->|"Spawns"| admin
    admin -->|"Creates & Configures"| manager
    manager -->|"Assigns"| user
```

## نظام الصلاحيات

تتبع الصلاحيات اصطلاح تسمية صارم {Resource}.{Action}. بدلاً من الإعلانات الثابتة، يحدد كل نموذج في الخلفية صلاحياته عن طريق تنفيذ IModulePermissionProvider (مثل IdentityPermissionProvider و CompliancePermissionProvider). عند بدء التشغيل، يتم اكتشاف هؤلاء الموفرين تلقائياً، ويستخدم DatabaseSeeder خدمة PermissionSeeder.SyncFromProvidersAsync لمزامنة وتغذية الصلاحيات في قاعدة البيانات.

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate, Transfer | admins.view, admins.create, admins.impersonate, admins.transfer |
| Role Management | Create, Read, Update, Delete, Assign Permissions, Clone Role | roles.view, roles.create, roles.manage_permissions, roles.clone |
| Tenant Management | Create, Read, Update, Delete, Settings, Drill-Down, Cascade Delete | tenants.view, tenants.create, tenants.drill_down, tenants.cascade_delete |
| Compliance & Privacy | Regulations, Consent Management, DSR Create/Review/Execute | compliance_regulations.view, compliance_dsr.execute, compliance_consent.manage |
| Audit Logs | Read, Export, View Children | audit.view, audit.export, audit.view_children |
| Dashboard | View Stats, View Charts, View Security Feed | dashboard.view, analytics.view, security.view |

## تجاوز النطاق (التحكم في الوصول للبيانات)

يمكن لكل RolePermission تجاوز النطاق الافتراضي للصلاحية عبر حقل ScopeOverride. تقوم خدمة DataScopeService بحل النطاق الفعلي باستخدام قائمة أولويات صارمة: 1) سياق التصفح لأسفل (مطالبة ContextTenantId)، 2) تجاوز نطاق RolePermission، 3) فحص وضع المسؤول الأعلى (SystemProtectedAdmin)، 4) علامة الهرمية (IncludeChildTenants)، 5) الوحدة المعين، 6) الاحتياطي العام. عند تعيين أدوار متعددة، تحل خدمة AdminSecurityService.GetWidestScope النطاق الأوسع: all_tenants > hierarchy > own_tenant > own. ولمنع تسرب الامتيازات، يتم تقييد مسؤولي الوحدات بشكل صارم بهرميتهم الفرعية أثناء حل النطاق.

<!-- RolePermission.cs -->
<!-- highlight lines: 6, 7, 9, 10 -->
```csharp
public class RolePermission : AuditableEntity
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }

    // Override the permission's default scope for THIS role
    public string? ScopeOverride { get; set; }

    // JSON array of field names hidden for this role
    public string? RestrictedFieldsJson { get; set; }
    // Example: ["salary", "ssn", "bankAccount"]

    // Navigation
    public virtual Role Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}
```

| Scope Value | Data Access Description | Use Case / Scoping Boundary |
| --- | --- | --- |
| all_tenants | System-wide access across all tenants in the system | Super admin global operations |
| context_tenant | Data restricted to a specific tenant context (drill-down mode) | Super admin tenant drill-down |
| hierarchy | Data from own tenant + all descendant child tenants | Branch manager overseeing sub-tenants |
| own_tenant | Data from own tenant only (default isolation boundary) | Default for tenant-level administrators |
| own | Only data created by the current user (CreatedBy == UserId) | Individual team members seeing only their entries |

## مسار التفويض (Authorization Pipeline)

التفويض مفصول عن التكوينات الثابتة. يقوم موفر السياسات DynamicPermissionPolicyProvider ببناء سياسات تفويض ASP.NET Core ديناميكياً للمسارات التي تحتوي على سمة [PermissionRequired]. للحفاظ على حجم رمز JWT أقل من 400 بايت، لا يتم تخزين صلاحيات المستخدم في المطالبات ولكن يتم تخزينها مؤقتاً في الخادم باستخدام AdminPermissionCache (بانتهاء صلاحية منزلق لمدة 10 دقائق). يستخدم التخزين المؤقت CancellationTokenSource مركزي للإخلاء العام الآمن عند تعديل أي دور. يتم إجراء عمليات التحقق البرمجية في المعالجات والخدمات عبر واجهة IPermissionChecker.

<!-- Authorization & Security Attributes -->
<!-- highlight lines: 3, 4, 7, 10, 13, 14 -->
```csharp
// Route-level and pipeline authorization attributes

// 1. Dynamic RBAC verification with dynamic policy generation
[PermissionRequired("admins.view")]

// 2. Requires active administrator token
[AdminOnly]

// 3. Requires standard client/user token
[UserOnly]

// 4. Rate limiting policies applied per-user or at auth endpoints
[EnableRateLimiting("per-user")]
[EnableRateLimiting("login")]
```

**Permission Policy & Caching Flow**

```mermaid
graph LR
    req["Request with [PermissionRequired]"]
    policy(["DynamicPermissionPolicyProvider
(Resolves dynamic policy)"])
    handler{{"PermissionAuthorizationHandler
(Evaluates requirements)"}}
    cache(["AdminPermissionCache
(Checks IMemoryCache - 10m sliding)"])
    db_load["LoadAndCacheAsync
(DB Fallback)"]
    checker(["PermissionChecker
(Validates tenant & scopes)"])
    decision["Allow / Deny access"]
    req --> policy
    policy --> handler
    handler --> cache
    cache -->|"Cache Miss"| db_load
    cache -->|"Cache Hit"| checker
    db_load --> checker
    checker --> decision
```

## تقييد الحقول (Field-Level Restrictions)

تتيح الحماية على مستوى الحقول (FLS) للمسؤولين تقييد حقول معينة لكيان ما لأدوار محددة. يتم تكوين الحقول المقيدة كمصفوفة JSON لمسارات السلسلة (مثال: ["salary", "ssn"]) وتخزينها في عمود RestrictedFieldsJson (نوع varchar/nvarchar/VARCHAR2 حتى 2000 حرف) في جدول RolePermission. أثناء التنفيذ، يحدد RestrictedFieldsAuthorizationFilter المورد المستهدف ويقوم بتعيين HttpContext.Items["RestrictedFields"]. تلتقط برمجية FieldProjectionMiddleware استجابات JSON لرمز الحالة 2xx، وتحلل الجسم إلى شجرة JsonNode وتلغي بشكل متكرر الخصائص المقيدة المطابقة للمسار الدقيق أو النسبي (مثل address.street) لتجنب عبء الانعكاس.

<!-- RestrictedFieldsJson Example -->
<!-- highlight lines: 3, 4, 11, 12, 13 -->
```json
// RolePermission for role "HR_VIEWER" on permission "admins.view"
{
  "scopeOverride": "own_tenant",
  "restrictedFieldsJson": "["salary", "ssn", "bankAccount", "nationalId"]"
}

// API Response: restricted fields are recursively nullified by middleware
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@example.com",
  "salary": null,       // Nullified
  "ssn": null,          // Nullified
  "bankAccount": null   // Nullified
}
```

<!-- FieldProjectionMiddleware.cs (Recursive Nullification) -->
<!-- highlight lines: 10, 11, 12, 22 -->
```csharp
private void FilterNode(JsonNode? node, HashSet<string> restrictedFields, string path)
{
    if (node == null) return;

    if (node is JsonObject obj)
    {
        var keysToNullify = new List<string>();
        foreach (var prop in obj)
        {
            var fieldPath = string.IsNullOrEmpty(path) ? prop.Key : path + "." + prop.Key;
            if (restrictedFields.Contains(prop.Key, StringComparer.OrdinalIgnoreCase) ||
                restrictedFields.Contains(fieldPath, StringComparer.OrdinalIgnoreCase))
            {
                keysToNullify.Add(prop.Key);
            }
            else
            {
                FilterNode(prop.Value, restrictedFields, fieldPath);
            }
        }

        foreach (var key in keysToNullify)
        {
            obj[key] = null; // Zero-reflection nullification
        }
    }
    else if (node is JsonArray arr)
    {
        foreach (var item in arr)
        {
            FilterNode(item, restrictedFields, path);
        }
    }
}
```

**Field-Level Security (FLS) Pipeline Flow**

```mermaid
graph TD
    request["Incoming API Request"]
    filter{{"RestrictedFieldsAuthorizationFilter
(Checks cache, sets HttpContext.Items["RestrictedFields"])"}}
    controller(["Controller & Handler Execution
(Fetches data & maps to DTO)"])
    middleware(["FieldProjectionMiddleware
(Intercepts 2xx JSON, parses JsonNode tree)"])
    nullify["Recursive Nullifier
(Nullifies restricted properties in response)"]
    response(["Cleaned JSON Response Sent"])
    request --> filter
    filter --> controller
    controller --> middleware
    middleware --> nullify
    nullify --> response
```

## استنساخ الدور (مكافحة التصعيد)

لمنع تصعيد الامتيازات، يقوم معالج CloneRoleCommandHandler بتصفية قائمة الصلاحيات المنسوخة مقابل صلاحيات المسؤول النشطة الخاصة به، مع إسقاط أي صلاحيات غير مملوكة بصمت. في أمر تعيين الصلاحيات، تؤدي محاولة إضافة صلاحيات لا يملكها المسؤول صراحة إلى إرجاع خطأ Forbidden role.permissionEscalation. بالإضافة إلى ذلك، تتحقق خدمة TenantGuardianService من جميع تحديثات الأدوار وتحظر أي تغييرات على الأدوار الهامة المقفلة في النظام (IsPermissionLocked == true).

**Clone Role & Permission Assignment Anti-Escalation Flow**

```mermaid
graph TD
    cloner(["Cloner / Assignor Admin
(Current User Permissions Pool)"])
    action["Security Operation
(Clone Role OR Assign Permissions)"]
    clone_check(["Cloning Flow
(Silent Intersection Filtering)"])
    assign_check{{"Assignment Flow
(Strict Validation: Has permission?)"}}
    guardian["TenantGuardianService
(Is role permission-locked?)"]
    allow(["Permit Operation & Update Cache"])
    deny["Forbidden (PermissionEscalation / LockedRole)"]
    cloner --> action
    action -->|"Clone Command"| clone_check
    action -->|"Assign Command"| assign_check
    clone_check -->|"Extracts shared subset"| guardian
    assign_check -->|"No (throws 403 Forbidden)"| deny
    assign_check -->|"Yes"| guardian
    guardian -->|"Locked (throws 403)"| deny
    guardian -->|"Not Locked"| allow
```

## خصائص كيان الدور

يحتوي كل دور على العديد من علامات النظام التي تتحكم في سلوكه ومستوى حمايته.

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

## نقاط نهاية واجهة برمجة تطبيقات الأدوار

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

## نقاط نهاية وحدةي

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## نقاط نهاية الصلاحيات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-module-identity)
- [تعدد الوحدات (Multi-Tenancy)](../../technical-docs/03-module-identity)

