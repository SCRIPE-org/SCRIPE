# تعدد المستأجرين (Multi-Tenancy)

عزل البيانات على مستوى الصفوف، المستأجرون الهرميون، إعدادات خاصة بكل مستأجر، وبنية النطاق.

تدعم SCRIPE تعدد المستأجرين بالكامل مع عزل البيانات على مستوى الصفوف باستخدام فلاتر استعلام EF Core العامة.

## البنية التحتية

**Multi-Tenant Data Isolation**

```mermaid
graph TD
    req["Incoming Request"]
    jwt(["Extract TenantId from JWT"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @tid"])
    req --> jwt
    jwt --> filter
    filter --> db
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## هرمية المستأجرين

يشكل المستأجرون بنية شجرية. يحتوي كل مستأجر على مستوى هرمي ومسار هرمي.

<!-- Tenant.cs  Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK †’ tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## ميزات المستأجر

### shield عزل البيانات

عزل مستوى الصف عبر فلاتر الاستعلام.

### settings إعدادات لكل مستأجر

كل مستأجر لديه تكوين مستقل للحصص، السياسات الأمنية، والعلامة التجارية.

### image العلامة التجارية المخصصة

رفع شعار المستأجر وتخصيص الألوان والأسماء.

### users نطاق المستخدمين

ينتمي المستخدمون لمستأجر واحد، ويرى مسؤولو المستأجر مستخدميهم فقط.

### key نطاق الأدوار

يتم تحديد نطاق الأدوار للمستأجرين.

### database نطاق البيانات

جميع بيانات الأعمال محددة النطاق تلقائياً للمستأجر.

## إعدادات المستأجر

كل مستأجر يملك كيان TenantSettings يحتوي على 4 مجموعات تكوين.

#### Quota Settings

```csharp
// TenantSettings.cs  Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs  Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs  Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs  Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## الإنشاء التلقائي للأدوار

عند إنشاء مستأجر جديد، ينشئ النظام تلقائياً دوري Super Admin ودور افتراضي (Default).

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=true, Priority=100 | Basic read-only permissions |

## حماية الحذف المتتالي (Cascade Delete)

حذف مستأجر عملية خطيرة. يتم توفير نقطة نهاية لحساب التابعين الذين سيتأثرون بالحذف.

> [!WARNING]
> حذف مستأجر عملية خطيرة. يتم توفير نقطة نهاية لحساب التابعين الذين سيتأثرون بالحذف.

## وراثة الصلاحيات

عند إنشاء مستأجر فرعي، لا يمكن للمستأجر الأصل إلا منح الصلاحيات التي يمتلكها بالفعل.

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## نقاط نهاية CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

## نقاط نهاية الهرمية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

## نقاط نهاية الإعدادات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

## نقاط نهاية الصلاحيات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

## نقاط نهاية الغوص في التفاصيل

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> يتم تقديم شعارات المستأجر عبر البرمجيات الوسيطة للملفات الثابتة.

## إدارة النطاقات

يمكن أن يمتلك كل مستأجر نطاقات متعددة — نطاق فرعي يتم إنشاؤه تلقائياً عند إنشاء المستأجر، بالإضافة إلى نطاقات مخصصة اختيارية يضيفها المسؤولون. يدعم النظام التحقق من النطاق عبر DNS لإثبات ملكية النطاقات المخصصة قبل تفعيلها. جميع إعدادات النطاق قابلة للتكوين بالكامل عبر appsettings.json، مما يتيح إعادة تسمية العلامة التجارية بسلاسة وإعدادات النشر المتعددة.

### أنواع النطاقات

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) | [app.acme.com] | Yes | No — requires DNS verification |

### بنية حل النطاق

عند وصول طلب، يحل النظام المستأجر عبر البحث عن اسم المضيف في جدول TenantDomain. النطاقات المُنشأة تلقائياً (مثل sofa.scripe.org) تكون دائماً موثقة وتُحل فوراً. أما النطاقات المخصصة فيجب أن تجتاز التحقق عبر DNS أولاً. تتوفر آلية احتياطية باستخدام معامل الاستعلام ?code= لبيئات التطوير التي لا يتوفر فيها DNS.

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Extract Host Header / ?domain="])
    lookup{{"Lookup TenantDomain by FQDN"}}
    found(["Domain Found & Verified?"])
    resolve(["Resolve Tenant → Set TenantId"])
    fallback["Fallback: ?code=CODE"]
    req --> host
    host --> lookup
    lookup --> found
    found -->|"Yes"| resolve
    found -->|"No"| fallback
```

### تدفق التحقق عبر DNS

تتطلب النطاقات المخصصة التحقق عبر DNS لإثبات الملكية. عند إضافة نطاق مخصص، ينشئ النظام رمز تحقق فريد. يقوم المسؤول بعد ذلك بتكوين سجلين DNS: سجل CNAME يوجه النطاق إلى CnameTarget الخاص بالمنصة، وسجل TXT على {VerificationPrefix}.{domain} يحتوي على رمز التحقق. بعد الإعداد، يؤدي النقر على 'تحقق' إلى بحث DNS لتأكيد وجود كلا السجلين.

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin adds custom domain"]
    token(["System generates verification token"])
    dns{{"Admin configures DNS records"}}
    cname(["CNAME: domain → {CnameTarget}"])
    txt(["TXT: {VerificationPrefix}.{domain}"])
    verify(["Click 'Verify' → DNS lookup"])
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
```

> [!NOTE]
> التحقق عبر DNS حالياً عملية يقودها المسؤول من واجهة المستخدم عبر النقر على 'تحقق' لبدء الفحص. الواجهة الخلفية جاهزة للتكامل الكامل مع حل DNS. النطاقات المُنشأة تلقائياً تتخطى التحقق تماماً — فهي موثوقة دائماً.

### نطاق المنصة القابل للتكوين

كل قيمة متعلقة بالنطاق قابلة للتكوين عبر قسم Tenancy في appsettings.json. هذا يعني أنه يمكنك إعادة تسمية المنصة بالكامل — تغيير النطاق الأساسي وهدف CNAME وبادئة التحقق وبادئة الرمز — عن طريق تحرير كتلة تكوين واحدة. لا حاجة لتغيير الكود. تحقن الواجهة الخلفية TenancySettings عبر IOptions<T>، وتتلقى الواجهة الأمامية هدف CNAME وبادئة التحقق من استجابة API GET /domains.

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
// All domain-related values are configurable — zero hardcoded strings.
// Change these when rebranding or deploying to a different domain.
{
  "Tenancy": {
    "PlatformDomain": "scripe.org",       // Auto-subdomains: {code}.scripe.org
    "CnameTarget": "admin.scripe.org",      // DNS instruction: CNAME → this
    "VerificationPrefix": "_scr-verify",// TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.org";
    public string CnameTarget { get; init; } = "admin.scripe.org";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.org | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions | [admin.scripe.org] | [app.myapp.io] |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _myapp-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | ma_ |

> [!TIP]
> للنشر على نطاق مختلف تماماً (مثل myplatform.io بدلاً من scripe.org)، ببساطة حدّث القيم الأربع في appsettings.json. جميع النطاقات الفرعية المُنشأة تلقائياً وتعليمات DNS ورموز التحقق ستستخدم القيم الجديدة تلقائياً.

### نقاط نهاية API للنطاقات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-features)
- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)

