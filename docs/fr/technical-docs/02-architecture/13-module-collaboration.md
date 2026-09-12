# Collaboration Inter-Modules en Profondeur

Analyse détaillée de la communication inter-modules dans le monolithe SCRIPE.

Les modules Identity et Entitlements ne peuvent pas s'importer mutuellement (dépendance circulaire). Ils collaborent via la couche Core — abstractions partagées, événements de domaine et pipeline Mediator.

## Le Pont de la Couche Core

Toute collaboration inter-modules passe par Core.Application.Abstractions. Chaque module implémente les interfaces définies dans Core et consomme celles des autres modules via l'injection de dépendances.

**Core Layer Bridge — Cross-Module Dependency Inversion**

```mermaid
graph LR
    identity-infra(["Identity.Infrastructure"])
    %% identity-infra: Implements IPermissionReader, IAdminPermissionCache, ITenantPermissionManager
    core-abstractions(["[Core.Application.Abstractions]"])
    %% core-abstractions: 32 cross-module interface contracts — the Bridge
    entitlements-infra(["Entitlements.Infrastructure"])
    %% entitlements-infra: Implements IFeatureChecker, ISubscriptionStatusProvider
    pipeline{{"AstraFlow Pipeline Behaviors"}}
    %% pipeline: Consumes interfaces — never the concrete classes
    identity-infra -->|"implements"| core-abstractions
    entitlements-infra -->|"implements"| core-abstractions
    core-abstractions -->|"injected into"| pipeline
```

## Catalogue Complet des Interfaces

Ces interfaces sont le contrat complet entre modules. Toutes sont définies dans Core.Application.Abstractions, implémentées par les modules Infrastructure, et enregistrées par défaut avec des NoOp dans Core.Infrastructure.

| Interface | Defined In | Implemented By | Purpose |
| --- | --- | --- | --- |
| IFeatureChecker | Core.Application | Entitlements.Infrastructure | Edition-based feature/quota gating for tenant commands |
| IPermissionReader | Core.Application | Identity.Infrastructure | Entitlements reads permission IDs by module name |
| ITenantPermissionManager | Core.Application | Identity.Infrastructure | Entitlements syncs permission pool after subscription change |
| ISubscriptionStatusProvider | Core.Application | Entitlements.Infrastructure | Identity enriches login response with subscription status |
| IAdminPermissionCache | Core.Application | Identity.Infrastructure | Server-side Redis cache for admin permissions/roles/fields |
| IOverflowResourceDeactivator | Core.Application | Identity.Infrastructure | Entitlements deactivates excess admins/users on quota reduce |
| ITenantProvisioner | Core.Application | Identity.Infrastructure | Entitlements triggers tenant provisioning on signup |
| IPublicEditionProvider | Core.Application | Entitlements.Infrastructure | Signup flow reads available editions without module dependency |
| IUserFeatureChecker | Core.Application | Entitlements.Infrastructure | User-level feature gating (separate from tenant-level) |
| IQuotaCounterService | Core.Application | Identity.Infrastructure | Real-time quota counting for admins/users per tenant |

## Le Modèle de Sécurité NoOp

Chaque interface inter-modules a une implémentation NoOp dans Core.Infrastructure. Quand un module est absent, le NoOp garantit que le système continue de fonctionner en mode dégradé gracieux plutôt qu'en erreur.

> [!WARNING]
> Les NoOp sont des filets de sécurité, pas des valeurs par défaut permanentes. En production avec tous les modules chargés, aucun NoOp ne doit être actif. Les diagnostics au démarrage détectent les NoOp actifs et journalisent une alerte critique.

<!-- Core.Infrastructure/Features/NoOpFeatureChecker.cs -->
```csharp
/// <summary>
/// No-op feature checker — all features enabled, all limits unlimited.
/// Used when the Entitlements module is not deployed.
/// Entitlements module will register its own implementation to override this.
/// </summary>
public class NoOpFeatureChecker : IFeatureChecker
{
    public Task<bool> IsEnabledAsync(Guid tenantId, string featureName, CancellationToken ct = default)
        => Task.FromResult(true);  // All features enabled when no Entitlements

    public Task<int> GetLimitAsync(Guid tenantId, string featureName, CancellationToken ct = default)
        => Task.FromResult(-1);  // -1 = unlimited

    public Task<int> GetTenantTierLevelAsync(Guid tenantId, CancellationToken ct = default)
        => Task.FromResult(0);  // 0 = free tier
}
```

| Interface | NoOp Class | NoOp Behavior |
| --- | --- | --- |
| IFeatureChecker | NoOpFeatureChecker | All features enabled, all limits -1 (unlimited) |
| ISubscriptionStatusProvider | NoOpSubscriptionStatusProvider | Returns null (no subscription) for all tenants |
| IPublicEditionProvider | NoOpPublicEditionProvider | Returns empty edition list (signup won't work) |
| ITenantPermissionManager | NoOpTenantPermissionManager | Silently does nothing on permission sync |
| IPermissionReader | NoOpPermissionReader | Returns empty permission lists |

### Enregistrement NoOp — TryAddScoped vs AddScoped

Le mécanisme de remplacement NoOp repose sur une règle critique : Core.Infrastructure enregistre les NoOp avec TryAddScoped. Les vrais modules s'enregistrent avec AddScoped. Comme TryAddScoped n'enregistre que si aucun service n'existe déjà, appeler AddScoped ensuite le remplace inconditionnellement.

<!-- Core.Infrastructure/DependencyInjection.cs — NoOp Registrations -->
```csharp
// Core.Infrastructure registers ALL NoOp fallbacks using TryAddScoped.
// Real modules override these with AddScoped (not Try) in their own DI.
services.TryAddScoped<IFeatureChecker, NoOpFeatureChecker>();
services.TryAddScoped<ISubscriptionStatusProvider, NoOpSubscriptionStatusProvider>();
services.TryAddScoped<IPublicEditionProvider, NoOpPublicEditionProvider>();
services.TryAddScoped<ITenantPermissionManager, NoOpTenantPermissionManager>();
services.TryAddScoped<IPermissionReader, NoOpPermissionReader>();
services.TryAddScoped<IOverflowResourceDeactivator, NoOpOverflowResourceDeactivator>();
services.TryAddScoped<IQuotaCounterService, NoOpQuotaCounterService>();
services.TryAddScoped<IUserFeatureChecker, NoOpUserFeatureChecker>();

// ⚠️ Real module DI overrides with AddScoped (no Try prefix):
// Entitlements.Infrastructure/DependencyInjection.cs:
services.AddScoped<IFeatureChecker, FeatureChecker>();
services.AddScoped<ISubscriptionStatusProvider, SubscriptionStatusProvider>();
```

### Diagnostics au Démarrage — Détection des NoOp

PostBuildInitialization.cs s'exécute après la construction du conteneur DI. Il vérifie le type résolu pour les interfaces critiques. Si le type résolu est encore un NoOp, il journalise un message LogCritical.

<!-- Host/API/PostBuildInitialization.cs — NoOp Detection -->
```csharp
// PostBuildInitialization.cs checks for NoOp implementations at startup:
var featureChecker = app.Services.GetService<IFeatureChecker>();
if (featureChecker is NoOpFeatureChecker)
{
    startupLogger.LogCritical(
        "ENTITLEMENTS SAFETY: IFeatureChecker is NoOp. " +
        "All features will be enabled and all quotas unlimited. " +
        "Load the Entitlements module to enforce edition-based gating."
    );
}

var permManager = app.Services.GetService<ITenantPermissionManager>();
if (permManager is NoOpTenantPermissionManager)
{
    startupLogger.LogCritical(
        "IDENTITY SAFETY: ITenantPermissionManager is NoOp. " +
        "Subscription changes will NOT sync permissions. " +
        "Load the Identity module in the same process as Entitlements."
    );
}
```

## FeatureCheckBehavior — Analyse Approfondie

FeatureCheckBehavior est un comportement de pipeline AstraFlow qui intercepte toutes les commandes implémentant IRequireFeature. Il vérifie si la fonctionnalité requise est activée pour le tenant avant d'atteindre le gestionnaire.

**FeatureCheckBehavior — Request Gate Flow**

```mermaid
graph TD
    request["AstraFlow Request"]
    %% request: Any command in the pipeline
    implements-check{{"Implements IRequireFeature?"}}
    %% implements-check: Opt-in marker interface
    superadmin-bypass(["System Admin Bypass"])
    %% superadmin-bypass: IsSystemProtectedAdmin skips all checks
    platform-bypass(["Platform SuperAdmin Bypass"])
    %% platform-bypass: TenantId=null + IsSuperAdmin bypasses feature gating
    tenant-check["Tenant Context Required"]
    %% tenant-check: No TenantId → 403 Forbidden
    feature-lookup(["IFeatureChecker.IsEnabledAsync()"])
    %% feature-lookup: Delegates to Entitlements or NoOp
    enabled(["Feature Enabled → Continue"])
    disabled["Feature Disabled → Result.Failure(403)"]
    %% disabled: Short-circuits before handler
    request --> implements-check
    implements-check -->|"yes + system admin"| superadmin-bypass
    implements-check -->|"yes + superadmin"| platform-bypass
    implements-check -->|"yes + regular user"| tenant-check
    tenant-check -->|"tenant present"| feature-lookup
    feature-lookup -->|"true"| enabled
    feature-lookup -->|"false"| disabled
```

<!-- Commands/Example — Opt-in to Feature Gating -->
```csharp
// ✅ This command requires the 'Communication.BulkEmail' feature to be enabled
public record SendBulkEmailCommand(Guid TenantId, List<string> Recipients, string Body)
    : ICommand, IRequireFeature
{
    public string RequiredFeatureName => "Communication.BulkEmail";
}

// Handler runs ONLY if the tenant's edition has BulkEmail enabled
public class SendBulkEmailCommandHandler : IRequestHandler<SendBulkEmailCommand, Result>
{
    public async Task<Result> Handle(SendBulkEmailCommand request, CancellationToken ct)
    {
        // Feature gating already checked by FeatureCheckBehavior
        // If we're here, the tenant IS licensed for BulkEmail
        // ...
    }
}
```

### IRequireFeature — L'Interface Marqueur Opt-In

IRequireFeature est une interface marqueur sans surcharge. Les commandes qui l'implémentent optent pour le contrôle de fonctionnalité par édition via FeatureCheckBehavior. Les commandes qui ne l'implémentent pas passent sans surcharge.

<!-- Core.Application.Abstractions/IRequireFeature.cs -->
```csharp
/// <summary>
/// Opt-in marker interface for commands that require an edition feature to be active.
/// When a command implements this, FeatureCheckBehavior intercepts the pipeline
/// and checks IFeatureChecker before allowing the handler to execute.
/// </summary>
public interface IRequireFeature
{
    /// <summary>
    /// The feature name to check. Must match an edition feature key.
    /// Convention: "{Module}.{FeatureName}" e.g. "Communication.BulkEmail"
    /// </summary>
    string RequiredFeatureName { get; }
}
```

## SubscriptionChangedEvent

SubscriptionChangedEvent est l'événement de domaine le plus critique du système. Il est publié par Entitlements chaque fois que l'abonnement d'un tenant change, et déclenche la synchronisation des permissions dans Identity.

<!-- Core.Domain/Events/SubscriptionChangedEvent.cs -->
```csharp
/// <summary>
/// Domain event published when a tenant's subscription plan is created, changed, or revoked.
/// Carries subscription status so handlers can decide whether to grant or revoke permissions.
/// </summary>
public sealed record SubscriptionChangedEvent(
    Guid TenantId,
    Guid? EditionId,
    string? EditionName,
    DateTime? EndDate,
    Dictionary<string, string> EffectiveFeatures,
    string SubscriptionStatus = "Active",
    Guid AssignedByAdminId = default,
    List<BundleExpansionDto>? BundleExpansions = null
) : DomainEvent
{
    // True when event represents revocation — handler removes permissions
    public bool IsRevocation => SubscriptionStatus is "Canceled" or "Expired" or "PendingPayment" or "Suspended";
};
```

### Toutes les Commandes qui Publient SubscriptionChangedEvent

SubscriptionChangedEvent est publié par toute commande ou service Entitlements qui modifie l'état d'abonnement d'un tenant.

| Trigger | Entitlements Command / Service | Notes |
| --- | --- | --- |
| Edition Assigned | AssignEditionCommandHandler | Grants permissions for enabled modules |
| Edition Changed | ChangeEditionCommandHandler | Diffs old vs new — adds/removes permissions |
| Subscription Canceled | CancelSubscriptionCommandHandler | IsRevocation = true — permissions removed |
| Subscription Revoked | RevokeSubscriptionCommandHandler | Hard removal of all subscription permissions |
| Subscription Suspended | SuspendSubscriptionCommandHandler | IsRevocation = true |
| Subscription Resumed | ResumeSubscriptionCommandHandler | Re-grants permissions from current edition |
| Stripe Webhook (invoice.paid) | StripeWebhookHelper | Payment confirmed → activate subscription |
| Grace Period Expired | FallbackDowngradeService | Downgrades to Fallback edition |
| Edition Rollout Job | EditionRolloutJob | Scheduled batch rollout to all subscribed tenants |
| Manual Resync | ResyncTenantPermissionsCommandHandler | Admin triggers permission rebuild |
| Signup Checkout Recovery | DirectSignupCheckoutRecoveryService | Stripe webhook recovery |
| Reconciliation Sweep | SignupReconciliationSweepJob | Daily sweep for abandoned signups |

## Cycle de Vie de la Synchronisation des Permissions

Lorsqu'un SubscriptionChangedEvent est traité par Identity, une synchronisation complète des permissions est effectuée pour le tenant concerné.

### Step 1: Étape 1 : Résolution de la Carte des Fonctionnalités

Le gestionnaire Entitlements résout la carte complète des fonctionnalités effectives : fonctionnalités d'édition fusionnées avec les remplacements de tenant et les expansions de bundle.

```csharp
// AssignEditionCommandHandler resolves the full effective feature map:
// Edition features → merged with TenantFeatureOverrides → BundleExpansions
var effectiveFeatures = await _editionFeatureResolver
    .ResolveEffectiveFeaturesAsync(edition, tenantOverrides, bundles, ct);

// Identifies which modules are enabled by checking boolean features:
// e.g., "Communication.Enabled" == "true" → include Communication module
var enabledModules = effectiveFeatures
    .Where(kvp => kvp.Key.EndsWith(".Enabled") && kvp.Value == "true")
    .Select(kvp => kvp.Key.Replace(".Enabled", ""))
    .ToList();
```

### Step 2: Étape 2 : Publication de l'Événement de Domaine

SubscriptionChangedEvent est publié comme événement de domaine, capturé par OutboxInterceptor, persisté dans la table OutboxMessages, puis distribué après SaveChangesAsync.

```csharp
// SubscriptionChangedEvent is raised as a domain event, captured by OutboxInterceptor,
// persisted in OutboxMessages table, then dispatched after SaveChangesAsync:
entity.AddDomainEvent(new SubscriptionChangedEvent(
    TenantId: command.TenantId,
    EditionId: edition.Id,
    EditionName: edition.Name,
    EffectiveFeatures: effectiveFeatures,
    SubscriptionStatus: "Active",
    AssignedByAdminId: _currentUser.AdminId!.Value,
    BundleExpansions: bundleExpansions
));
await _unitOfWork.SaveChangesAsync(ct);
// OutboxProcessor dispatches the event after commit
```

### Step 3: Étape 3 : Gestionnaire d'Événement Identity

SubscriptionChangedEventHandler d'Identity reçoit l'événement et délègue à ITenantPermissionManager pour synchroniser les permissions.

```csharp
// Identity.Application handles the SubscriptionChangedEvent:
public class SubscriptionChangedEventHandler
    : INotificationHandler<DomainEventNotification<SubscriptionChangedEvent>>
{
    public async Task Handle(...)
    {
        if (notification.DomainEvent.IsRevocation)
        {
            // Remove all edition-based permissions from tenant pool
            await _tenantPermissionManager.SyncPermissionsForModulesAsync(
                tenantId: e.TenantId,
                enabledModules: [],  // Empty = revoke all module permissions
                effectiveFeatures: [],
                assignedByAdminId: e.AssignedByAdminId
            );
        }
        else
        {
            // Grant permissions for enabled modules + bundle expansions
            await _tenantPermissionManager.SyncPermissionsForModulesAsync(
                tenantId: e.TenantId,
                enabledModules: enabledModules,
                effectiveFeatures: e.EffectiveFeatures,
                assignedByAdminId: e.AssignedByAdminId
            );

            // Process bundle expansions (grant/deny permission codes)
            foreach (var bundle in e.BundleExpansions ?? [])
            {
                await _tenantPermissionManager.SyncBundlePermissionsAsync(
                    tenantId: e.TenantId,
                    grantCodes: bundle.GrantPermissionCodes.ToHashSet(),
                    denyCodes: bundle.DenyPermissionCodes.ToHashSet(),
                    assignedByAdminId: e.AssignedByAdminId
                );
            }
        }
    }
}
```

### Step 4: Étape 4 : Diff et Application des Permissions

TenantPermissionManager lit les IDs de permission par module, diff avec les permissions actuelles du tenant, et ajoute/supprime selon les besoins.

```csharp
// Identity.Infrastructure.TenantPermissionManager:
// 1. IPermissionReader.GetPermissionIdsByModulesAsync() — reads from Identity DB
// 2. Filters by RequiredFeature (only grant if feature is enabled in effectiveFeatures)
// 3. Gets current TenantPermission records from DB
// 4. Diffs: adds missing, removes excess
// 5. Result: (Added, Removed) count returned
public async Task<(int Added, int Removed)> SyncPermissionsForModulesAsync(
    Guid tenantId,
    IEnumerable<string> enabledModules,
    IReadOnlyDictionary<string, string> effectiveFeatures,
    Guid assignedByAdminId,
    CancellationToken ct = default)
{
    var permissionIds = await _permissionReader
        .GetPermissionIdsByModulesAsync(enabledModules, ct);

    // Filter out permissions whose RequiredFeature is not in effectiveFeatures
    var grantableIds = permissionIds
        .Where(id => IsFeatureEnabled(id, effectiveFeatures))
        .ToHashSet();

    var currentIds = await _tenantPermRepo.GetPermissionIdsAsync(tenantId, ct);
    var toAdd = grantableIds.Except(currentIds).ToList();
    var toRemove = currentIds.Except(grantableIds).ToList();

    await _tenantPermRepo.AddRangeAsync(toAdd.Select(id => new TenantPermission(tenantId, id)));
    await _tenantPermRepo.RemoveRangeAsync(tenantId, toRemove);
    await _unitOfWork.SaveChangesAsync(ct);

    return (toAdd.Count, toRemove.Count);
}
```

### Step 5: Étape 5 : Invalidation du Cache

Après la synchronisation, tous les caches de permissions d'admin pour ce tenant sont invalidés. La prochaine requête recharge les permissions depuis la base de données.

```csharp
// After sync, all admin caches for this tenant are invalidated:
_adminPermissionCache.InvalidateAll();  // Nuclear option after bulk sync
// Next request for any admin will reload permissions from DB into cache
// Frontend receives updated permissions on next token refresh
```

## Enrichissement de la Réponse de Connexion

LoginCommandHandler d'Identity enrichit la réponse JWT avec le statut d'abonnement sans importer Entitlements directement.

<!-- Identity.Application — Login handler subscription enrichment -->
```csharp
// Identity's LoginCommandHandler enriches the JWT response without importing Entitlements:
// ISubscriptionStatusProvider is injected — implemented by Entitlements.Infrastructure
public class LoginCommandHandler : IRequestHandler<LoginCommand, Result<LoginResponse>>
{
    private readonly ISubscriptionStatusProvider _subscriptionStatus;

    public async Task<Result<LoginResponse>> Handle(LoginCommand request, CancellationToken ct)
    {
        // ... auth logic ...

        // Enrich response with subscription status (cross-module via Core interface)
        var subscriptionInfo = await _subscriptionStatus
            .GetTenantSubscriptionInfoAsync(tenant.Id, ct);

        return Result<LoginResponse>.Success(new LoginResponse(
            AccessToken: jwtToken,
            RefreshToken: refreshToken,
            SubscriptionStatus: subscriptionInfo?.Status,
            EditionName: subscriptionInfo?.EditionName,
            GracePhase: subscriptionInfo?.GracePhase,
            GracePeriodEndsAt: subscriptionInfo?.GracePeriodEndsAt
        ));
    }
}
```

> [!NOTE]
> Si Entitlements n'est pas chargé, ISubscriptionStatusProvider est le NoOp qui retourne null. Le token JWT est toujours émis, mais sans données d'abonnement.

## Impact de la Topologie de Déploiement

Le modèle de collaboration inter-modules fonctionne différemment selon que vous déployez en mode monolithe ou microservice.

| Mode Monolithe | Mode Microservice |
| --- | --- |
| ✅ All 5 modules load in a single process |  Only the specified module loads — others are absent |
| ✅ Domain events dispatched in-process (synchronous, zero latency) |  NoOp implementations active for absent modules |
| ✅ SubscriptionChangedEvent → Identity handler runs in same request scope |  Domain events CANNOT cross process boundaries (silent loss) |
| ✅ Permission sync completes before HTTP response returns |  Self-service signup BLOCKED at startup (G15 guard in PostBuildInitialization.cs) |
| ✅ Self-service signup fully supported (SignupCheckoutCompletedEvent in-process) |  Future: outbox + message bus will bridge the gap |
| ✅ NoOp implementations completely absent — overridden by real modules |  Gateway mode (MODULE_NAME="Gateway"): YARP proxy only, zero modules |

> [!NOTE]
> Ne déployez JAMAIS Identity et Entitlements dans des processus séparés sans d'abord implémenter un bus de messages pour les événements de domaine. Sans cela, SubscriptionChangedEvent sera silencieusement perdu et les permissions des tenants ne se synchroniseront jamais.

### Référence de la Variable MODULE_NAME

La variable d'environnement MODULE_NAME est définie au démarrage du conteneur et détermine quels modules sont chargés dans le processus.

| MODULE_NAME Value | Modules Loaded | Use Case |
| --- | --- | --- |
| ""  (empty) | All 5 modules | Monolith — recommended for most deployments |
| "Gateway" | YARP proxy only | API gateway — routes to individual module services |
| "Identity" | Identity only | Microservice — NoOp for Entitlements features |
| "Entitlements" | Entitlements only | Microservice — NoOp for Identity permission sync |
| "Compliance" | Compliance only | Standalone compliance auditing service |

## Carte des Co-dépendances de Modules

Ce tableau documente chaque dépendance inter-modules dans le système, quelle interface est utilisée et dans quelle direction.

| Module | Needs From | What It Gets | Via Interface |
| --- | --- | --- | --- |
| Identity | Entitlements | Subscription status for login response | ISubscriptionStatusProvider |
| Entitlements | Identity | Permission IDs by module name | IPermissionReader |
| Entitlements | Identity | Permission pool sync after edition change | ITenantPermissionManager |
| Entitlements | Identity | Deactivate excess admins/users on quota reduce | IOverflowResourceDeactivator |
| Entitlements | Identity | Quota counting for enforcement | IQuotaCounterService |
| All Modules | Core | Feature gating (edition-based) | IFeatureChecker |
| Signup Flow | Entitlements | Available public editions | IPublicEditionProvider |
| Compliance | Identity | Current user data for audit trails | ICurrentUser |
| All Modules | Core | Admin permission enforcement | IAdminPermissionCache (via AuthBehavior) |

## La Saga d'Inscription en Libre-Service

L'inscription en libre-service est l'exemple le plus complexe de collaboration inter-modules.

> [!WARNING]
> L'inscription en libre-service n'est prise en charge QUE en mode monolithe. En mode microservice, la garde G15 dans PostBuildInitialization.cs bloque le démarrage si la configuration d'inscription est activée.

### Step 1: Phase 1 : Provisionnement du Tenant (Identity)

RegisterTenantSelfServiceCommand crée le tenant, l'admin, les rôles et publie SignupPhase1CompletedEvent dans une transaction atomique.

```csharp
// RegisterTenantSelfServiceCommand (Identity module):
// - Creates Tenant + Admin in Identity DB
// - Configures default roles + permissions
// - Publishes SignupPhase1CompletedEvent
// All in a single DB transaction (atomic)
```

### Step 2: Phase 2 : Liaison de l'Abonnement (Entitlements)

SignupPhase1CompletedEventHandler crée l'abonnement. Pour les éditions gratuites, activation immédiate. Pour les payantes, création d'une session Stripe.

```csharp
// SignupPhase1CompletedEventHandler (Entitlements module):
// - Creates TenantSubscription for chosen edition
// - If free edition → activates immediately + publishes SubscriptionChangedEvent
// - If paid edition → creates Stripe checkout session
// - Returns checkout URL to frontend for payment redirect
```

### Step 3: Phase 3 : Confirmation du Paiement (Stripe)

Le webhook Stripe traite la confirmation de paiement et active l'abonnement, publiant SubscriptionChangedEvent.

```csharp
// StripeWebhookHelper processes checkout.session.completed:
// - Finds matching SignupSession
// - Activates subscription → publishes SubscriptionChangedEvent
// - Identity handler grants all edition permissions to new tenant
```

### Step 4: Phase 4 : Compensation (si abandon)

Si le checkout Stripe est abandonné, CompensatePhase1Async supprime le tenant et l'admin pour éviter les comptes orphelins.

```csharp
// CompensatePhase1Async (Identity module) called if Stripe checkout fails:
// - Deletes the provisioned tenant
// - Deletes the tenant admin account
// - Prevents orphaned accounts with no active subscription
// SignupReconciliationSweepJob runs daily to clean up stale incomplete signups
```

### Chaîne d'Événements d'Inscription

La saga d'inscription traverse les limites de modules via trois événements de domaine in-process.

**Self-Service Signup — Cross-Module Event Chain**

```mermaid
graph TD
    register-cmd(["RegisterTenantSelfServiceCommand"])
    %% register-cmd: Identity module — creates tenant + admin
    phase1-event(["SignupPhase1CompletedEvent"])
    %% phase1-event: Domain event via Outbox
    entitlements-handler(["SignupPhase1CompletedEventHandler"])
    %% entitlements-handler: Entitlements module — links subscription
    free-path(["Free Edition Path"])
    %% free-path: Activates immediately → SubscriptionChangedEvent
    paid-path{{"Paid Edition Path"}}
    %% paid-path: Creates Stripe checkout → waits for webhook
    stripe-webhook(["Stripe checkout.session.completed"])
    %% stripe-webhook: External webhook from Stripe
    subscription-event(["SubscriptionChangedEvent"])
    %% subscription-event: Published by Entitlements
    identity-sync(["SubscriptionChangedEventHandler"])
    %% identity-sync: Identity module — grants edition permissions
    register-cmd -->|"publishes"| phase1-event
    phase1-event -->|"handled by"| entitlements-handler
    entitlements-handler -->|"free edition"| free-path
    entitlements-handler -->|"paid edition"| paid-path
    paid-path -->|"user pays"| stripe-webhook
    stripe-webhook -->|"activates"| subscription-event
    free-path -->|"immediate"| subscription-event
    subscription-event -->|"grants permissions"| identity-sync
```

## Expansion de Bundle — Octrois de Permissions Fins

L'expansion de bundle permet à une édition d'octroyer ou de refuser des codes de permission spécifiques au-delà de l'activation au niveau module.

<!-- Core.Domain/DTOs/BundleExpansionDto.cs -->
```csharp
/// <summary>
/// Represents a permission bundle expansion attached to a subscription event.
/// Bundles allow fine-grained permission grants/denials beyond module-level enablement.
/// For example: a "PowerUser" bundle might grant extra permissions within an enabled module.
/// </summary>
public record BundleExpansionDto(
    Guid BundleId,
    string BundleName,
    IReadOnlyList<string> GrantPermissionCodes,
    IReadOnlyList<string> DenyPermissionCodes
);
```

> [!NOTE]
> Les expansions de bundle sont traitées APRÈS la synchronisation principale des permissions de module.

## IAdminPermissionCache — Le Cache d'Autorisation

IAdminPermissionCache est le cache Redis côté serveur utilisé par AuthorizationBehavior pour vérifier les permissions sans accès à la base de données à chaque requête.

<!-- Core.Application.Abstractions/IAdminPermissionCache.cs -->
```csharp
/// <summary>
/// Server-side Redis cache for admin permissions, roles, and field projections.
/// Populated lazily on first request per admin. Invalidated on role/permission changes.
/// Used by AuthorizationBehavior to enforce RBAC without hitting the DB on every request.
/// </summary>
public interface IAdminPermissionCache
{
    Task<AdminPermissionCacheEntry?> GetAsync(Guid adminId, CancellationToken ct = default);
    Task SetAsync(Guid adminId, AdminPermissionCacheEntry entry, CancellationToken ct = default);
    Task InvalidateAsync(Guid adminId, CancellationToken ct = default);
    Task InvalidateAll(CancellationToken ct = default);  // Nuclear — used after bulk sync
}

public record AdminPermissionCacheEntry(
    IReadOnlySet<string> PermissionCodes,
    IReadOnlySet<string> RoleCodes,
    IReadOnlyDictionary<string, IReadOnlySet<string>> FieldProjections,
    DateTime CachedAt
);
```

| Cache Operation | Trigger | Scope |
| --- | --- | --- |
| SetAsync(adminId, entry) | First request after cache miss | Single admin |
| InvalidateAsync(adminId) | Admin role/permission changed | Single admin |
| InvalidateAll() | SubscriptionChangedEvent processed | All admins in tenant |
| InvalidateAll() | Edition changed for tenant | All admins in tenant |
| TTL expiry (Redis) | Automatic after 15 minutes | Single admin (lazy rebuild) |

## ICurrentUser — L'Interface Transversale Universelle

ICurrentUser est l'interface utilisée par tous les modules directement. Elle est peuplée par le middleware JWT d'Identity à chaque requête authentifiée.

<!-- Core.Application.Abstractions/ICurrentUser.cs -->
```csharp
/// <summary>
/// Provides information about the currently authenticated user.
/// Available in ALL modules via DI — populated from JWT claims by Identity middleware.
/// This is the single cross-cutting interface that every module uses directly.
/// </summary>
public interface ICurrentUser
{
    Guid? AdminId { get; }
    Guid? UserId { get; }
    Guid? TenantId { get; }
    string? Email { get; }
    bool IsAuthenticated { get; }
    bool IsSuperAdmin { get; }
    bool IsSystemProtectedAdmin { get; }
    IReadOnlySet<string> Permissions { get; }
    IReadOnlySet<string> Roles { get; }
    string? Language { get; }
}
```

> [!NOTE]
> ICurrentUser est différent des autres interfaces inter-modules. Il n'a pas besoin de fallback NoOp — il est toujours implémenté par le middleware JWT de Core.Infrastructure.

## Chaîne de Résolution de Valeur de Fonctionnalité

Quand IFeatureChecker.IsEnabledAsync() est appelé, Entitlements résout la valeur via une chaîne de priorité.

**Feature Value Resolution — Priority Chain**

```mermaid
graph TD
    override(["TenantFeatureOverride"])
    %% override: Highest priority — per-tenant manual override
    edition(["EditionFeature"])
    %% edition: Edition-level default for this feature
    global-default{{"Feature.DefaultValue"}}
    %% global-default: System-wide fallback default
    noop(["NoOp (all enabled / unlimited)"])
    %% noop: When Entitlements module not loaded
    override -->|"fallback if no override"| edition
    edition -->|"fallback if no edition feature"| global-default
    global-default -->|"fallback if module absent"| noop
```

| ValueType | Merge Rule (multi-subscription) | Example |
| --- | --- | --- |
| Boolean | OR — true wins across all active subscriptions | BulkEmail: false + true = true |
| Numeric | MAX — highest value wins, -1 = unlimited | MaxAdmins: 5 + 20 = 20 |
| String | First subscription wins (Base > Trial > AddOn) | SupportTier: "Gold" + "Silver" = "Gold" |

## Liste de Contrôle Développeur

Suivez ces étapes chaque fois que vous ajoutez une nouvelle dépendance inter-modules.

### Step 1: Étape 1 : Définir l'Interface dans Core.Application

Définissez le contrat dans Core.Application.Abstractions. Aucune logique d'implémentation, seulement la définition de l'interface.

```csharp
// Core.Application.Abstractions/IMyNewCrossModuleService.cs
public interface IMyNewCrossModuleService
{
    Task<SomeResult> DoSomethingAsync(Guid tenantId, CancellationToken ct = default);
}
```

### Step 2: Étape 2 : Enregistrer un Fallback NoOp

Créez une implémentation NoOp dans Core.Infrastructure et enregistrez-la avec TryAddScoped.

```csharp
// Core.Infrastructure/Services/NoOpMyNewCrossModuleService.cs
public class NoOpMyNewCrossModuleService : IMyNewCrossModuleService
{
    public Task<SomeResult> DoSomethingAsync(Guid tenantId, CancellationToken ct = default)
        => Task.FromResult(SomeResult.Empty);  // Safe fallback
}
// Register in Core.Infrastructure/DependencyInjection.cs:
services.TryAddScoped<IMyNewCrossModuleService, NoOpMyNewCrossModuleService>();
```

### Step 3: Étape 3 : Implémenter dans le Module Propriétaire

Créez la vraie implémentation dans le module propriétaire et enregistrez avec AddScoped (pas TryAddScoped).

```csharp
// {Module}.Infrastructure/CrossModule/MyNewCrossModuleService.cs
public class MyNewCrossModuleService : IMyNewCrossModuleService
{
    private readonly IMyRepository _repo;
    public MyNewCrossModuleService(IMyRepository repo) => _repo = repo;

    public async Task<SomeResult> DoSomethingAsync(Guid tenantId, CancellationToken ct = default)
    {
        // Real implementation using module's own DB access
        return await _repo.GetSomethingAsync(tenantId, ct);
    }
}
// Override NoOp in the module's DependencyInjection.cs:
services.AddScoped<IMyNewCrossModuleService, MyNewCrossModuleService>();
// Note: AddScoped (not TryAddScoped) to OVERRIDE the NoOp
```

### Step 4: Étape 4 : Ajouter des Diagnostics au Démarrage

Ajoutez une vérification dans PostBuildInitialization.cs pour détecter si le NoOp est encore actif.

```csharp
// Add a check in PostBuildInitialization.cs:
var myService = app.Services.GetService<IMyNewCrossModuleService>();
if (myService is NoOpMyNewCrossModuleService)
{
    startupLogger.LogCritical(
        "MY SERVICE SAFETY: IMyNewCrossModuleService is NoOp. " +
        "Load the {Module} module or register a custom implementation."
    );
}
```

> [!TIP]
> Utilisez toujours AddScoped (sans Try) dans les modules réels pour garantir que l'implémentation réelle remplace le NoOp de Core.Infrastructure.

## Règles d'Architecture — Récapitulatif

Ces règles contraignantes s'appliquent à toute communication inter-modules dans SCRIPE.

| A Faire | A Ne Jamais Faire |
| --- | --- |
| ✅ Define all cross-module contracts in Core.Application.Abstractions | ❌ Never import one module's Infrastructure from another module |
| ✅ Register NoOp implementations in Core.Infrastructure using TryAddScoped | ❌ Never reference Entitlements.Infrastructure from Identity (or vice versa) |
| ✅ Override NoOps in real modules using AddScoped (not Try) | ❌ Never use static calls or service locator pattern across modules |
| ✅ Add startup diagnostics for every new cross-module interface | ❌ Never dispatch domain events synchronously across module boundaries |
| ✅ Use domain events (via Outbox) for cross-module reactions | ❌ Never put cross-module logic in Core.Domain (domain must stay pure) |
| ✅ Keep Core.Application free of any module-specific references | ❌ Never assume a module is loaded — always handle NoOp gracefully |
| ✅ Test with NoOp implementations in unit tests for isolation | ❌ Never skip startup diagnostics for critical cross-module services |
| ✅ Document every new interface in this catalog | ❌ Never hardcode module-specific types in Core layer |

## Application des Limites de Sécurité

Les règles d'isolation des modules ne sont pas seulement une préférence architecturale — ce sont des limites de sécurité.

| Boundary Rule | Why | Enforced By |
| --- | --- | --- |
| Identity NEVER references Entitlements directly | Prevents circular dependency | Architecture lint rule (scripe arch-check) |
| Entitlements NEVER writes to Identity tables directly | Single source of truth per module's DB | No shared DbContext between modules |
| Tenant entity has NO EditionId field | TenantSubscription owns the mapping | Domain model — entity has no edition reference |
| Feature checks run as pipeline behavior, not in handlers | Consistent enforcement, handlers stay pure | AstraFlow pipeline registration |
| Core.Domain has zero module dependencies | Core must be deployable standalone | Project reference graph enforced by .sln |

> [!NOTE]
> Exécutez scripe arch-check avant chaque PR touchant le code inter-modules. Le flag --json retourne le code 1 si des violations critiques sont trouvées.

---

## See Also

- [Événements de Domaine (Domain Events)](../../technical-docs/02-architecture)
- [Pipeline CQRS](../../technical-docs/02-architecture)
- [Injection de Dépendances (DI)](../../technical-docs/02-architecture)
- [Système de Modules](../../technical-docs/02-architecture)

