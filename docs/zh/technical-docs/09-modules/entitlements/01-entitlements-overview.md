# æƒç›Šæ€»è§ˆ (Entitlements Overview)

åŸºäºŽç‰ˆæœ¬çš„åŠŸèƒ½é—¨æŽ§ï¼ŒåŒ…å«åŠŸèƒ½ã€ç‰ˆæœ¬ã€è®¢é˜…ä»¥åŠåŸºäºŽç§Ÿæˆ·çš„è‡ªå®šä¹‰è¦†ç›–ã€‚

æƒç›Šæ¨¡å—æ˜¯ SCRIPE çš„è®¡åˆ’ä¸ŽåŠŸèƒ½ç®¡ç†å¼•æ“Žã€‚å®ƒå®šä¹‰äº†æ¯ä¸ªç§Ÿæˆ· (tenant) èƒ½èŽ·å¾—å“ªäº›èƒ½åŠ›ï¼Œè®¡åˆ’ï¼ˆç‰ˆæœ¬ï¼‰å¦‚ä½•æ‰“åŒ…è¿™äº›èƒ½åŠ›ï¼Œä»¥åŠè®¢é˜…å¦‚ä½•å°†ç§Ÿæˆ·ä¸Žè®¡åˆ’å…³è”èµ·æ¥ã€‚

## ä»€ä¹ˆæ˜¯æƒç›Š (Entitlements)ï¼Ÿ

æƒç›Šæ¨¡å—è´Ÿè´£æ ¹æ®ç§Ÿæˆ·è®¢é˜…çš„ç‰ˆæœ¬ï¼ˆè®¡åˆ’ï¼‰æŽ§åˆ¶å…¶å¯è®¿é—®çš„åŠŸèƒ½ã€‚å®ƒæä¾›äº†ä¸€ä¸ªä¸‰çº§è§£æžé“¾ï¼šåŠŸèƒ½é»˜è®¤å€¼ â†’ ç‰ˆæœ¬å€¼ â†’ ç§Ÿæˆ·è‡ªå®šä¹‰è¦†ç›–ï¼Œä»Žè€Œç¡®ä¿ä¸ºå¹³å°è¿è¥å•†å’Œç»é”€å•†ç§Ÿæˆ·æä¾›æœ€å¤§çš„çµæ´»æ€§ã€‚

| Concept | Analogy | Example |
| --- | --- | --- |
| Feature | A switch or dial on your platform | Chat.Enabled, MaxAdmins, Theme |
| Edition | A product SKU / pricing plan | Basic ($29/mo), Pro ($99/mo), Enterprise (custom) |
| Subscription | A customer's contract | Acme Corp → Pro plan, monthly, active since Jan 2026 |
| Override | A one-off exception | Give Acme Corp 500 admins instead of the Pro default of 50 |

## æž¶æž„

æƒç›Šç³»ç»Ÿç”±å››ä¸ªç›¸äº’å…³è”çš„é¢†åŸŸ (Domains) ç»„æˆï¼Œå®ƒä»¬ååŒå·¥ä½œä»¥æä¾›å®Œæ•´çš„åŠŸèƒ½é—¨æŽ§ (feature-gating) è§£å†³æ–¹æ¡ˆã€‚

```mermaid
graph TD
    feat["Features"]
    %% feat: Boolean / Numeric / String capabilities
    ed["Editions"]
    %% ed: Named plans (Basic, Pro, Enterprise)
    sub["Subscriptions"]
    %% sub: Tenant ↔ Edition binding
    ovr["Overrides"]
    %% ovr: Per-tenant custom values
    cache["FeatureCache"]
    %% cache: In-memory resolved values
    pipe["FeatureCheckBehavior"]
    %% pipe: AstraFlow mediator pipeline gate
    feat -->|"bundled into"| ed
    ed -->|"linked via"| sub
    sub -->|"resolved into"| cache
    ovr -->|"overrides"| cache
    cache -->|"checked by"| pipe
```

## å››å¤§é¢†åŸŸ

æ¯ä¸ªé¢†åŸŸè´Ÿè´£å¤„ç†æƒç›Šç”Ÿå‘½å‘¨æœŸä¸­çš„ç‰¹å®šæ–¹é¢ï¼š

| Domain | Entity | Responsibility | Key Operations |
| --- | --- | --- | --- |
| Features | Feature | Define controllable capabilities (boolean toggle, numeric quota, string config) | CRUD, Seed system features, ValueType validation |
| Editions | Edition, EditionVersion, EditionFeature | Named plans that bundle feature values with versioning | CRUD, Version management, Rollout strategies, Direct-apply |
| Subscriptions | TenantSubscription | Bind tenants to editions with full lifecycle | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew |
| Overrides | TenantFeatureOverride | Per-tenant custom values bypassing edition defaults | Set, Remove, List, Resolve all features |

## åŠŸèƒ½å€¼è§£æžé“¾

å½“ç³»ç»Ÿéœ€è¦ç¡®å®šæŸä¸ªç§Ÿæˆ·çš„åŠŸèƒ½å€¼æ—¶ï¼Œå®ƒä¼šéµå¾ªä¸¥æ ¼çš„ä¼˜å…ˆçº§é“¾ã€‚æä¾›å€¼çš„æœ€é«˜ä¼˜å…ˆçº§æ¥æºå°†èƒœå‡ºã€‚

<!-- Feature Value Resolution Chain -->
```text
Priority (highest → lowest):

┌─────────────────────────────────────────────────────────────────────────┐
│  1. TenantFeatureOverride  →  Custom value set for THIS specific tenant │
│     Example: "MaxAdmins" = 500 (override for Acme Corp)                 │
├─────────────────────────────────────────────────────────────────────────┤
│  2. EditionFeature         →  Value set in the tenant's active edition  │
│     Example: "MaxAdmins" = 50 (Pro plan default)                        │
├─────────────────────────────────────────────────────────────────────────┤
│  3. Feature.DefaultValue   →  Global fallback for the feature           │
│     Example: "MaxAdmins" = 5 (platform default)                         │
└─────────────────────────────────────────────────────────────────────────┘

Resolution Order:
  Check Override → exists? use it : Check Edition → exists? use it : use Default
```

> [!TIP]
> è§£æžé“¾é‡‡ç”¨å»¶è¿Ÿè¯„ä¼° (lazy evaluation) â€”â€” å€¼åœ¨é¦–æ¬¡è§£æžåŽä¼šè¢«ç¼“å­˜ï¼Œå¹¶åœ¨è®¢é˜…ã€ç‰ˆæœ¬æˆ–è¦†ç›–å‘ç”Ÿå˜åŒ–æ—¶å¤±æ•ˆã€‚

## ç®¡é“é›†æˆ (Pipeline Integration)

SCRIPE é€šè¿‡ FeatureCheckBehavior å°†æƒç›Šç›´æŽ¥é›†æˆåˆ° SCRIPE mediator CQRS ç®¡é“ä¸­ã€‚å®žçŽ° IRequireFeature çš„å‘½ä»¤å’ŒæŸ¥è¯¢ä¼šè‡ªåŠ¨å—åˆ°é—¨æŽ§ä¿æŠ¤ â€”â€” å¦‚æžœè§£æžå‡ºçš„ç§Ÿæˆ·åŠŸèƒ½å€¼ä¸ºç¦ç”¨çŠ¶æ€ï¼Œè¯·æ±‚å°†åœ¨åˆ°è¾¾å¤„ç†ç¨‹åºä¹‹å‰è¢«æ‹’ç»ã€‚

<!-- IRequireFeature Interface -->
```csharp
// Mark a command to require a feature
public class CreateChatRoomCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "Chat.Enabled";
    
    // ... command properties
    public string Name { get; set; }
    public string Description { get; set; }
}
```

```mermaid
graph TD
    start["Request Received"]
    %% start: Command/Query enters FeatureCheckBehavior
    optCheck["Opt-in Check"]
    %% optCheck: Does the request implement IRequireFeature?
    bypassCheck["System Bypass"]
    %% bypassCheck: Is user system protected admin or super admin with no TenantId context?
    tenantCheck["Tenant Context check"]
    %% tenantCheck: Is TenantId present in current user context?
    resolve["Resolve Feature"]
    %% resolve: IFeatureChecker.IsEnabledAsync(tenantId, featureName) called
    fail["Forbidden Failure"]
    %% fail: Return Result.Failure(Forbidden) with feature.notAvailable
    proceed["Proceed"]
    %% proceed: Forward to next behavior or command handler
    start --> optCheck
    optCheck -->|"No (pass through)"| proceed
    optCheck -->|"Yes"| bypassCheck
    bypassCheck -->|"Yes (bypass)"| proceed
    bypassCheck -->|"No"| tenantCheck
    tenantCheck -->|"No TenantId"| fail
    tenantCheck -->|"TenantId exists"| resolve
    resolve -->|"Disabled (false)"| fail
    resolve -->|"Enabled (true)"| proceed
```

> [!TIP]
> è¦å°†å‘½ä»¤éšè—åœ¨åŠŸèƒ½é—¨æŽ§ä¹‹åŽï¼Œåªéœ€å®žçŽ° IRequireFeature å¹¶å°† RequiredFeatureName è®¾ç½®ä¸ºè¯¥åŠŸèƒ½çš„ç¨³å®šç³»ç»Ÿé”®ï¼ˆä¾‹å¦‚ 'Chat.Enabled'ï¼‰ã€‚æ— éœ€ç¼–å†™é¢å¤–ä»£ç ã€‚

## 配额限制与插槽保留

数值型功能表示在创建租户资源时强制执行的配额。SCRIPE 使用并发安全的原子保留模式来管理这些限制。

<!-- TryReserveSlotAsync Implementation -->
```csharp
// Inside QuotaCounterRepository.cs:
public async Task<bool> TryReserveSlotAsync(Guid tenantId, string resourceType, CancellationToken ct = default)
{
    var counter = await GetAsync(tenantId, resourceType, ct);
    if (counter == null) return true; // No counter = no limit

    // Check 1: Per-tenant limit
    if (counter.Max != -1 && (counter.Used + counter.Reserved) >= counter.Max)
        return false;

    // Check 2: Pooled limit (sibling tenants sharing a PoolRootTenantId)
    if (counter.PoolRootTenantId.HasValue)
    {
        var rootCounter = await GetAsync(counter.PoolRootTenantId.Value, resourceType, ct);
        if (rootCounter != null && rootCounter.PoolMax != -1)
        {
            var poolUsage = await GetPoolUsageAsync(counter.PoolRootTenantId.Value, resourceType, ct);
            if (poolUsage >= rootCounter.PoolMax)
                return false;
        }
    }

    // Atomically reserve the slot
    counter.Reserved++;
    await _db.SaveChangesAsync(ct);
    return true;
}
```

> [!NOTE]
> TryReserveSlotAsync 递增已保留的计数器。处理程序在成功时确认保留，失败时释放保留。

## CQRS å‘½ä»¤ä¸ŽæŸ¥è¯¢æ˜ å°„

æƒç›Šæ¨¡å—æ³¨å†Œäº†è·¨è¶Šå››ä¸ªé¢†åŸŸçš„ 31 ä¸ª SCRIPE mediator å¤„ç†ç¨‹åºã€‚æ¯ä¸ªå‘½ä»¤éƒ½æœ‰ä¸€ä¸ªå¯¹åº”çš„ FluentValidation éªŒè¯å™¨ç”¨äºŽè¾“å…¥éªŒè¯ã€‚

| Domain | Commands | Queries |
| --- | --- | --- |
| Features | CreateFeature, UpdateFeature, DeleteFeature | GetFeatures (paginated), GetFeatureById |
| Editions | CreateEdition, UpdateEdition, DeleteEdition, SetEditionFeatures, DirectApplyFeatures, CreateEditionVersion, PublishEditionVersion, RollbackEditionVersion | GetEditions, GetEditionById, GetEditionFeatures, GetEditionVersions |
| Subscriptions | AssignSubscription, UpgradeSubscription, DowngradeSubscription, SuspendSubscription, ResumeSubscription, CancelSubscription, RenewSubscription | GetSubscriptions, GetSubscriptionById, GetDowngradeImpact, GetTenantActiveSubscription |
| Overrides | SetFeatureOverride, RemoveFeatureOverride | GetTenantOverrides, GetResolvedFeatures |

## ä¾èµ–æ³¨å…¥ (DI) æ³¨å†Œ

æ‰€æœ‰æƒç›ŠæœåŠ¡å‡é€šè¿‡ DependencyInjection.cs ä¸­çš„ AddEntitlementsModule æ‰©å±•æ–¹æ³•è¿›è¡Œæ³¨å†Œã€‚è¯¥æ¨¡å—éµå¾ª SCRIPE çš„æ ‡å‡†æ³¨å†Œæ¨¡å¼ã€‚

<!-- DependencyInjection.cs -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddEntitlementsModule(
        this IServiceCollection services, IConfiguration config)
    {
        // Domain repositories
        services.AddScoped<IFeatureRepository, FeatureRepository>();
        services.AddScoped<IEditionRepository, EditionRepository>();
        services.AddScoped<ISubscriptionRepository, SubscriptionRepository>();
        services.AddScoped<IFeatureOverrideRepository, FeatureOverrideRepository>();
        
        // Application services
        services.AddScoped<IFeatureCache, FeatureCache>();
        services.AddScoped<IEditionConstraintValidator, EditionConstraintValidator>();
        services.AddScoped<IDowngradeImpactValidator, DowngradeImpactValidator>();
        services.AddScoped<IOverflowPolicyExecutor, OverflowPolicyExecutor>();
        services.AddScoped<IQuotaCounterProvisioner, QuotaCounterProvisioner>();
        
        // AstraFlow mediator pipeline behavior
        services.AddTransient(typeof(IPipelineBehavior<,>), 
            typeof(FeatureCheckBehavior<,>));
        
        // Startup seeder (seeds system features)
        services.AddTransient<IStartupSeeder, EntitlementsStartupSeeder>();
        
        return services;
    }
}
```

## åŽç«¯ç»“æž„

æƒç›ŠåŽç«¯éµå¾ª SCRIPE æ ‡å‡†çš„æ•´æ´æž¶æž„ (Clean Architecture) æ¨¡å—å¸ƒå±€ï¼ŒåŒ…å«é¢†åŸŸå±‚ (Domain)ã€åº”ç”¨å±‚ (Application) å’ŒåŸºç¡€è®¾æ–½å±‚ (Infrastructure)ã€‚

<!-- Backend Module Structure -->
```text
Entitlements/
├── Entitlements.Domain/
│   ├── Entities/
│   │   ├── Feature.cs                  # Controllable capability
│   │   ├── Edition.cs                  # Named plan (Basic, Pro, Enterprise)
│   │   ├── EditionFeature.cs           # Feature value within an edition
│   │   ├── EditionVersion.cs           # Versioned snapshot of edition features
│   │   ├── TenantSubscription.cs       # Tenant ↔ Edition binding
│   │   ├── TenantFeatureOverride.cs    # Per-tenant custom value
│   │   └── QuotaCounter.cs            # Usage tracking for numeric features
│   ├── Interfaces/
│   │   ├── IFeatureRepository.cs
│   │   ├── IEditionRepository.cs
│   │   ├── ISubscriptionRepository.cs
│   │   └── IFeatureOverrideRepository.cs
│   ├── Enums/
│   │   ├── FeatureValueType.cs         # Boolean, Numeric, String
│   │   ├── OverflowPolicy.cs           # Block, Warn, Allow
│   │   ├── SubscriptionType.cs         # Monthly, Annual, Lifetime, Trial
│   │   ├── SubscriptionStatus.cs       # Active, Suspended, Cancelled, Expired
│   │   ├── RolloutStrategy.cs          # Immediate, Gradual, Manual
│   │   └── ExpiryBehavior.cs           # Downgrade, Suspend, Grace
│   └── Specifications/
│       └── FeatureSearchSpec.cs
├── Entitlements.Application/
│   ├── Commands/
│   │   ├── Features/     # CreateFeature, UpdateFeature, DeleteFeature
│   │   ├── Editions/     # CRUD + SetFeatures + DirectApply + Versions
│   │   ├── Subscriptions/ # Assign, Upgrade, Downgrade, Suspend, Resume, Cancel
│   │   └── Overrides/    # SetOverride, RemoveOverride
│   ├── Queries/
│   │   ├── Features/     # GetFeatures, GetFeatureById
│   │   ├── Editions/     # GetEditions, GetById, GetFeatures, GetVersions
│   │   ├── Subscriptions/ # GetSubscriptions, GetById, GetDowngradeImpact
│   │   └── Overrides/    # GetOverrides, GetResolvedFeatures
│   ├── DTOs/             # Request/Response DTOs
│   ├── Mapping/          # explicit DTO mapping rules
│   ├── Services/
│   │   └── EditionConstraintValidator.cs
│   └── Abstractions/
│       ├── IFeatureCache.cs
│       ├── IDowngradeImpactValidator.cs
│       ├── IOverflowPolicyExecutor.cs
│       └── IQuotaCounterProvisioner.cs
└── Entitlements.Infrastructure/
    ├── EntitlementsDbContextFactory.cs
    ├── EntitlementsStartupSeeder.cs
    ├── Persistence/
    │   ├── FeatureRepository.cs
    │   ├── EditionRepository.cs
    │   ├── SubscriptionRepository.cs
    │   └── FeatureOverrideRepository.cs
    ├── Caching/
    │   ├── FeatureCache.cs
    │   └── NoOpFeatureCache.cs
    └── DependencyInjection.cs
```

## å‰ç«¯ç»“æž„

å‰ç«¯ä¸ŽåŽç«¯ç›¸å‘¼åº”ï¼ŒåŒ…å«å››ä¸ªå­æ¨¡å—ï¼ˆç‰ˆæœ¬ã€åŠŸèƒ½ã€è®¢é˜…ã€è¦†ç›–ï¼‰ï¼Œæ¯ä¸ªæ¨¡å—éƒ½éµå¾ª SOLID è§†å›¾/è§†å›¾æ¨¡åž‹ (View/ViewModel) æ¨¡å¼ã€‚

<!-- Frontend Module Structure -->
```text
src/modules/entitlements/
├── editions/                    # Edition management
│   └── src/
│       ├── domain/
│       │   ├── entities/        # Edition.ts, EditionFeature.ts, EditionVersion.ts
│       │   └── interfaces/      # IEditionRepository.ts
│       ├── data/
│       │   ├── models/          # EditionDto.ts, EditionFeatureDto.ts
│       │   ├── mappers/         # EditionMapper.ts
│       │   └── repositories/    # EditionRepository.ts
│       └── presentation/
│           ├── viewmodels/      # useEditionsViewModel.ts, useEditionDetailViewModel.ts
│           ├── views/           # EditionsView.tsx, EditionDetailView.tsx
│           └── components/      # EditionFeaturesTable.tsx, VersionHistory.tsx
├── features/                    # Feature registry
│   └── src/ { domain, data, presentation }
├── subscriptions/               # Subscription lifecycle
│   └── src/ { domain, data, presentation }
└── overrides/                   # Per-tenant overrides
    └── src/ { domain, data, presentation }
```

## API æŽ§åˆ¶å™¨

æƒç›Šæ¨¡å—è·¨ 4 ä¸ªæŽ§åˆ¶å™¨æš´éœ²äº† 31 ä¸ª API ç«¯ç‚¹ (endpoints)ï¼Œæ‰€æœ‰ç«¯ç‚¹å‡ç»è¿‡ JWT èº«ä»½éªŒè¯ï¼Œå¹¶å—åŸºäºŽæƒé™çš„æŽˆæƒä¿æŠ¤ã€‚

| Controller | Route Prefix | Endpoints | Permission Prefix | Key Operations |
| --- | --- | --- | --- | --- |
| EditionsController | /api/v1/editions | 11 | editions.* | CRUD, SetFeatures, DirectApply, Versions, Publish, Rollback |
| FeaturesController | /api/v1/features | 5 | features.* | CRUD (system features are read-only) |
| SubscriptionsController | /api/v1/subscriptions | 12 | subscriptions.* | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew, DowngradeImpact |
| TenantFeaturesController | /api/v1/tenants/{id}/features | 4 | features.* | SetOverride, RemoveOverride, GetOverrides, GetResolved |

## å¯ç”¨ä¸Žç¦ç”¨æƒç›Šçš„å¯¹æ¯”

ä¸‹è¡¨å±•ç¤ºäº†å¯ç”¨æƒç›Šæ¨¡å—ä¸Žåœ¨æ²¡æœ‰è¯¥æ¨¡å—çš„æƒ…å†µä¸‹è¿è¡Œæ—¶çš„åŠŸèƒ½å·®å¼‚ï¼š

| Capability | Without Entitlements | With Entitlements |
| --- | --- | --- |
| Feature Gating | Manual if/else checks scattered in code | Automatic pipeline-level gating via IRequireFeature |
| Plan Management | Hard-coded tier logic | Dynamic editions with feature bundles |
| Quota Enforcement | No enforcement | Automatic quota tracking with QuotaCounter |
| Plan Changes | Manual DB updates | Safe upgrade/downgrade with impact analysis |
| Custom Deals | Code changes required | Override via API without touching code |
| Version Control | No versioning | Edition versions with rollout strategies |
| Audit Trail | No tracking | Every change audited automatically |
| Reseller Support | Not possible | Tenant-scoped retail editions |

## NoOp åŽå¤‡æœºåˆ¶ (Fallback)

å½“æœªåŠ è½½æƒç›Šæ¨¡å—æ—¶ï¼ˆä¾‹å¦‚åœ¨ä¸åŒ…å«æƒç›Šçš„å¾®æœåŠ¡ä¸­ï¼‰ï¼ŒSCRIPE ä¼šæ³¨å†Œä¸€ä¸ª NoOpFeatureCacheã€‚è¿™å…è®¸ IRequireFeature å‘½ä»¤æ— é”™è¯¯åœ°é€šè¿‡ â€”â€” æ‰€æœ‰åŠŸèƒ½é»˜è®¤è¢«è§†ä¸ºå·²å¯ç”¨ã€‚

<!-- NoOpFeatureCache.cs -->
```csharp
/// <summary>
/// Registered when the Entitlements module is not loaded.
/// All features are treated as enabled with unlimited quotas.
/// </summary>
public class NoOpFeatureCache : IFeatureCache
{
    public Task<ResolvedFeature> GetResolvedValue(
        Guid tenantId, string featureName)
    {
        return Task.FromResult(new ResolvedFeature
        {
            Name = featureName,
            Value = "true",          // Always enabled
            ValueType = FeatureValueType.Boolean,
            Source = ResolutionSource.Default,
        });
    }

    public Task<int> GetCurrentUsage(Guid tenantId, string featureName)
        => Task.FromResult(0); // No usage tracked
}
```

> [!NOTE]
> NoOp åŽå¤‡æœºåˆ¶ç¡®ä¿æ¨¡å—å¯ä»¥ä½¿ç”¨ IRequireFeature è€Œæ— éœ€ç¡¬ä¾èµ–æƒç›Šæ¨¡å—ã€‚åœ¨ç”Ÿäº§çŽ¯å¢ƒçš„å•ä½“æ¨¡å¼ä¸‹ï¼ŒçœŸå®žçš„ FeatureCache å§‹ç»ˆå¯ç”¨ã€‚

## å¿«é€Ÿå…¥é—¨

æŒ‰ç…§ä»¥ä¸‹ 5 ä¸ªæ­¥éª¤ä¸ºæ‚¨çš„å¹³å°è®¾ç½®æƒç›Šç³»ç»Ÿã€‚æ¯ä¸ªæ­¥éª¤éƒ½å»ºç«‹åœ¨å‰ä¸€ä¸ªæ­¥éª¤çš„åŸºç¡€ä¹‹ä¸Šï¼š

<!-- Quick Start Steps -->
```text
Step 1: Define Features
  → POST /api/v1/features
  → Create features like "Chat.Enabled" (Boolean), "MaxAdmins" (Numeric)

Step 2: Create Editions
  → POST /api/v1/editions
  → Create plans like "Basic", "Pro", "Enterprise"
  → Set feature values per edition

Step 3: Assign Subscriptions
  → POST /api/v1/subscriptions
  → Link each tenant to an edition

Step 4: Gate Commands (Optional)
  → Implement IRequireFeature on commands
  → FeatureCheckBehavior automatically enforces

Step 5: Apply Overrides (Optional)
  → POST /api/v1/tenants/{id}/features/overrides
  → Give specific tenants custom values
```

---

## See Also

- [ç‰ˆæœ¬ (Editions)](../../technical-docs/09-modules/entitlements)
- [è®¢é˜… (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [åŠŸèƒ½ (Features)](../../technical-docs/09-modules/entitlements)
- [åŠŸèƒ½è¦†ç›– (Feature Overrides)](../../technical-docs/09-modules/entitlements)
- [CQRS 管道](../../technical-docs/02-architecture)

