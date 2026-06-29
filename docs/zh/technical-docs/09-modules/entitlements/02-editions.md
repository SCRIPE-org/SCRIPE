# ç‰ˆæœ¬ (Editions)

å…·æœ‰åŠŸèƒ½åŒ…ã€æº¢å‡ºç­–ç•¥ã€ç‰ˆæœ¬æŽ§åˆ¶å’Œå‘å¸ƒç­–ç•¥çš„å‘½åè®¢é˜…è®¡åˆ’ã€‚

ç‰ˆæœ¬æ˜¯å‘½åçš„è®¡åˆ’ï¼ˆå¦‚åŸºç¡€ç‰ˆã€ä¸“ä¸šç‰ˆã€ä¼ä¸šç‰ˆï¼‰ï¼Œç”¨äºŽå°†åŠŸèƒ½å€¼æ†ç»‘åœ¨ä¸€èµ·ã€‚æ¯ä¸ªç§Ÿæˆ·éƒ½ä¼šè®¢é˜…ä¸€ä¸ªç‰ˆæœ¬ï¼Œä»¥å†³å®šå…¶åŠŸèƒ½è®¿é—®æƒé™ã€‚ç‰ˆæœ¬æ”¯æŒé€šè¿‡å—æŽ§çš„å‘å¸ƒç­–ç•¥è¿›è¡Œç‰ˆæœ¬æŽ§åˆ¶ï¼Œä»¥ä¾¿å®‰å…¨åœ°éƒ¨ç½²æ›´æ”¹ã€‚

## ç‰ˆæœ¬å®žä½“

ç‰ˆæœ¬æ˜¯ä¸€ä¸ªåŒ…å«åŠŸèƒ½å€¼çš„å‘½åè®¡åˆ’ã€‚ç³»ç»Ÿç‰ˆæœ¬ç”±å¹³å°ç®¡ç†å‘˜åˆ›å»ºï¼›é›¶å”®ç‰ˆç”±ç»é”€å•†ç§Ÿæˆ·ä¸ºå…¶å­ç§Ÿæˆ·åˆ›å»ºã€‚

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

## ç³»ç»Ÿç‰ˆæœ¬ vs é›¶å”®ç‰ˆæœ¬

SCRIPE æ”¯æŒä¸¤ç§ç±»åž‹çš„ç‰ˆæœ¬ï¼šå¹³å°ç®¡ç†å‘˜åˆ›å»ºå¯¹æ‰€æœ‰ç§Ÿæˆ·å¯è§çš„ç³»ç»Ÿç‰ˆæœ¬ï¼Œä»¥åŠç»é”€å•†ç§Ÿæˆ·ä»…ä¸ºå…¶å­ç§Ÿæˆ·åˆ›å»ºçš„é›¶å”®ç‰ˆæœ¬ã€‚

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> ç§Ÿæˆ·ç®¡ç†å‘˜åªèƒ½çœ‹åˆ°ç³»ç»Ÿç‰ˆæœ¬åŠå…¶è‡ªå·±çš„é›¶å”®ç‰ˆæœ¬ã€‚è¿™ç¡®ä¿äº†ç»é”€å•†ç§Ÿæˆ·ä¹‹é—´çš„ç‰ˆæœ¬éš”ç¦»ã€‚

## 预置系统版本

平台在启动时通过 EditionSeeder 自动预置两个标准系统版本，确立默认的功能限制。

| Edition | Description | Included Features & Limits |
| --- | --- | --- |
| Free | TierLevel = 0. Default fallback plan for all tenants upon subscription expiry. Permanent $0 plan. | 5 Admins, 3 Roles, 1 User Group, 0 child tenants, 256MB storage, 10MB upload limit. Two-Factor Authentication and External Auth are disabled. |
| Standard | TierLevel = 1. Premium plan enabling advanced administrative and organization capabilities. | 50 Admins, 10 Roles, 5 User Groups, 5 child tenants, 5GB storage, 25MB upload limit. Two-Factor Authentication and External Auth are enabled. |

## æº¢å‡ºç­–ç•¥ (Overflow Policy)

å½“ç§Ÿæˆ·é™çº§åˆ°å…·æœ‰è¾ƒä½Žé™åˆ¶çš„ç‰ˆæœ¬æ—¶ï¼Œå…¶çŽ°æœ‰èµ„æºå¯èƒ½ä¼šè¶…å‡ºæ–°é™åˆ¶ã€‚æº¢å‡ºç­–ç•¥å†³å®šäº†æ­¤æ—¶ä¼šå‘ç”Ÿä»€ä¹ˆï¼š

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

## ç‰ˆæœ¬åŠŸèƒ½

æ¯ä¸ªç‰ˆæœ¬åŒ…å«ä¸€ç»„ EditionFeature è®°å½•ï¼Œç”¨äºŽå°†åŠŸèƒ½æ˜ å°„åˆ°è¯¥è®¡åˆ’å†…çš„å€¼ã€‚æœªåœ¨ç‰ˆæœ¬ä¸­æ˜¾å¼è®¾ç½®çš„åŠŸèƒ½å°†å›žé€€åˆ° Feature.DefaultValueã€‚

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
> æœªåœ¨ç‰ˆæœ¬ä¸­æ˜¾å¼è®¾ç½®çš„åŠŸèƒ½å°†å›žé€€åˆ° Feature.DefaultValueã€‚æ‚¨åªéœ€é…ç½®ä¸Žå…¨å±€é»˜è®¤å€¼ä¸åŒçš„åŠŸèƒ½ã€‚

## ç‰ˆæœ¬æŽ§åˆ¶ (Edition Versions)

ç‰ˆæœ¬æŽ§åˆ¶ä¸ºåŠŸèƒ½æ›´æ”¹æä¾›äº†å‘å¸ƒç³»ç»Ÿã€‚ç®¡ç†å‘˜æ— éœ€ç›´æŽ¥ä¿®æ”¹åŠŸèƒ½ï¼Œè€Œæ˜¯å¯ä»¥åˆ›å»ºä¸€ä¸ªæ–°ç‰ˆæœ¬ï¼ˆå¿«ç…§ï¼‰ï¼Œé€‰æ‹©å‘å¸ƒç­–ç•¥å¹¶è¿›è¡Œå‘å¸ƒã€‚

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

## å‘å¸ƒç­–ç•¥ (Rollout Strategies)

å‘å¸ƒç‰ˆæœ¬æ—¶ï¼Œç®¡ç†å‘˜å¯ä»¥é€‰æ‹©å¦‚ä½•å°†æ›´æ”¹éƒ¨ç½²ç»™å·²è®¢é˜…çš„ç§Ÿæˆ·ï¼š

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## ç«‹å³åº”ç”¨ vs å¦å­˜ä¸ºç‰ˆæœ¬

SCRIPE æä¾›äº†ä¸¤ç§æ›´æ–°ç‰ˆæœ¬åŠŸèƒ½çš„æ–¹æ³•ï¼Œå„è‡ªé€‚ç”¨äºŽä¸åŒçš„åœºæ™¯ï¼š

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> ä½¿ç”¨â€œç«‹å³åº”ç”¨â€è¿›è¡Œç´§æ€¥ä¿®å¤å’Œè¾ƒå°æ›´æ”¹ã€‚ä½¿ç”¨â€œå¦å­˜ä¸ºç‰ˆæœ¬â€è¿›è¡Œéœ€è¦é˜¶æ®µæ€§å‘å¸ƒå’Œå®¡è®¡è·Ÿè¸ªçš„é‡å¤§è®¡åˆ’æ›´æ–°ã€‚

## API ç«¯ç‚¹ (Endpoints)

ç‰ˆæœ¬æŽ§åˆ¶å™¨æš´éœ²äº† 11 ä¸ªç«¯ç‚¹ï¼Œç”¨äºŽç®¡ç†ç‰ˆæœ¬ã€å…¶åŠŸèƒ½åŠç‰ˆæœ¬ç”Ÿå‘½å‘¨æœŸï¼š

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | åˆ—å‡ºæ‰€æœ‰ç‰ˆæœ¬ï¼ˆæ”¯æŒåˆ†é¡µå’Œè¿‡æ»¤ï¼‰ | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | é€šè¿‡ ID èŽ·å–ç‰ˆæœ¬è¯¦æƒ… | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | åˆ›å»ºä¸€ä¸ªæ–°ç‰ˆæœ¬ | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | æ›´æ–°ç‰ˆæœ¬å…ƒæ•°æ® | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | è½¯åˆ é™¤ä¸€ä¸ªç‰ˆæœ¬ | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | åˆ—å‡ºä¸ºæ­¤ç‰ˆæœ¬é…ç½®çš„åŠŸèƒ½ | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | ä¸ºæ­¤ç‰ˆæœ¬è®¾ç½®/æ›´æ–°åŠŸèƒ½ | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | ç«‹å³åº”ç”¨åŠŸèƒ½æ›´æ”¹ï¼ˆæ— ç‰ˆæœ¬æŽ§åˆ¶ï¼‰ | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | åˆ—å‡ºæ­¤ç‰ˆæœ¬çš„æ‰€æœ‰åŽ†å²ç‰ˆæœ¬ | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | åˆ›å»ºä¸€ä¸ªå¸¦æœ‰åŠŸèƒ½å¿«ç…§çš„æ–°è‰ç¨¿ç‰ˆæœ¬ | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | ä½¿ç”¨æ‰€é€‰çš„å‘å¸ƒç­–ç•¥å‘å¸ƒè‰ç¨¿ç‰ˆæœ¬ | JWT | `editions.update` |

---

## See Also

- [æƒç›Šæ€»è§ˆ (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [è®¢é˜… (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [åŠŸèƒ½ (Features)](../../technical-docs/09-modules/entitlements)

