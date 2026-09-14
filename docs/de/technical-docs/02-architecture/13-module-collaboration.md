# Tiefenanalyse der Modul-Kollaboration

Wie Identity und Entitlements über Core-Abstraktionen zusammenarbeiten, das NoOp-Sicherheitsmuster, der SubscriptionChangedEvent-Lebenszyklus und die Auswirkungen der Deployment-Topologie.

SCRIPE hat 5 Module (Identity, Entitlements, Compliance, Plugins, Marketplace). Sie sind hermetisch versiegelt — keine Cross-Imports erlaubt. Dennoch müssen sie zusammenarbeiten, um Berechtigungen, Abonnementfunktionen und Abrechnung zu steuern. Die Lösung: Die Core.Application.Abstractions-Schicht fungiert als typisierte, interfacebasierte Brücke. Jede modulübergreifende Interaktion fließt über diese Brücke — niemals durch direkte Modul-zu-Modul-Imports. Diese Seite dokumentiert jedes Interface, jedes Muster und jeden Laufzeitfluss, der dies ermöglicht.

## Die Core-Schicht-Brücke

Core.Application.Abstractions ist das Herzstück der modulübergreifenden Kommunikation. Es definiert mehr als 32 Interface-Verträge. Identity.Infrastructure und Entitlements.Infrastructure implementieren jeweils ihre Seite dieser Verträge. Die AstraFlow-Pipeline-Behaviors und Modul-Handler konsumieren ausschließlich die Interfaces — nie die konkreten Implementierungen. Das bedeutet, das System kompiliert und läuft identisch, unabhängig davon, ob Entitlements bereitgestellt ist oder nicht.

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

## Vollständiger Katalog modulübergreifender Interfaces

Die folgende Tabelle dokumentiert jedes Interface, das Modulgrenzen überschreitet. In Core.Application definiert, sind diese Interfaces der einzige legitime Weg für Module, miteinander zu kommunizieren.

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

## Das NoOp-Sicherheitsmuster

Core.Infrastructure registriert eine NoOp-Implementierung (keine Operation) für jedes modulübergreifende Interface. Diese werden mit TryAddScoped registriert, was bedeutet, dass echte Modul-Implementierungen sie beim Deployment überschreiben. Wenn ein Modul nicht lädt, hält der NoOp das System still am Laufen. Startup-Diagnosen erkennen, wenn kritische Interfaces noch NoOp sind, und geben LogCritical-Warnungen aus.

> [!WARNING]
> SICHERHEITSKRITISCH: Wenn IFeatureChecker in der Produktion als NoOpFeatureChecker verbleibt, erscheinen ALLE Editions-Features aktiviert und ALLE Kontingente sind für jeden Mandanten unbegrenzt. Die Startup-Diagnose gibt einen LogCritical-Log aus, aber dies stoppt den Server NICHT. Vergewissern Sie sich immer, dass das Entitlements-Modul geladen ist, wenn Sie abonnementbasierte Feature-Kontrolle nutzen.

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

### NoOp-Registrierung — TryAddScoped vs AddScoped

Der gesamte NoOp-Überschreibungsmechanismus hängt von einer kritischen Regel ab: Core.Infrastructure registriert NoOps mit TryAddScoped. Echte Modul-Implementierungen registrieren sich mit AddScoped. Da TryAddScoped nur registriert, wenn noch kein Service registriert ist, überschreibt ein nachfolgender AddScoped-Aufruf ihn bedingungslos. Die Reihenfolge ist wichtig: Core.Infrastructure wird immer zuerst geladen (es ist eine transitive Abhängigkeit aller Modul-Infrastructure-Projekte), sodass der NoOp immer zuerst registriert wird und die echte Implementierung des Moduls immer gewinnt.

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

### Startdiagnosen — Erkennung von NoOp-Lecks

PostBuildInitialization.cs wird ausgeführt, nachdem der DI-Container erstellt und alle Module registriert wurden. Er überprüft den aufgelösten Typ für kritische Schnittstellen. Wenn der aufgelöste Typ noch eine NoOp-Implementierung ist, protokolliert er eine LogCritical-Meldung. Dies ist das Sicherheitsnetz in der Produktion — es stoppt den Server nicht, erzeugt aber eine sichtbare Warnung in Logs und Monitoring-Dashboards, auf die Betreiber sofort reagieren können.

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

## FeatureCheckBehavior — Der Kontrollpunkt

FeatureCheckBehavior ist ein AstraFlow-Pipeline-Behavior, das Commands abfängt, die IRequireFeature implementieren. Es löst die Mandanten-ID aus dem aktuellen Benutzerkontext auf, ruft IFeatureChecker.IsEnabledAsync auf und lässt die Anfrage entweder durch oder gibt ein 403 Forbidden-Ergebnis zurück. Da es IFeatureChecker (keine konkrete Klasse) verwendet, arbeitet es transparent, unabhängig davon, ob Entitlements bereitgestellt ist oder nicht. Wenn Entitlements fehlt, gibt NoOpFeatureChecker für jede Prüfung true zurück, wodurch das Behavior zu einem transparenten Pass-through ohne Overhead wird.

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

### IRequireFeature — Die Opt-In-Markierungsschnittstelle

IRequireFeature ist eine Markierungsschnittstelle ohne Overhead. Befehle, die sie implementieren, entscheiden sich für editions-basiertes Feature-Gating über FeatureCheckBehavior. Befehle, die sie nicht implementieren, passieren das Verhalten ohne jeglichen Overhead. Dieses Design bedeutet, dass Feature-Gating explizit und opt-in ist — bestehende Befehle werden nie versehentlich geblockt, und neue Befehle deklarieren ihre Feature-Anforderungen bewusst.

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

## SubscriptionChangedEvent — Das Rückgrat der Berechtigungssynchronisation

SubscriptionChangedEvent ist das kritischste modulübergreifende Domain-Event in SCRIPE. Von Entitlements veröffentlicht, von Identity behandelt. Es trägt die vollständige effektive Feature-Sammlung, den Abonnementstatus und vorab erweiterte Bundle-Daten. Identity verwendet dieses Event, um den gesamten Berechtigungspool des Mandanten neu aufzubauen — Berechtigungen für neu aktivierte Module hinzuzufügen und Berechtigungen für deaktivierte zu entfernen. So wird eine Abrechnungsänderung in Entitlements zu einer Berechtigungsänderung in Identity, ohne direkte Modulkopplung.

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

### Alle Befehle, die SubscriptionChangedEvent veröffentlichen

SubscriptionChangedEvent wird von jedem Entitlements-Befehl oder -Service veröffentlicht, der den Abonnementstatus eines Mandanten ändert. Die folgende Tabelle dokumentiert jeden Auslösepunkt im System. Das Verständnis dieser Liste ist wichtig für das Debuggen von Berechtigungssynchronisierungsproblemen — wenn die Berechtigungen eines Mandanten falsch sind, ist einer dieser Auslöser die Quelle der letzten Synchronisierung.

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

## Berechtigungssynchronisations-Lebenszyklus — Schritt für Schritt

Wenn sich das Abonnement eines Mandanten ändert, wird ein präziser 5-Schritte-Lebenszyklus ausgeführt, um seinen Berechtigungspool neu aufzubauen. Diesen Lebenszyklus zu verstehen ist unerlässlich für das Debugging von Berechtigungsproblemen und das Design neuer abonnementgesteuerter Features.

### Step 1: Schritt 1 — Entitlements löst Editions-Features auf

Der Entitlements-Command-Handler löst die vollständige effektive Feature-Karte für den Mandanten auf. Dies fügt die Basis-Features der Edition mit TenantFeatureOverrides und BundleExpansion-Ergänzungen zusammen. Das Ergebnis ist ein flaches Dictionary von Feature-Name zu Wert. Daraus leitet es ab, welche Modulnamen aktiviert sind.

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

### Step 2: Schritt 2 — Event per Outbox veröffentlicht

Das SubscriptionChangedEvent wird als Domain-Event ausgelöst. Der EF Core OutboxInterceptor erfasst es vor SaveChangesAsync. Das Event wird in derselben Datenbanktransaktion wie die Abonnementänderung persistiert. Nach dem Commit verteilt der OutboxProcessor das Event. Dies garantiert Exactly-once-Zustellung.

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

### Step 3: Schritt 3 — Identity-Handler verarbeitet das Event

Identity.Applications SubscriptionChangedEventHandler empfängt das Event. Wenn IsRevocation true ist, synchronisiert es mit leeren Modulen, um alle Berechtigungen zu entfernen. Andernfalls synchronisiert es für alle aktivierten Module und verarbeitet Bundle-Erweiterungen.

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

### Step 4: Schritt 4 — ITenantPermissionManager synchronisiert den Pool

TenantPermissionManager verwendet IPermissionReader, um Berechtigungs-IDs für aktivierte Module zu ermitteln. Es filtert nach RequiredFeature, vergleicht mit aktuellen Datensätzen, fügt fehlende hinzu und entfernt überschüssige Einträge atomar.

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

### Step 5: Schritt 5 — Administrator-Berechtigungs-Cache invalidiert

Nach der Synchronisation wird IAdminPermissionCache.InvalidateAll() aufgerufen. Die gecachten Berechtigungen jedes Administrators werden gelöscht. Bei der nächsten API-Anfrage lädt AuthorizationBehavior aus der Datenbank neu.

```csharp
// After sync, all admin caches for this tenant are invalidated:
_adminPermissionCache.InvalidateAll();  // Nuclear option after bulk sync
// Next request for any admin will reload permissions from DB into cache
// Frontend receives updated permissions on next token refresh
```

## Login-Antwort-Anreicherung — ISubscriptionStatusProvider

Der Login-Handler von Identity reichert Antworten mit dem Abonnementstatus über ISubscriptionStatusProvider (von Entitlements implementiert) an. So kann das Frontend Warnungen für Kulanzzeiten anzeigen, ohne dass Identity Entitlements importiert.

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
> Wenn Entitlements nicht bereitgestellt ist, gibt der NoOp null für Abonnementinformationen zurück. Das Frontend zeigt keinen Abonnementstatus an — ein sicheres, korrektes Verhalten für Deployments ohne Abrechnung.

## Auswirkungen der Deployment-Topologie

Die Umgebungsvariable MODULE_NAME steuert, welche Module geladen werden, und verändert damit grundlegend die modulübergreifende Kommunikation. Der Monolith-Modus unterstützt alle Kollaborationsmuster. Der Microservice-Modus hat kritische Einschränkungen.

| Monolith-Modus (MODULE_NAME="") | Microservice-Modus (MODULE_NAME="Identity") |
| --- | --- |
| ✅ All 5 modules load in a single process |  Only the specified module loads — others are absent |
| ✅ Domain events dispatched in-process (synchronous, zero latency) |  NoOp implementations active for absent modules |
| ✅ SubscriptionChangedEvent → Identity handler runs in same request scope |  Domain events CANNOT cross process boundaries (silent loss) |
| ✅ Permission sync completes before HTTP response returns |  Self-service signup BLOCKED at startup (G15 guard in PostBuildInitialization.cs) |
| ✅ Self-service signup fully supported (SignupCheckoutCompletedEvent in-process) |  Future: outbox + message bus will bridge the gap |
| ✅ NoOp implementations completely absent — overridden by real modules |  Gateway mode (MODULE_NAME="Gateway"): YARP proxy only, zero modules |

> [!NOTE]
> KRITISCH: Self-Service-Anmeldung ist im Microservice-Modus blockiert. Der G15-Guard in PostBuildInitialization.cs wirft InvalidOperationException, wenn die Anmeldung mit einem bestimmten MODULE_NAME aktiviert ist. Anmeldungsereignisse gehen zwischen Prozessen lautlos verloren. v2-Roadmap: Outbox + Message-Bus wird diese Lücke schließen.

### MODULE_NAME-Umgebungsvariablen-Referenz

Die Umgebungsvariable MODULE_NAME wird beim Container-Start gesetzt und bestimmt, welche Module in den Prozess geladen werden. Die Datei ModuleRegistration.cs in Host/API liest diese Variable und registriert bedingt nur die DI-Registrierungen des angegebenen Moduls und seinen EF Core DbContext. Wenn sie leer ist (die Standardeinstellung), werden alle Module registriert — dies ist der Monolith-Modus, der alle modulübergreifenden Zusammenarbeitsmuster unterstützt.

| MODULE_NAME Value | Modules Loaded | Use Case |
| --- | --- | --- |
| ""  (empty) | All 5 modules | Monolith — recommended for most deployments |
| "Gateway" | YARP proxy only | API gateway — routes to individual module services |
| "Identity" | Identity only | Microservice — NoOp for Entitlements features |
| "Entitlements" | Entitlements only | Microservice — NoOp for Identity permission sync |
| "Compliance" | Compliance only | Standalone compliance auditing service |

## Modul-Co-Abhängigkeitskarte

Diese Tabelle dokumentiert jede formale Abhängigkeit zwischen Modulen und zeigt, was jedes Modul von einem anderen benötigt und wie es über Core-Interfaces erfüllt wird.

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

## Die Self-Service-Anmeldung Cross-Module-Saga

Die B2B2C-Mandanten-Self-Service-Anmeldung ist die komplexeste modulübergreifende Saga in SCRIPE. Sie umspannt Identity, Entitlements und Stripe.

> [!WARNING]
> NUR MONOLITH: Die Anmeldungs-Saga verwendet In-Process-Domain-Events, die Modulgrenzen überschreiten. Dies funktioniert nur, wenn beide Module im selben Prozess laufen. Der Microservice-Modus blockiert die Anmeldung beim Start über den G15-Guard.

### Step 1: Phase 1 — Identity stellt den Mandanten bereit

RegisterTenantSelfServiceCommand wird atomar ausgeführt: erstellt Mandant, richtet Subdomain ein, stellt Standard-Rollen bereit, erstellt Admin-Konto, veröffentlicht SignupPhase1CompletedEvent.

```csharp
// RegisterTenantSelfServiceCommand (Identity module):
// - Creates Tenant + Admin in Identity DB
// - Configures default roles + permissions
// - Publishes SignupPhase1CompletedEvent
// All in a single DB transaction (atomic)
```

### Step 2: Phase 2 — Entitlements verknüpft das Abonnement

SignupPhase1CompletedEventHandler erstellt TenantSubscription. Die kostenlose Edition aktiviert sich sofort mit SubscriptionChangedEvent. Die kostenpflichtige Edition erstellt eine Stripe-Checkout-Session.

```csharp
// SignupPhase1CompletedEventHandler (Entitlements module):
// - Creates TenantSubscription for chosen edition
// - If free edition → activates immediately + publishes SubscriptionChangedEvent
// - If paid edition → creates Stripe checkout session
// - Returns checkout URL to frontend for payment redirect
```

### Step 3: Phase 3 — Stripe bestätigt, Entitlements aktiviert

StripeWebhookHelper verarbeitet checkout.session.completed, aktiviert das Abonnement, veröffentlicht SubscriptionChangedEvent. Identity erteilt Editions-Berechtigungen.

```csharp
// StripeWebhookHelper processes checkout.session.completed:
// - Finds matching SignupSession
// - Activates subscription → publishes SubscriptionChangedEvent
// - Identity handler grants all edition permissions to new tenant
```

### Step 4: Kompensation — Bei abgebrochenem Checkout

CompensatePhase1Async löscht den bereitgestellten Mandanten und Admin, um verwaiste Konten zu verhindern. SignupReconciliationSweepJob bereinigt täglich veraltete Anmeldungen.

```csharp
// CompensatePhase1Async (Identity module) called if Stripe checkout fails:
// - Deletes the provisioned tenant
// - Deletes the tenant admin account
// - Prevents orphaned accounts with no active subscription
// SignupReconciliationSweepJob runs daily to clean up stale incomplete signups
```

### Registrierungs-Ereigniskette — Modul-übergreifender Ereignisfluss

Die Registrierungs-Saga überschreitet Modulgrenzen über drei In-Process-Domänenereignisse. SignupPhase1CompletedEvent fließt von Identity zu Entitlements. SignupCheckoutCompletedEvent fließt innerhalb von Entitlements (Stripe-Webhook zur Aktivierung). SubscriptionChangedEvent fließt von Entitlements zurück zu Identity. Diese bidirektionale Ereigniskette erklärt, warum die Registrierung NUR im Monolith-Modus funktioniert — alle drei Ereignisse erfordern, dass beide Module im selben Prozess laufen.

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

## Bundle-Erweiterung — Granulare Berechtigungszuweisungen

Bundle-Erweiterung ermöglicht es einer Edition, spezifische Berechtigungscodes über die Modul-Level-Aktivierung hinaus zu erteilen oder zu verweigern, die SubscriptionChangedEvent trägt. Wenn ein Abonnement Bundles enthält, trägt das SubscriptionChangedEvent vorab erweiterte BundleExpansionDto-Einträge. Der Ereignishandler von Identity verarbeitet jedes Bundle separat über ITenantPermissionManager.SyncBundlePermissionsAsync, der Erteilungs- und Verweigerungscodes gegen den aktuellen Berechtigungssatz des Mandanten abgleicht.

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
> Bundle-Erweiterungen werden NACH der Hauptmodul-Berechtigungssynchronisierung verarbeitet. Wenn der Erteilungscode eines Bundles mit einer Modulberechtigungsentfernung in Konflikt steht (d.h. das Modul ist deaktiviert, aber das Bundle versucht, eine Berechtigung davon zu erteilen), hat die Modulrevokation Vorrang. Bundle-Erweiterungen können keine Berechtigungen von deaktivierten Modulen neu erteilen.

## IAdminPermissionCache — Der Autorisierungscache

IAdminPermissionCache ist der serverseitige Redis-Cache, den AuthorizationBehavior verwendet, um Berechtigungen zu prüfen, ohne bei jeder Anfrage die Datenbank zu treffen. Er speichert einen denormalisierten Snapshot der Berechtigungen, Rollen und Feldprojektionen jedes Administrators. Der Cache-Eintrag wird bei der ersten Anfrage nach einem Cache-Miss lazy befüllt. InvalidateAll() wird nach Massen-Berechtigungssynchronisierungsoperationen (SubscriptionChangedEvent-Verarbeitung) aufgerufen, um alle Admins bei ihrer nächsten Anfrage zum Neuladen zu zwingen.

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

## ICurrentUser — Die allgegenwärtige Querschnittsschnittstelle

ICurrentUser ist die einzige Schnittstelle, die jedes Modul direkt verwendet — es ist keine modulübergreifende Brücke wie die anderen, sondern eine grundlegende Querschnittsangelegenheit, die überall verfügbar ist. Sie wird von Identitys JWT-Middleware bei jeder authentifizierten Anfrage befüllt und stellt den aktuellen Admin-/Benutzerkontext jedem Handler in jedem Modul zur Verfügung. Jedes Modul hängt von Core.Application ab, das ICurrentUser definiert, sodass es immer ohne modulübergreifende Zeremonie verfügbar ist.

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
> ICurrentUser unterscheidet sich von den anderen modulübergreifenden Schnittstellen. Sie wird von Identity-Middleware befüllt und universell konsumiert. Sie benötigt KEINEN NoOp-Fallback — sie wird immer von der JWT-Middleware von Core.Infrastructure implementiert, unabhängig davon, welche Module geladen sind. Sie ist die einzige Ausnahme vom NoOp-Muster.

## Feature-Wert-Auflösungskette

Wenn IFeatureChecker.IsEnabledAsync() für einen Mandanten und ein Feature aufgerufen wird, löst Entitlements den Wert über eine Prioritätskette auf. TenantFeatureOverride (manuelle Überschreibung pro Mandant) gewinnt immer. Wenn keine Überschreibung existiert, wird der EditionFeature-Wert verwendet. Wenn die Edition das Feature nicht definiert, wird Feature.DefaultValue verwendet. Für numerische Features mit mehreren aktiven Abonnements (Trial + Basisplan) gewinnt der MAX-Wert. Für boolesche Features gewinnt true. Für String-Features gewinnt das Base-Abonnement.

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

## Entwickler-Checkliste — Eine neue modulübergreifende Abhängigkeit hinzufügen

Wenn zwei Module Daten teilen müssen, folgen Sie diesem genauen Muster. Importieren Sie niemals ein Modul aus einem anderen. Gehen Sie immer über Core.Application.Abstractions.

### Step 1: 1. Den Vertrag in Core.Application.Abstractions definieren

Erstellen Sie ein Interface in Core.Application/Abstractions/. Halten Sie es minimal. Fügen Sie XML-Kommentare hinzu, die erklären, welches Modul implementiert und welches konsumiert.

```csharp
// Core.Application.Abstractions/IMyNewCrossModuleService.cs
public interface IMyNewCrossModuleService
{
    Task<SomeResult> DoSomethingAsync(Guid tenantId, CancellationToken ct = default);
}
```

### Step 2: 2. Einen NoOp in Core.Infrastructure registrieren

Erstellen Sie einen NoOp in Core.Infrastructure/Services/ und registrieren Sie ihn mit TryAddScoped. Geben Sie sichere neutrale Werte zurück. Verwenden Sie niemals NotImplementedException.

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

### Step 3: 3. In der Infrastructure des Zielmoduls implementieren

Erstellen Sie eine echte Implementierung in {Module}.Infrastructure/CrossModule/. Registrieren Sie mit AddScoped (nicht TryAddScoped), um den von Core zuerst registrierten NoOp zu überschreiben.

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

### Step 4: 4. Startup-Diagnose in PostBuildInitialization.cs hinzufügen

Fügen Sie eine Prüfung hinzu, um zu erkennen, ob das Interface zu NoOp auflöst. Loggen Sie LogCritical, wenn dies der Fall ist. Dies warnt Entwickler vor falsch konfigurierten Deployments, ohne den Server zu stoppen.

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
> Verwenden Sie immer AddScoped (nicht TryAddScoped) für echte Modul-Implementierungen. TryAddScoped registriert nur, wenn noch nichts registriert ist — und der NoOp wurde zuerst registriert.

## Modulzusammenarbeit — Zusammenfassung der Architekturregeln

Dies sind die verbindlichen Regeln für die gesamte modulübergreifende Kommunikation in SCRIPE. Sie werden durchgesetzt durch scripe arch-check (30-Regel-Tiefenscan), Projektreferenz-Einschränkungen in der .sln-Datei und Code-Review. Verletzungen dieser Regeln erzeugen zirkuläre Abhängigkeiten, Deployment-Kopplung und Testunmöglichkeit.

| ✅ Tue dies | ❌ Tue dies niemals |
| --- | --- |
| ✅ Define all cross-module contracts in Core.Application.Abstractions | ❌ Never import one module's Infrastructure from another module |
| ✅ Register NoOp implementations in Core.Infrastructure using TryAddScoped | ❌ Never reference Entitlements.Infrastructure from Identity (or vice versa) |
| ✅ Override NoOps in real modules using AddScoped (not Try) | ❌ Never use static calls or service locator pattern across modules |
| ✅ Add startup diagnostics for every new cross-module interface | ❌ Never dispatch domain events synchronously across module boundaries |
| ✅ Use domain events (via Outbox) for cross-module reactions | ❌ Never put cross-module logic in Core.Domain (domain must stay pure) |
| ✅ Keep Core.Application free of any module-specific references | ❌ Never assume a module is loaded — always handle NoOp gracefully |
| ✅ Test with NoOp implementations in unit tests for isolation | ❌ Never skip startup diagnostics for critical cross-module services |
| ✅ Document every new interface in this catalog | ❌ Never hardcode module-specific types in Core layer |

## Durchsetzung von Sicherheitsgrenzen

Die Modul-Isolationsregeln sind nicht nur eine architektonische Präferenz — sie sind Sicherheitsgrenzen. Die modulübergreifende Isolation stellt sicher, dass ein Fehler oder Kompromittierung in einem Modul nicht direkt auf den Datenspeicher eines anderen Moduls zugreifen kann. Diese Regeln werden auf mehreren Ebenen durchgesetzt: Projektreferenz-Einschränkungen, Architektur-Lint-Regeln und Code-Review-Checklisten.

| Boundary Rule | Why | Enforced By |
| --- | --- | --- |
| Identity NEVER references Entitlements directly | Prevents circular dependency | Architecture lint rule (scripe arch-check) |
| Entitlements NEVER writes to Identity tables directly | Single source of truth per module's DB | No shared DbContext between modules |
| Tenant entity has NO EditionId field | TenantSubscription owns the mapping | Domain model — entity has no edition reference |
| Feature checks run as pipeline behavior, not in handlers | Consistent enforcement, handlers stay pure | AstraFlow pipeline registration |
| Core.Domain has zero module dependencies | Core must be deployable standalone | Project reference graph enforced by .sln |

> [!NOTE]
> Führen Sie scripe arch-check vor jedem PR aus, der modulübergreifenden Code berührt. Das --json-Flag beendet mit Code 1, wenn kritische Verletzungen gefunden werden, was es als CI-Gate geeignet macht. Architekturverletzungen sind bei der PR-Überprüfung viel günstiger zu beheben als nach einem Deployment.

---

## See Also

- [Domain Events](../../technical-docs/02-architecture)
- [CQRS-Pipeline](../../technical-docs/02-architecture)
- [Dependency Injection (DI)](../../technical-docs/02-architecture)
- [Modul-System](../../technical-docs/02-architecture)

