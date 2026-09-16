# 权益总览 (Entitlements Overview)

基于版本的功能门控，包含功能、版本、订阅以及基于租户的自定义覆盖。

权益模块是 SCRIPE 的计划与功能管理引擎。它定义了每个租户 (tenant) 能获得哪些能力，计划（版本）如何打包这些能力，以及订阅如何将租户与计划关联起来。

| Current Reality | Status | Boundary |
| --- | --- | --- |
| SCRIPE platform features, editions, tenant subscriptions, and quotas | Current | Keep in Entitlements |
| Platform invoices and payment transactions | Current | Platform billing only: SCRIPE billing tenants |
| Platform leads and lead activities | Fenced | Move to Platform Sales or CRM when that module exists |
| Tenant plans, user subscriptions, and tenant payment gateways | Fenced | Do not treat as final Catalog or Finance Lite architecture |
| Tenant customer invoices, receipts, refunds, balances, and taxes | Missing | Build later in Finance Lite, not by reusing platform billing entities |

## 什么是权益 (Entitlements)？

权益模块负责根据租户订阅的版本（计划）控制其可访问的功能。它提供了一个三级解析链：功能默认值 → 版本值 → 租户自定义覆盖，从而确保为平台运营商和经销商租户提供最大的灵活性。

| Concept | Analogy | Example |
| --- | --- | --- |
| Feature | A switch or dial on your platform | Chat.Enabled, MaxAdmins, Theme |
| Edition | A product SKU / pricing plan | Basic ($29/mo), Pro ($99/mo), Enterprise (custom) |
| Subscription | A customer's contract | Acme Corp → Pro plan, monthly, active since Jan 2026 |
| Override | A one-off exception | Give Acme Corp 500 admins instead of the Pro default of 50 |

## 架构

权益系统由四个相互关联的领域 (Domains) 组成，它们协同工作以提供完整的功能门控 (feature-gating) 解决方案。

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

## 四大领域

每个领域负责处理权益生命周期中的特定方面：

| Domain | Entity | Responsibility | Key Operations |
| --- | --- | --- | --- |
| Features | Feature | Define controllable capabilities (boolean toggle, numeric quota, string config) | CRUD, Seed system features, ValueType validation |
| Editions | Edition, EditionVersion, EditionFeature | Named plans that bundle feature values with versioning | CRUD, Version management, Rollout strategies, Direct-apply |
| Subscriptions | TenantSubscription | Bind tenants to editions with full lifecycle | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew |
| Overrides | TenantFeatureOverride | Per-tenant custom values bypassing edition defaults | Set, Remove, List, Resolve all features |

## 功能值解析链

当系统需要确定某个租户的功能值时，它会遵循严格的优先级链。提供值的最高优先级来源将胜出。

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
> 解析链采用延迟评估 (lazy evaluation) —— 值在首次解析后会被缓存，并在订阅、版本或覆盖发生变化时失效。

## 管道集成 (Pipeline Integration)

SCRIPE 通过 FeatureCheckBehavior 将权益直接集成到 SCRIPE mediator CQRS 管道中。实现 IRequireFeature 的命令和查询会自动受到门控保护 —— 如果解析出的租户功能值为禁用状态，请求将在到达处理程序之前被拒绝。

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
> 要将命令隐藏在功能门控之后，只需实现 IRequireFeature 并将 RequiredFeatureName 设置为该功能的稳定系统键（例如 'Chat.Enabled'）。无需编写额外代码。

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

## CQRS 命令与查询映射

权益模块注册了跨越四个领域的 31 个 SCRIPE mediator 处理程序。每个命令都有一个对应的 FluentValidation 验证器用于输入验证。

| Domain | Commands | Queries |
| --- | --- | --- |
| Features | CreateFeature, UpdateFeature, DeleteFeature | GetFeatures (paginated), GetFeatureById |
| Editions | CreateEdition, UpdateEdition, DeleteEdition, SetEditionFeatures, DirectApplyFeatures, CreateEditionVersion, PublishEditionVersion, RollbackEditionVersion | GetEditions, GetEditionById, GetEditionFeatures, GetEditionVersions |
| Subscriptions | AssignSubscription, UpgradeSubscription, DowngradeSubscription, SuspendSubscription, ResumeSubscription, CancelSubscription, RenewSubscription | GetSubscriptions, GetSubscriptionById, GetDowngradeImpact, GetTenantActiveSubscription |
| Overrides | SetFeatureOverride, RemoveFeatureOverride | GetTenantOverrides, GetResolvedFeatures |

## 依赖注入 (DI) 注册

所有权益服务均通过 DependencyInjection.cs 中的 AddEntitlementsModule 扩展方法进行注册。该模块遵循 SCRIPE 的标准注册模式。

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

## 后端结构

权益后端遵循 SCRIPE 标准的整洁架构 (Clean Architecture) 模块布局，包含领域层 (Domain)、应用层 (Application) 和基础设施层 (Infrastructure)。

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

## 前端结构

前端与后端相呼应，包含四个子模块（版本、功能、订阅、覆盖），每个模块都遵循 SOLID 视图/视图模型 (View/ViewModel) 模式。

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

## API 控制器

权益模块跨 4 个控制器暴露了 31 个 API 端点 (endpoints)，所有端点均经过 JWT 身份验证，并受基于权限的授权保护。

| Controller | Route Prefix | Endpoints | Permission Prefix | Key Operations |
| --- | --- | --- | --- | --- |
| EditionsController | /api/v1/editions | 11 | editions.* | CRUD, SetFeatures, DirectApply, Versions, Publish, Rollback |
| FeaturesController | /api/v1/features | 5 | features.* | CRUD (system features are read-only) |
| SubscriptionsController | /api/v1/subscriptions | 12 | subscriptions.* | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew, DowngradeImpact |
| TenantFeaturesController | /api/v1/tenants/{id}/features | 4 | features.* | SetOverride, RemoveOverride, GetOverrides, GetResolved |

## 启用与禁用权益的对比

下表展示了启用权益模块与在没有该模块的情况下运行时的功能差异：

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

## NoOp 后备机制 (Fallback)

当未加载权益模块时（例如在不包含权益的微服务中），SCRIPE 会注册一个 NoOpFeatureCache。这允许 IRequireFeature 命令无错误地通过 —— 所有功能默认被视为已启用。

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
> NoOp 后备机制确保模块可以使用 IRequireFeature 而无需硬依赖权益模块。在生产环境的单体模式下，真实的 FeatureCache 始终可用。

## 快速入门

按照以下 5 个步骤为您的平台设置权益系统。每个步骤都建立在前一个步骤的基础之上：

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

- [版本 (Editions)](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [功能 (Features)](../../technical-docs/09-modules/entitlements)
- [功能覆盖 (Feature Overrides)](../../technical-docs/09-modules/entitlements)
- [CQRS 管道](../../technical-docs/02-architecture)

