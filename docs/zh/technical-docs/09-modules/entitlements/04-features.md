# åŠŸèƒ½ (Features)

å…·æœ‰å¸ƒå°”ã€æ•°å­—å’Œå­—ç¬¦ä¸²å€¼ç±»åž‹çš„å¯æŽ§å¹³å°èƒ½åŠ›ã€‚

åŠŸèƒ½æ˜¯æƒç›Šç³»ç»Ÿçš„åŽŸå­æž„å»ºå—ã€‚æ¯ä¸ªåŠŸèƒ½ä»£è¡¨ä¸€ç§å¯æŽ§çš„èƒ½åŠ›â€”â€”å¸ƒå°”å¼€å…³ã€æ•°å­—é…é¢æˆ–å­—ç¬¦ä¸²é…ç½®ã€‚åŠŸèƒ½æ‹¥æœ‰ä¸€ä¸ªæ°¸ä¸æ”¹å˜çš„ç¨³å®šç³»ç»Ÿé”® (Name)ï¼Œç¡®ä¿åœ¨ä»£ç ä¸­å¼•ç”¨çš„å®‰å…¨æ€§ã€‚

## åŠŸèƒ½å®žä½“

åŠŸèƒ½ (Feature) å®šä¹‰äº†ä¸€ç§å¯æŽ§çš„å¹³å°èƒ½åŠ›ã€‚Name å­—æ®µæ˜¯ç”¨äºŽä»£ç çš„ç¨³å®šç³»ç»Ÿé”®ï¼›DisplayNameEn/DisplayNameAr æ˜¯é¢å‘ç”¨æˆ·çš„æ ‡ç­¾ã€‚

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| Name | string | Unique system key (e.g., 'Identity.MaxAdminsPerTenant') |
| DisplayNameEn / DisplayNameAr | string | Localized titles for display in the UI |
| Module | string | Which module owns this feature (e.g., 'Identity', 'Chat', 'ERP') |
| ValueType | enum | Boolean, Numeric, String |
| DefaultValue | string | Fallback value when no edition or override specifies one |
| Description | string? | Detailed description of what this feature controls |
| Category | string? | Grouping category (e.g., 'Security', 'Limits') |
| SortOrder | int | Display order in the feature list |
| IsVisibleInUI | bool | If false, hidden from edition management UI (internal-only) |
| IsSystem | bool | System features are read-only (seeded, cannot be deleted via API) |
| IsMarketingOnly | bool | If true, shown on pricing cards but not enforced by runtime checks |
| CreatedAt | DateTime | When the feature was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- Feature Entity -->
```csharp
public class Feature : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;        // Unique system key
    public string DisplayName { get; set; } = string.Empty;  // UI label
    public string? Description { get; set; }
    public string? Category { get; set; }                    // Grouping
    
    public FeatureValueType ValueType { get; set; } = FeatureValueType.Boolean;
    public string DefaultValue { get; set; } = "false";     // Global fallback
    
    public bool IsSystem { get; set; }                      // Read-only if true
    public bool IsVisible { get; set; } = true;
    
    // Validation constraints (Numeric features)
    public string? MinValue { get; set; }                   // e.g. "0"
    public string? MaxValue { get; set; }                   // e.g. "1000", "-1" = unlimited
    public string? AllowedValues { get; set; }              // e.g. "light,dark,custom"
    
    public int SortOrder { get; set; }
}
```

## å€¼ç±»åž‹

åŠŸèƒ½å€¼ä»¥å­—ç¬¦ä¸²å½¢å¼å­˜å‚¨ï¼Œä½†ä¼šæ ¹æ®å…¶ ValueType è¿›è¡Œè§£æžã€‚ç³»ç»Ÿåœ¨åˆ›å»ºå’Œæ›´æ–°æ—¶ä¼šé’ˆå¯¹é¢„æœŸç±»åž‹éªŒè¯å€¼ã€‚

| Type | Stored As | Example Values | Quota Tracking | Use Case |
| --- | --- | --- | --- | --- |
| Boolean | "true" / "false" | "true" | No | Toggle capabilities on/off (Chat.Enabled, SSO.Enabled) |
| Numeric | Integer string | "50", "1000", "-1" (unlimited) | Yes (QuotaCounter) | Resource limits (MaxAdmins, MaxStorage, MaxApiCalls) |
| String | Arbitrary string | "dark", "premium", "custom-logo.png" | No | Configuration values (Theme, LogoUrl, SupportTier) |

<!-- FeatureValueType Enum -->
```csharp
public enum FeatureValueType
{
    /// <summary>On/Off toggle, stored as "true" or "false"</summary>
    Boolean = 0,
    
    /// <summary>Numeric limit, stored as integer string. -1 = unlimited</summary>
    Numeric = 1,
    
    /// <summary>Arbitrary string configuration value</summary>
    String = 2,
}
```

> [!TIP]
> å¯¹äºŽæ•°å­— (Numeric) åŠŸèƒ½ï¼Œä½¿ç”¨ -1 è¡¨ç¤ºâ€œæ— é™åˆ¶â€ã€‚FeatureCheckBehavior å°† -1 è§†ä¸ºç‰¹æ®Šå€¼ï¼Œç»ä¸ä¼šæ‹¦æˆªå…·æœ‰æ— é™é…é¢çš„è¯·æ±‚ã€‚

## ç³»ç»ŸåŠŸèƒ½ vs è‡ªå®šä¹‰åŠŸèƒ½

SCRIPE åŒºåˆ†äº†ç³»ç»ŸåŠŸèƒ½ï¼ˆå¯åŠ¨æ—¶è‡ªåŠ¨æ¤å…¥ï¼Œåªè¯»ï¼‰å’Œè‡ªå®šä¹‰åŠŸèƒ½ï¼ˆç”±ç®¡ç†å‘˜é€šè¿‡ API åˆ›å»ºï¼‰ï¼š

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## åŠŸèƒ½æ•°æ®æ¤å…¥ (Seeding)

ç³»ç»ŸåŠŸèƒ½åœ¨åº”ç”¨ç¨‹åºå¯åŠ¨æ—¶ç”± EntitlementsStartupSeeder è‡ªåŠ¨æ¤å…¥ã€‚æ¤å…¥ç¨‹åºä¼šæ£€æŸ¥æ¯ä¸ªç³»ç»ŸåŠŸèƒ½æ˜¯å¦å·²å­˜åœ¨ï¼ˆé€šè¿‡åç§°ï¼‰ï¼Œä»…åˆ›å»ºç¼ºå¤±çš„åŠŸèƒ½ â€”â€” ç»ä¸ä¼šè¦†ç›–å·²å­˜åœ¨çš„åŠŸèƒ½ã€‚

<!-- EntitlementsStartupSeeder.cs -->
```csharp
public class EntitlementsStartupSeeder : IStartupSeeder
{
    private readonly IFeatureRepository _features;

    public async Task SeedAsync(CancellationToken ct)
    {
        var systemFeatures = new[]
        {
            new Feature 
            { 
                Name = "Chat.Enabled", 
                DisplayName = "Chat", 
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Communication"
            },
            new Feature 
            { 
                Name = "MaxAdmins", 
                DisplayName = "Maximum Administrators",
                ValueType = FeatureValueType.Numeric,
                DefaultValue = "5",
                MinValue = "1",
                MaxValue = "-1",
                IsSystem = true,
                Category = "Limits"
            },
            new Feature 
            { 
                Name = "SSO.Enabled", 
                DisplayName = "Single Sign-On",
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Security"
            },
        };

        foreach (var feature in systemFeatures)
        {
            if (!await _features.ExistsByNameAsync(feature.Name, ct))
                await _features.AddAsync(feature, ct);
        }
    }
}
```

## é…é¢è·Ÿè¸ª (QuotaCounter)

æ•°å­—åŠŸèƒ½é€šè¿‡ QuotaCounter å®žä½“æ”¯æŒè‡ªåŠ¨é…é¢æ‰§è¡Œã€‚é’ˆå¯¹æ¯ä¸ªé¢å‘æ•°å­—åŠŸèƒ½çš„ IRequireFeature å‘½ä»¤ï¼ŒFeatureCheckBehavior ä¼šå°†å½“å‰ä½¿ç”¨é‡ä¸Žè§£æžåŽçš„é™åˆ¶è¿›è¡Œå¯¹æ¯”æ£€æŸ¥ã€‚

| Property | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant owning this counter |
| ResourceType | string | The feature/resource type being tracked (e.g. Identity.MaxAdminsPerTenant) |
| Used | int | Current confirmed resource count in the database |
| Reserved | int | Active slot reservations for in-flight requests |
| Max | int | Specific tenant limit resolved from plans or settings (-1 = unlimited) |
| PoolRootTenantId | Guid? | Root tenant ID if this resource is shared across sibling tenants in a pool |
| PoolMax | int | Maximum total limit allowed across the entire pool (-1 = unlimited) |

<!-- TenantQuotaService Gating Flow -->
```csharp
// Inside TenantQuotaService.cs:
public async Task<bool> IsQuotaAvailableAsync(
    Guid tenantId, 
    string featureName, 
    int currentUsage, 
    CancellationToken ct = default)
{
    // Concurrency Protection: acquire row-level lock on the tenant
    await _tenantRepository.LockTenantForQuotaAsync(tenantId, ct);

    // Resolve: 1. IFeatureChecker limit, 2. Fallback to legacy TenantSettings, 3. -1 fallback
    var limit = await GetEffectiveLimitAsync(tenantId, featureName, ct);
    if (limit == -1) 
        return true; 
        
    return currentUsage < limit;
}
```

## åŠŸèƒ½ç¼“å­˜ (Feature Cache)

è§£æžåŽçš„åŠŸèƒ½å€¼ç¼“å­˜åœ¨ IFeatureCache ä¸­ï¼Œä»¥é¿å…æ¯æ¬¡è¯·æ±‚éƒ½æŸ¥è¯¢æ•°æ®åº“ã€‚æ¯å½“ç‰ˆæœ¬åŠŸèƒ½å‘ç”Ÿæ›´æ”¹ã€è®¢é˜…è¢«ä¿®æ”¹æˆ–è¦†ç›–è¢«è®¾ç½®/ç§»é™¤æ—¶ï¼Œç¼“å­˜å°±ä¼šå¤±æ•ˆã€‚åœ¨æ²¡æœ‰æƒç›Šæ¨¡å—çš„å¾®æœåŠ¡éƒ¨ç½²ä¸­ï¼ŒNoOpFeatureCache ä¼šå°†æ‰€æœ‰åŠŸèƒ½è§†ä¸ºå·²å¯ç”¨ã€‚

```mermaid
graph TD
    req["Feature Request"]
    %% req: IRequireFeature command
    cache["FeatureCache"]
    %% cache: In-memory cache
    miss["Cache Miss"]
    %% miss: First access
    resolve["Resolution Chain"]
    %% resolve: Override → Edition → Default
    hit["Cache Hit"]
    %% hit: Instant return
    req -->|"GetResolvedValue()"| cache
    cache -->|"exists?"| hit
    cache -->|"not found"| miss
    miss -->|"query DB"| resolve
    resolve -->|"store result"| cache
```

> [!NOTE]
> ç¼“å­˜ä¼šåœ¨ä»¥ä¸‹æƒ…å†µè‡ªåŠ¨å¤±æ•ˆï¼š(1) ä¿®æ”¹äº†ç‰ˆæœ¬åŠŸèƒ½ï¼›(2) åˆ†é…/æ›´æ”¹äº†è®¢é˜…ï¼›(3) è®¾ç½®/ç§»é™¤äº†è‡ªå®šä¹‰è¦†ç›–ã€‚ä¸éœ€è¦æ‰‹åŠ¨æ¸…é™¤ç¼“å­˜ã€‚

## IRequireFeature æ¨¡å¼

è¦å°†ä»»ä½• CQRS å‘½ä»¤ç½®äºŽåŠŸèƒ½æ£€æŸ¥ä¹‹åŽï¼Œåªéœ€å®žçŽ° IRequireFeature æ ‡è®°æŽ¥å£ã€‚FeatureCheckBehavior ä¼šè‡ªåŠ¨æ‹¦æˆªè¯·æ±‚ï¼Œè§£æžç§Ÿæˆ·çš„åŠŸèƒ½å€¼ï¼Œå¦‚æžœç¦ç”¨æˆ–è¶…å‡ºé…é¢åˆ™æ‹’ç»è¯·æ±‚ã€‚

<!-- Using Feature Gates & Quota Gating -->
```csharp
// ─── Boolean Feature Gate (IRequireFeature) ───
// Step 1: Mark your command
public class SendBulkEmailCommand : ICommand, IRequireFeature
{
    public string RequiredFeatureName => "BulkEmail.Enabled";
    
    public List<string> Recipients { get; set; } = [];
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
}

// Step 2: That's it! FeatureCheckBehavior handles the rest.
// If "BulkEmail.Enabled" is resolved to false → returns 403 Forbidden
// If resolved to true → command proceeds normally to the handler


// ─── Numeric Feature Quota (Handler Enforcement) ───
// For numeric features with resource limits, validate quotas in the handler:
public class CreateAdminCommandHandler : IRequestHandler<CreateAdminCommand, Result<Guid>>
{
    private readonly ITenantQuotaService _quotaService;
    private readonly IQuotaCounterRepository _quotaCounterRepository;

    public async Task<Result<Guid>> Handle(CreateAdminCommand request, CancellationToken ct)
    {
        // 1. Validate quota availability (concurrency-safe via LockTenantForQuotaAsync)
        var isAvailable = await _quotaService.IsQuotaAvailableAsync(request.TenantId, "Identity.MaxAdminsPerTenant", currentUsage, ct);
        if (!isAvailable) 
            return Result.Failure(Error.Forbidden("Admin limit exceeded"));

        // 2. Atomically reserve slot in repository
        var reserved = await _quotaCounterRepository.TryReserveSlotAsync(request.TenantId, "Identity.MaxAdminsPerTenant", ct);
        if (!reserved) 
            return Result.Failure(Error.Forbidden("Admin limit exceeded"));

        try
        {
            // Provision resource...
            await _quotaCounterRepository.ConfirmReservationAsync(request.TenantId, "Identity.MaxAdminsPerTenant", ct);
            return Result.Success(adminId);
        }
        catch
        {
            // Rollback reservation on failure
            await _quotaCounterRepository.ReleaseReservationAsync(request.TenantId, "Identity.MaxAdminsPerTenant", ct);
            throw;
        }
    }
}
```

## API ç«¯ç‚¹ (Endpoints)

åŠŸèƒ½æŽ§åˆ¶å™¨æš´éœ²äº† 5 ä¸ª CRUD ç«¯ç‚¹ã€‚ç³»ç»ŸåŠŸèƒ½æ— æ³•è¢«åˆ é™¤ï¼š

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | åˆ—å‡ºæ‰€æœ‰åŠŸèƒ½ï¼ˆæ”¯æŒåˆ†é¡µï¼Œå¯æŒ‰ç±»åˆ«/ç±»åž‹è¿‡æ»¤ï¼‰ | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | é€šè¿‡ ID èŽ·å–åŠŸèƒ½è¯¦æƒ… | JWT | `features.view` |
| `POST` | `/api/v1/features` | åˆ›å»ºæ–°çš„è‡ªå®šä¹‰åŠŸèƒ½ | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | æ›´æ–°åŠŸèƒ½å…ƒæ•°æ®ï¼ˆç³»ç»ŸåŠŸèƒ½ï¼šä»…é™æ›´æ–° DefaultValue/Descriptionï¼‰ | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | è½¯åˆ é™¤è‡ªå®šä¹‰åŠŸèƒ½ï¼ˆç³»ç»ŸåŠŸèƒ½æ— æ³•è¢«åˆ é™¤ï¼‰ | JWT | `features.delete` |

---

## See Also

- [æƒç›Šæ€»è§ˆ (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [ç‰ˆæœ¬ (Editions)](../../technical-docs/09-modules/entitlements)
- [åŠŸèƒ½è¦†ç›– (Feature Overrides)](../../technical-docs/09-modules/entitlements)

