# AperÃ§u des Droits (Entitlements)

ContrÃ´le d'accÃ¨s aux fonctionnalitÃ©s basÃ© sur les Ã©ditions avec FonctionnalitÃ©s, Ã‰ditions, Abonnements et Surcharges par locataire.

Le module des Droits (Entitlements) est le moteur de gestion des plans et des fonctionnalitÃ©s de SCRIPE. Il dÃ©finit les capacitÃ©s que chaque locataire (tenant) obtient, comment les plans (Ã©ditions) regroupent ces capacitÃ©s, et comment les abonnements lient les locataires aux plans.

## Que sont les Droits ?

Les Droits sont le module responsable de contrÃ´ler Ã  quelles fonctionnalitÃ©s un locataire peut accÃ©der en fonction de son Ã©dition (plan) souscrite. Il fournit une chaÃ®ne de rÃ©solution Ã  trois niveaux : Valeurs par dÃ©faut de la fonctionnalitÃ© â†’ Valeurs de l'Ã©dition â†’ Surcharges par locataire, garantissant une flexibilitÃ© maximale pour les opÃ©rateurs de la plateforme et les locataires revendeurs.

| Concept | Analogy | Example |
| --- | --- | --- |
| Feature | A switch or dial on your platform | Chat.Enabled, MaxAdmins, Theme |
| Edition | A product SKU / pricing plan | Basic ($29/mo), Pro ($99/mo), Enterprise (custom) |
| Subscription | A customer's contract | Acme Corp → Pro plan, monthly, active since Jan 2026 |
| Override | A one-off exception | Give Acme Corp 500 admins instead of the Pro default of 50 |

## Architecture

Le systÃ¨me de Droits est composÃ© de quatre domaines interconnectÃ©s qui travaillent ensemble pour fournir une solution complÃ¨te de contrÃ´le des fonctionnalitÃ©s.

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

## Quatre Domaines

Chaque domaine gÃ¨re un aspect spÃ©cifique du cycle de vie des droits :

| Domain | Entity | Responsibility | Key Operations |
| --- | --- | --- | --- |
| Features | Feature | Define controllable capabilities (boolean toggle, numeric quota, string config) | CRUD, Seed system features, ValueType validation |
| Editions | Edition, EditionVersion, EditionFeature | Named plans that bundle feature values with versioning | CRUD, Version management, Rollout strategies, Direct-apply |
| Subscriptions | TenantSubscription | Bind tenants to editions with full lifecycle | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew |
| Overrides | TenantFeatureOverride | Per-tenant custom values bypassing edition defaults | Set, Remove, List, Resolve all features |

## ChaÃ®ne de RÃ©solution des Valeurs de FonctionnalitÃ©

Lorsque le systÃ¨me a besoin de dÃ©terminer la valeur d'une fonctionnalitÃ© pour un locataire, il suit une chaÃ®ne de prioritÃ© stricte. La source de prioritÃ© la plus Ã©levÃ©e qui fournit une valeur l'emporte.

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
> La chaÃ®ne de rÃ©solution est Ã©valuÃ©e de maniÃ¨re paresseuse (lazy) â€” les valeurs sont mises en cache aprÃ¨s la premiÃ¨re rÃ©solution et invalidÃ©es lorsque les abonnements, les Ã©ditions ou les surcharges changent.

## IntÃ©gration au Pipeline

SCRIPE intÃ¨gre les droits directement dans le pipeline CQRS de SCRIPE mediator via FeatureCheckBehavior. Les commandes et requÃªtes (queries) qui implÃ©mentent IRequireFeature sont automatiquement contrÃ´lÃ©es â€” si la valeur rÃ©solue de la fonctionnalitÃ© pour le locataire est dÃ©sactivÃ©e, la requÃªte est rejetÃ©e avant d'atteindre le gestionnaire (handler).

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
> Pour conditionner une commande Ã  une fonctionnalitÃ©, implÃ©mentez simplement IRequireFeature et dÃ©finissez RequiredFeatureName sur la clÃ© systÃ¨me stable de la fonctionnalitÃ© (ex. 'Chat.Enabled'). Aucun code supplÃ©mentaire n'est nÃ©cessaire.

## Contrôle des quotas et réservations de créneaux

Les fonctionnalités numériques représentent des quotas appliqués lors de la création des ressources du locataire. SCRIPE utilise un modèle de réservation atomique sécurisé pour gérer ces limites.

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
> La méthode TryReserveSlotAsync de QuotaCounterRepository incrémente le compteur réservé. Le gestionnaire confirme cette réservation en cas de succès ou la libère en cas d'échec.

## Carte des Commandes et RequÃªtes CQRS

Le module des Droits enregistre 31 gestionnaires (handlers) SCRIPE mediator couvrant les quatre domaines. Chaque commande possÃ¨de un validateur FluentValidation correspondant pour la validation des entrÃ©es.

| Domain | Commands | Queries |
| --- | --- | --- |
| Features | CreateFeature, UpdateFeature, DeleteFeature | GetFeatures (paginated), GetFeatureById |
| Editions | CreateEdition, UpdateEdition, DeleteEdition, SetEditionFeatures, DirectApplyFeatures, CreateEditionVersion, PublishEditionVersion, RollbackEditionVersion | GetEditions, GetEditionById, GetEditionFeatures, GetEditionVersions |
| Subscriptions | AssignSubscription, UpgradeSubscription, DowngradeSubscription, SuspendSubscription, ResumeSubscription, CancelSubscription, RenewSubscription | GetSubscriptions, GetSubscriptionById, GetDowngradeImpact, GetTenantActiveSubscription |
| Overrides | SetFeatureOverride, RemoveFeatureOverride | GetTenantOverrides, GetResolvedFeatures |

## Enregistrement de l'Injection de DÃ©pendances

Tous les services de Droits sont enregistrÃ©s via la mÃ©thode d'extension AddEntitlementsModule dans DependencyInjection.cs. Le module suit le modÃ¨le d'enregistrement standard de SCRIPE.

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

## Structure du Backend

Le backend des Droits suit l'architecture standard des modules Clean Architecture de SCRIPE avec les couches Domain, Application et Infrastructure.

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

## Structure du Frontend

Le frontend reflÃ¨te le backend avec quatre sous-modules (Ã©ditions, fonctionnalitÃ©s, abonnements, surcharges), chacun suivant le modÃ¨le SOLID View/ViewModel.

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

## ContrÃ´leurs API

Le module des Droits expose 31 points de terminaison (endpoints) API rÃ©partis sur 4 contrÃ´leurs, tous authentifiÃ©s par JWT et protÃ©gÃ©s par une autorisation basÃ©e sur les permissions.

| Controller | Route Prefix | Endpoints | Permission Prefix | Key Operations |
| --- | --- | --- | --- | --- |
| EditionsController | /api/v1/editions | 11 | editions.* | CRUD, SetFeatures, DirectApply, Versions, Publish, Rollback |
| FeaturesController | /api/v1/features | 5 | features.* | CRUD (system features are read-only) |
| SubscriptionsController | /api/v1/subscriptions | 12 | subscriptions.* | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew, DowngradeImpact |
| TenantFeaturesController | /api/v1/tenants/{id}/features | 4 | features.* | SetOverride, RemoveOverride, GetOverrides, GetResolved |

## Avec vs Sans Droits

Le tableau suivant montre la diffÃ©rence de capacitÃ©s lorsque le module des Droits est activÃ© par rapport Ã  une exÃ©cution sans celui-ci :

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

## Solution de repli NoOp (Fallback)

Lorsque le module des Droits n'est pas chargÃ© (ex. dans un microservice qui n'inclut pas les Droits), SCRIPE enregistre un NoOpFeatureCache. Cela permet aux commandes IRequireFeature de passer sans erreur â€” toutes les fonctionnalitÃ©s sont traitÃ©es comme activÃ©es par dÃ©faut.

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
> La solution de repli NoOp garantit que les modules peuvent utiliser IRequireFeature sans dÃ©pendance stricte au module des Droits. En mode monolithe de production, le vÃ©ritable FeatureCache est toujours disponible.

## Premiers Pas

Suivez ces 5 Ã©tapes pour configurer le systÃ¨me de Droits pour votre plateforme. Chaque Ã©tape s'appuie sur la prÃ©cÃ©dente :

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

- [Ã‰ditions](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [FonctionnalitÃ©s (Features)](../../technical-docs/09-modules/entitlements)
- [Surcharges de FonctionnalitÃ©s (Overrides)](../../technical-docs/09-modules/entitlements)
- [Pipeline CQRS](../../technical-docs/02-architecture)

