# 版本 (Editions)

具有功能包、溢出策略、版本控制和发布策略的命名订阅计划。

版本是命名的计划（如基础版、专业版、企业版），用于将功能值捆绑在一起。每个租户都会订阅一个版本，以决定其功能访问权限。版本支持通过受控的发布策略进行版本控制，以便安全地部署更改。

## 版本实体

版本是一个包含功能值的命名计划。系统版本由平台管理员创建；零售版由经销商租户为其子租户创建。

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

## 系统版本 vs 零售版本

SCRIPE 支持两种类型的版本：平台管理员创建对所有租户可见的系统版本，以及经销商租户仅为其子租户创建的零售版本。

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> 租户管理员只能看到系统版本及其自己的零售版本。这确保了经销商租户之间的版本隔离。

## 预置系统版本

平台在启动时通过 EditionSeeder 自动预置两个标准系统版本，确立默认的功能限制。

| Edition | Description | Included Features & Limits |
| --- | --- | --- |
| Free | TierLevel = 0. Default fallback plan for all tenants upon subscription expiry. Permanent $0 plan. | 5 Admins, 3 Roles, 1 User Group, 0 child tenants, 256MB storage, 10MB upload limit. Two-Factor Authentication and External Auth are disabled. |
| Standard | TierLevel = 1. Premium plan enabling advanced administrative and organization capabilities. | 50 Admins, 10 Roles, 5 User Groups, 5 child tenants, 5GB storage, 25MB upload limit. Two-Factor Authentication and External Auth are enabled. |

## 溢出策略 (Overflow Policy)

当租户降级到具有较低限制的版本时，其现有资源可能会超出新限制。溢出策略决定了此时会发生什么：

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

## 版本功能

每个版本包含一组 EditionFeature 记录，用于将功能映射到该计划内的值。未在版本中显式设置的功能将回退到 Feature.DefaultValue。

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
> 未在版本中显式设置的功能将回退到 Feature.DefaultValue。您只需配置与全局默认值不同的功能。

## 版本控制 (Edition Versions)

版本控制为功能更改提供了发布系统。管理员无需直接修改功能，而是可以创建一个新版本（快照），选择发布策略并进行发布。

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

## 发布策略 (Rollout Strategies)

发布版本时，管理员可以选择如何将更改部署给已订阅的租户：

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## 立即应用 vs 另存为版本

SCRIPE 提供了两种更新版本功能的方法，各自适用于不同的场景：

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> 使用“立即应用”进行紧急修复和较小更改。使用“另存为版本”进行需要阶段性发布和审计跟踪的重大计划更新。

## API 端点 (Endpoints)

版本控制器暴露了 11 个端点，用于管理版本、其功能及版本生命周期：

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | 列出所有版本（支持分页和过滤） | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | 通过 ID 获取版本详情 | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | 创建一个新版本 | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | 更新版本元数据 | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | 软删除一个版本 | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | 列出为此版本配置的功能 | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | 为此版本设置/更新功能 | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | 立即应用功能更改（无版本控制） | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | 列出此版本的所有历史版本 | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | 创建一个带有功能快照的新草稿版本 | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | 使用所选的发布策略发布草稿版本 | JWT | `editions.update` |

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [功能 (Features)](../../technical-docs/09-modules/entitlements)

