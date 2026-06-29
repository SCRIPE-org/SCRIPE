# الإصدارات

خطط اشتراك مسماة مع حزم ميزات وسياسات تجاوز الحدود وإصدارات واستراتيجيات طرح.

الإصدارات هي خطط مسماة (مثل Basic، Pro، Enterprise) تجمع قيم الميزات معاً. يشترك كل وحدة في إصدار يحدد أذونات وصوله للميزات. تدعم الإصدارات الإصدار المتدرج مع استراتيجيات طرح متحكم بها.

## كيان الإصدار

الإصدار هو خطة مسماة تجمع قيم الميزات. إصدارات النظام تُنشأ من قبل مسؤولي المنصة؛ إصدارات التجزئة تُنشأ من قبل وحدةي التجزئة.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| Name | string | Unique internal slug per platform (e.g. 'general-free', 'general-pro') |
| DisplayNameEn / DisplayNameAr | string? | Localized display titles shown in UI and pricing pages |
| Description | string? | Marketing description for the edition |
| Tagline | string? | Short marketing tagline (e.g. 'Best for growing teams') |
| RecommendationLabels | string? | JSON array of badge labels (e.g. ['Best Value', 'Most Popular']) |
| TierLevel | int | Hierarchical level (0 = Free, 1+ = premium) — used for upgrade/downgrade logic |
| IsSystem | bool | true = system-defined platform plan. false = reseller-defined retail plan |
| IsRetired | bool | When true, no new tenant assignments allowed (soft retirement) |
| EditionCategoryId | Guid? | Optional grouping for the plan picker UI on the signup flow |
| FallbackEditionId | Guid? | Downgrade target on subscription expiry. Null = tenant is suspended |
| OverflowPolicy | OverflowPolicy enum | Block | Warn | Allow — governs behavior when resource counts exceed new limits after downgrade |
| AllowMonthly / AllowYearly / AllowLifetime / AllowTrial | bool | Billing cycle toggles — controls which billing modes are available for this edition |
| IsSelfServiceEnabled | bool | When true, tenants can self-subscribe via Stripe Checkout. False = sales-assisted only |
| IsContactSalesOnly | bool | Enterprise plans where no Stripe Checkout is presented — sales contact required |
| IsFree | bool (computed) | Derived: true when no billing cycles AND no trial AND IsContactSalesOnly is false |
| TrialDurationDays | int | Length of the trial period in days (0 = no trial). Range: 1–730 |
| TrialIsFree | bool | true = 100% free trial. false = discounted trial (see TrialDiscountPercent) |
| TrialDiscountPercent | int | Discount during trial (0–100). Only meaningful when TrialIsFree = false |
| GracePeriodDays | int | Days after payment failure before subscription is suspended |
| MaxActiveSubscriptions | int | Global capacity cap for this edition. -1 = unlimited |
| CurrentVersion | int | Auto-incremented version number — incremented each time features are published |
| ConnectCommissionRate | decimal? | Stripe Connect platform commission rate. Null = use global default |
| StripeProductId | string? | Stripe product catalog ID — null until first sync |
| CreatedAt / UpdatedAt | DateTime | Audit timestamps |

<!-- Edition.cs (Domain Entity — simplified) -->
```csharp
public class Edition : AuditableEntity<Guid>
{
    public string Name { get; set; } = null!;           // internal slug (e.g. "basic", "pro")
    public string? DisplayNameEn { get; set; }          // localized display name
    public string? DisplayNameAr { get; set; }
    public string? Description { get; set; }
    public string? Tagline { get; set; }                // short marketing tagline
    public string? RecommendationLabels { get; set; }   // JSON badge labels (e.g. ["Best Value"])
    public int TierLevel { get; set; }                  // 0 = Free, 1+ = premium
    public bool IsSystem { get; set; }
    public bool IsRetired { get; set; }                 // no new assignments allowed
    public Guid? EditionCategoryId { get; set; }        // grouping for signup plan picker
    public Guid? FallbackEditionId { get; set; }
    public OverflowPolicy OverflowPolicy { get; set; } = OverflowPolicy.Block;

    // Billing Toggles
    public bool AllowMonthly { get; set; } = true;
    public bool AllowYearly { get; set; } = true;
    public bool AllowLifetime { get; set; } = true;
    public bool AllowTrial { get; set; } = true;
    public bool IsSelfServiceEnabled { get; set; } = true;
    public bool IsContactSalesOnly { get; set; }

    // Computed: free when no billing types enabled
    public bool IsFree => !AllowTrial && !AllowMonthly && !AllowYearly && !AllowLifetime && !IsContactSalesOnly;

    // Trial Configuration
    [Range(1, 730)]
    public int TrialDurationDays { get; set; } = 14;
    public bool TrialIsFree { get; set; } = true;
    [Range(0, 100)]
    public int TrialDiscountPercent { get; set; } = 100;  // int, not decimal

    public int GracePeriodDays { get; set; } = 0;
    public int MaxActiveSubscriptions { get; set; } = -1;  // -1 = unlimited
    public int CurrentVersion { get; set; } = 1;
    public decimal? ConnectCommissionRate { get; set; }    // Stripe Connect commission (null = global default)
    public string? StripeProductId { get; set; }           // null until first catalog sync

    public virtual ICollection<EditionFeature> Features { get; set; } = new List<EditionFeature>();
    public virtual ICollection<EditionPrice> Prices { get; set; } = new List<EditionPrice>();
    public virtual ICollection<EditionVersion> Versions { get; set; } = new List<EditionVersion>();
    public ICollection<EditionPromotion> Promotions { get; set; } = new List<EditionPromotion>();
}
```

## System vs Retail Editions

SCRIPE supports two types of editions: System editions created by platform admins visible to all tenants, and Retail editions created by reseller tenants for their child tenants only.

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> Tenant administrators only see system editions plus their own retail editions. During drill-down, the system admin sees only the drilled-down tenant's visible editions (system + that tenant's retail). This ensures edition isolation between reseller tenants.

## الإصدارات النظامية المسبقة

يقوم النظام بزرع إصدارين نظاميين قياسيين عند بدء التشغيل عبر EditionSeeder، مما يحدد القيود الافتراضية للميزات.

| Edition | Description | Included Features & Limits |
| --- | --- | --- |
| Free | TierLevel = 0. Default fallback plan for all tenants upon subscription expiry. Permanent $0 plan. | 5 Admins, 3 Roles, 1 User Group, 0 child tenants, 256MB storage, 10MB upload limit. Two-Factor Authentication and External Auth are disabled. |
| Standard | TierLevel = 1. Premium plan enabling advanced administrative and organization capabilities. | 50 Admins, 10 Roles, 5 User Groups, 5 child tenants, 5GB storage, 25MB upload limit. Two-Factor Authentication and External Auth are enabled. |

## سياسة تجاوز الحدود

عندما يتم تخفيض وحدة إلى إصدار بحدود أقل، قد تتجاوز موارده الحالية الحدود الجديدة. تحدد سياسة التجاوز ما يحدث:

| Policy | Behavior | When to Use |
| --- | --- | --- |
| Block | Prevents downgrade if any feature would overflow. Returns 409 Conflict with details. | Strict enforcement — tenant must clean up first |
| Warn | Allows the downgrade but logs a warning. Existing resources above the new limit continue to work, but new ones are blocked. | Soft enforcement — graceful transition period |
| Allow | Silently allows the downgrade. No restrictions on existing resources. | Lenient — existing resources are grandfathered |

<!-- OverflowPolicy Enum -->
```csharp
public enum OverflowPolicy
{
    /// <summary>Block downgrade if any resource exceeds the new limit</summary>
    Block = 0,
    
    /// <summary>Allow downgrade but warn; existing resources grandfathered</summary>
    Warn = 1,
    
    /// <summary>Silently allow downgrade; no enforcement on existing data</summary>
    Allow = 2,
}
```

## ميزات الإصدار

يحتوي كل إصدار على مجموعة من سجلات EditionFeature التي تربط الميزات بقيمها ضمن تلك الخطة.

| Property | Type | Description |
| --- | --- | --- |
| EditionId | Guid | FK to the parent Edition |
| FeatureId | Guid | FK to the Feature being configured |
| Value | string | The feature value for this edition (interpreted by Feature.ValueType) |

<!-- EditionFeature Entity -->
```csharp
public class EditionFeature
{
    public Guid EditionId { get; set; }
    public Edition Edition { get; set; } = null!;
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Interpreted as: bool (Boolean), int (Numeric), or string (String)
}
```

> [!TIP]
> Features not explicitly set in an edition fall back to Feature.DefaultValue. You only need to configure features that differ from the global default.

## إصدارات الإصدار

توفر إصدارات الإصدار نظام إصدار وطرح لتغييرات الميزات. بدلاً من تعديل الميزات مباشرة، يمكن للمسؤولين إنشاء إصدار جديد واختيار استراتيجية طرح ونشره.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Version identifier |
| EditionId | Guid | FK to parent Edition |
| VersionNumber | int | Auto-incrementing version number (1, 2, 3...) |
| FeaturesSnapshot | JSON | Complete snapshot of all feature values at this version |
| ChangeNotes | string? | Description of what changed |
| RolloutStrategy | enum | How to deploy: Immediate, Gradual, Manual |
| Status | enum | Draft, Published, RolledBack |
| PublishedAt | DateTime? | When the version was published |
| PublishedBy | Guid? | Who published the version |
| CreatedAt | DateTime | When the version was created |

```mermaid
graph LR
    draft["Draft"]
    %% draft: Created, not applied
    pub["Published"]
    %% pub: Applied to subscribers
    rb["Rolled Back"]
    %% rb: Reverted to previous
    draft -->|"Publish"| pub
    pub -->|"Rollback"| rb
```

## استراتيجيات الطرح

عند نشر إصدار، يختار المسؤولون كيفية نشر التغييرات للوحدات المشتركين:

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## التطبيق الفوري مقابل الحفظ كإصدار

توفر SCRIPE طريقتين لتحديث ميزات الإصدار، كل منهما مناسبة لسيناريوهات مختلفة:

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> استخدم 'التطبيق الفوري' للإصلاحات العاجلة والتغييرات الصغيرة. استخدم 'الحفظ كإصدار' لتحديثات الخطط الكبيرة.

## نقاط نهاية API

يكشف وحدة التحكم في الإصدارات عن 11 نقطة نهاية لإدارة الإصدارات وميزاتها ودورة حياة الإصدارات:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | List all editions (paginated, filterable) | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | Get edition details by ID | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | Create a new edition | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | Update edition metadata | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | Soft-delete an edition | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | List features configured for this edition | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | Set/update features for this edition | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | Apply feature changes immediately (no versioning) | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | List all versions for this edition | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | Create a new draft version with feature snapshot | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | Publish a draft version with chosen rollout strategy | JWT | `editions.update` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [الميزات](../../technical-docs/09-modules/entitlements)

