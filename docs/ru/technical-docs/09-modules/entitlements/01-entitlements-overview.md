# Обзор прав доступа

Управление доступом к функциям на основе редакций с помощью функций, редакций, подписок и переопределений для каждого тэнанта.

Модуль прав доступа (Entitlements) — это механизм управления планами и функциями в SCRIPE. Он определяет, какие возможности получает каждый тэнант, как планы (редакции) группируют эти возможности и как подписки связывают тэнантов с планами.

| Current Reality | Status | Boundary |
| --- | --- | --- |
| SCRIPE platform features, editions, tenant subscriptions, and quotas | Current | Keep in Entitlements |
| Platform invoices and payment transactions | Current | Platform billing only: SCRIPE billing tenants |
| Platform leads and lead activities | Fenced | Move to Platform Sales or CRM when that module exists |
| Tenant plans, user subscriptions, and tenant payment gateways | Fenced | Do not treat as final Catalog or Finance Lite architecture |
| Tenant customer invoices, receipts, refunds, balances, and taxes | Missing | Build later in Finance Lite, not by reusing platform billing entities |

## Что такое права доступа?

Права доступа — это модуль, отвечающий за контроль того, к каким функциям тэнант может получить доступ на основе его подписки на редакцию (план). Он обеспечивает трехуровневую цепочку разрешения: Значения функций по умолчанию → Значения редакции → Переопределения для конкретного тэнанта, обеспечивая максимальную гибкость как для операторов платформы, так и для тэнантов-реселлеров.

| Concept | Analogy | Example |
| --- | --- | --- |
| Feature | A switch or dial on your platform | Chat.Enabled, MaxAdmins, Theme |
| Edition | A product SKU / pricing plan | Basic ($29/mo), Pro ($99/mo), Enterprise (custom) |
| Subscription | A customer's contract | Acme Corp → Pro plan, monthly, active since Jan 2026 |
| Override | A one-off exception | Give Acme Corp 500 admins instead of the Pro default of 50 |

## Архитектура

Система прав доступа состоит из четырех взаимосвязанных доменов, которые работают вместе, чтобы обеспечить комплексное решение для контроля доступа к функциям (feature-gating).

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

## Четыре домена

Каждый домен управляет определенным аспектом жизненного цикла прав доступа:

| Domain | Entity | Responsibility | Key Operations |
| --- | --- | --- | --- |
| Features | Feature | Define controllable capabilities (boolean toggle, numeric quota, string config) | CRUD, Seed system features, ValueType validation |
| Editions | Edition, EditionVersion, EditionFeature | Named plans that bundle feature values with versioning | CRUD, Version management, Rollout strategies, Direct-apply |
| Subscriptions | TenantSubscription | Bind tenants to editions with full lifecycle | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew |
| Overrides | TenantFeatureOverride | Per-tenant custom values bypassing edition defaults | Set, Remove, List, Resolve all features |

## Цепочка разрешения значений функций

Когда системе нужно определить значение функции для тэнанта, она следует строгой цепочке приоритетов. Побеждает источник с наивысшим приоритетом, предоставляющий значение.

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
> Цепочка разрешения вычисляется лениво (lazy) — значения кэшируются после первого разрешения и инвалидируются при изменении подписок, редакций или переопределений.

## Интеграция с пайплайном

SCRIPE интегрирует права доступа непосредственно в CQRS-пайплайн SCRIPE mediator через FeatureCheckBehavior. Команды и запросы, реализующие IRequireFeature, автоматически проверяются — если разрешенное значение функции для тэнанта отключено, запрос отклоняется до того, как достигнет обработчика.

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
> Чтобы скрыть команду за функцией, просто реализуйте IRequireFeature и установите RequiredFeatureName равным стабильному системному ключу функции (например, 'Chat.Enabled'). Дополнительный код не требуется.

## Контроль квот и резервирование слотов

Числовые функции представляют собой квоты, применяемые при создании ресурсов арендатора. SCRIPE использует потокобезопасный атомарный шаблон резервирования для управления этими лимитами.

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
> TryReserveSlotAsync увеличивает счетчик зарезервированных слотов. Обработчик подтверждает резервирование при успешном выполнении или освобождает его при сбое.

## Карта команд и запросов CQRS

Модуль прав доступа регистрирует 31 обработчик SCRIPE mediator, охватывающий четыре домена. Каждая команда имеет соответствующий валидатор FluentValidation для проверки ввода.

| Domain | Commands | Queries |
| --- | --- | --- |
| Features | CreateFeature, UpdateFeature, DeleteFeature | GetFeatures (paginated), GetFeatureById |
| Editions | CreateEdition, UpdateEdition, DeleteEdition, SetEditionFeatures, DirectApplyFeatures, CreateEditionVersion, PublishEditionVersion, RollbackEditionVersion | GetEditions, GetEditionById, GetEditionFeatures, GetEditionVersions |
| Subscriptions | AssignSubscription, UpgradeSubscription, DowngradeSubscription, SuspendSubscription, ResumeSubscription, CancelSubscription, RenewSubscription | GetSubscriptions, GetSubscriptionById, GetDowngradeImpact, GetTenantActiveSubscription |
| Overrides | SetFeatureOverride, RemoveFeatureOverride | GetTenantOverrides, GetResolvedFeatures |

## Регистрация внедрения зависимостей (DI)

Все сервисы прав доступа регистрируются через метод расширения AddEntitlementsModule в DependencyInjection.cs. Модуль следует стандартному паттерну регистрации SCRIPE.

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

## Структура бэкенда

Бэкенд прав доступа следует стандартной структуре модулей Clean Architecture SCRIPE со слоями Domain, Application и Infrastructure.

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

## Структура фронтенда

Фронтенд зеркально отражает бэкенд с четырьмя подмодулями (редакции, функции, подписки, переопределения), каждый из которых следует паттерну SOLID View/ViewModel.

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

## API Контроллеры

Модуль прав доступа предоставляет 31 API-эндпоинт в 4 контроллерах, все они аутентифицируются с помощью JWT и защищены авторизацией на основе разрешений.

| Controller | Route Prefix | Endpoints | Permission Prefix | Key Operations |
| --- | --- | --- | --- | --- |
| EditionsController | /api/v1/editions | 11 | editions.* | CRUD, SetFeatures, DirectApply, Versions, Publish, Rollback |
| FeaturesController | /api/v1/features | 5 | features.* | CRUD (system features are read-only) |
| SubscriptionsController | /api/v1/subscriptions | 12 | subscriptions.* | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew, DowngradeImpact |
| TenantFeaturesController | /api/v1/tenants/{id}/features | 4 | features.* | SetOverride, RemoveOverride, GetOverrides, GetResolved |

## С правами доступа и без них

В следующей таблице показана разница в возможностях при включенном модуле прав доступа по сравнению с работой без него:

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

## NoOp Фолбэк

Когда модуль прав доступа не загружен (например, в микросервисе, который не включает Entitlements), SCRIPE регистрирует NoOpFeatureCache. Это позволяет командам IRequireFeature проходить без ошибок — все функции по умолчанию считаются включенными.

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
> NoOp фолбэк гарантирует, что модули могут использовать IRequireFeature без жесткой зависимости от модуля прав доступа. В рабочем режиме монолита всегда доступен настоящий FeatureCache.

## С чего начать

Выполните эти 5 шагов, чтобы настроить систему прав доступа для вашей платформы. Каждый шаг основывается на предыдущем:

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

- [Редакции](../../technical-docs/09-modules/entitlements)
- [Подписки](../../technical-docs/09-modules/entitlements)
- [Функции (Features)](../../technical-docs/09-modules/entitlements)
- [Переопределения функций (Overrides)](../../technical-docs/09-modules/entitlements)
- [Пайплайн CQRS](../../technical-docs/02-architecture)

