# Resumen de Derechos

Control de acceso a funciones basado en ediciones mediante Funciones, Ediciones, Suscripciones y Sobreescrituras por inquilino.

El mÃ³dulo de Derechos (Entitlements) es el motor de gestiÃ³n de planes y funciones de SCRIPE. Define quÃ© capacidades obtiene cada inquilino (tenant), cÃ³mo los planes (ediciones) agrupan esas capacidades y cÃ³mo las suscripciones vinculan a los inquilinos con los planes.

## Â¿QuÃ© son los Derechos?

Derechos es el mÃ³dulo responsable de controlar a quÃ© funciones puede acceder un inquilino en funciÃ³n de su ediciÃ³n (plan) suscrita. Proporciona una cadena de resoluciÃ³n de tres niveles: Valores predeterminados de la funciÃ³n â†’ Valores de la ediciÃ³n â†’ Sobreescrituras por inquilino, lo que garantiza la mÃ¡xima flexibilidad tanto para los operadores de la plataforma como para los inquilinos revendedores.

| Concept | Analogy | Example |
| --- | --- | --- |
| Feature | A switch or dial on your platform | Chat.Enabled, MaxAdmins, Theme |
| Edition | A product SKU / pricing plan | Basic ($29/mo), Pro ($99/mo), Enterprise (custom) |
| Subscription | A customer's contract | Acme Corp → Pro plan, monthly, active since Jan 2026 |
| Override | A one-off exception | Give Acme Corp 500 admins instead of the Pro default of 50 |

## Arquitectura

El sistema de Derechos estÃ¡ compuesto por cuatro dominios interconectados que trabajan juntos para proporcionar una soluciÃ³n completa de control de funciones.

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

## Cuatro Dominios

Cada dominio maneja un aspecto especÃ­fico del ciclo de vida de los derechos:

| Domain | Entity | Responsibility | Key Operations |
| --- | --- | --- | --- |
| Features | Feature | Define controllable capabilities (boolean toggle, numeric quota, string config) | CRUD, Seed system features, ValueType validation |
| Editions | Edition, EditionVersion, EditionFeature | Named plans that bundle feature values with versioning | CRUD, Version management, Rollout strategies, Direct-apply |
| Subscriptions | TenantSubscription | Bind tenants to editions with full lifecycle | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew |
| Overrides | TenantFeatureOverride | Per-tenant custom values bypassing edition defaults | Set, Remove, List, Resolve all features |

## Cadena de ResoluciÃ³n de Valores de Funciones

Cuando el sistema necesita determinar un valor de funciÃ³n para un inquilino, sigue una estricta cadena de prioridad. Gana la fuente de mayor prioridad que proporciona un valor.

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
> La cadena de resoluciÃ³n se evalÃºa de forma diferida (lazy): los valores se almacenan en cachÃ© despuÃ©s de la primera resoluciÃ³n y se invalidan cuando cambian las suscripciones, las ediciones o las sobreescrituras.

## IntegraciÃ³n de la Pipeline

SCRIPE integra los derechos directamente en la pipeline CQRS de SCRIPE mediator a travÃ©s de FeatureCheckBehavior. Los comandos y consultas que implementan IRequireFeature se controlan automÃ¡ticamente: si el valor de la funciÃ³n resuelta del inquilino estÃ¡ desactivado, la solicitud se rechaza antes de llegar al manejador.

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
> Para restringir un comando detrÃ¡s de una funciÃ³n, simplemente implemente IRequireFeature y establezca RequiredFeatureName en la clave de sistema estable de la funciÃ³n (ej. 'Chat.Enabled'). No se necesita cÃ³digo adicional.

## Control de cuotas y reservas de espacios

Las funciones numéricas representan cuotas que se aplican al crear recursos del inquilino. SCRIPE utiliza un patrón de reserva atómico y seguro para gestionar estos límites.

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
> TryReserveSlotAsync incrementa el contador reservado. El controlador confirma esta reserva en caso de éxito o la libera en caso de fallo.

## Mapa de Comandos y Consultas CQRS

El mÃ³dulo de Derechos registra 31 manejadores SCRIPE mediator que abarcan los cuatro dominios. Cada comando tiene un validador FluentValidation correspondiente para la validaciÃ³n de entrada.

| Domain | Commands | Queries |
| --- | --- | --- |
| Features | CreateFeature, UpdateFeature, DeleteFeature | GetFeatures (paginated), GetFeatureById |
| Editions | CreateEdition, UpdateEdition, DeleteEdition, SetEditionFeatures, DirectApplyFeatures, CreateEditionVersion, PublishEditionVersion, RollbackEditionVersion | GetEditions, GetEditionById, GetEditionFeatures, GetEditionVersions |
| Subscriptions | AssignSubscription, UpgradeSubscription, DowngradeSubscription, SuspendSubscription, ResumeSubscription, CancelSubscription, RenewSubscription | GetSubscriptions, GetSubscriptionById, GetDowngradeImpact, GetTenantActiveSubscription |
| Overrides | SetFeatureOverride, RemoveFeatureOverride | GetTenantOverrides, GetResolvedFeatures |

## Registro de InyecciÃ³n de Dependencias

Todos los servicios de Derechos se registran a travÃ©s del mÃ©todo de extensiÃ³n AddEntitlementsModule en DependencyInjection.cs. El mÃ³dulo sigue el patrÃ³n de registro estÃ¡ndar de SCRIPE.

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

## Estructura del Backend

El backend de Derechos sigue el diseÃ±o estÃ¡ndar de mÃ³dulos de Arquitectura Limpia de SCRIPE con capas de Dominio, AplicaciÃ³n e Infraestructura.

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

## Estructura del Frontend

El frontend refleja el backend con cuatro submÃ³dulos (ediciones, funciones, suscripciones, sobreescrituras), cada uno siguiendo el patrÃ³n SOLID View/ViewModel.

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

## Controladores API

El mÃ³dulo de Derechos expone 31 puntos de conexiÃ³n (endpoints) API a travÃ©s de 4 controladores, todos autenticados con JWT y protegidos por autorizaciÃ³n basada en permisos.

| Controller | Route Prefix | Endpoints | Permission Prefix | Key Operations |
| --- | --- | --- | --- | --- |
| EditionsController | /api/v1/editions | 11 | editions.* | CRUD, SetFeatures, DirectApply, Versions, Publish, Rollback |
| FeaturesController | /api/v1/features | 5 | features.* | CRUD (system features are read-only) |
| SubscriptionsController | /api/v1/subscriptions | 12 | subscriptions.* | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew, DowngradeImpact |
| TenantFeaturesController | /api/v1/tenants/{id}/features | 4 | features.* | SetOverride, RemoveOverride, GetOverrides, GetResolved |

## Con vs Sin Derechos

La siguiente tabla muestra la diferencia de capacidades cuando el mÃ³dulo de Derechos estÃ¡ habilitado frente a cuando se ejecuta sin Ã©l:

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

## Fallback NoOp

Cuando el mÃ³dulo de Derechos no estÃ¡ cargado (por ejemplo, en un microservicio que no incluye Derechos), SCRIPE registra un NoOpFeatureCache. Esto permite que los comandos IRequireFeature pasen sin errores: todas las funciones se tratan como habilitadas de forma predeterminada.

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
> El fallback NoOp garantiza que los mÃ³dulos puedan usar IRequireFeature sin una fuerte dependencia del mÃ³dulo de Derechos. En el modo monolito de producciÃ³n, el FeatureCache real siempre estÃ¡ disponible.

## Primeros Pasos

Siga estos 5 pasos para configurar el sistema de Derechos para su plataforma. Cada paso se basa en el anterior:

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

- [Ediciones](../../technical-docs/09-modules/entitlements)
- [Suscripciones](../../technical-docs/09-modules/entitlements)
- [Funciones (Features)](../../technical-docs/09-modules/entitlements)
- [Sobreescritura de Funciones (Overrides)](../../technical-docs/09-modules/entitlements)
- [Pipeline CQRS](../../technical-docs/02-architecture)

