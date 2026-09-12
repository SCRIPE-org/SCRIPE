# Análisis Profundo de la Colaboración entre Módulos

Cómo Identity y Entitlements colaboran mediante abstracciones Core, el patrón de seguridad NoOp, el ciclo de vida de SubscriptionChangedEvent y el impacto de la topología de despliegue.

SCRIPE tiene 5 módulos (Identity, Entitlements, Compliance, Plugins, Marketplace). Están herméticamente sellados — no se permiten importaciones cruzadas. Sin embargo, deben colaborar para gestionar permisos, funcionalidades de suscripción y facturación. La solución: la capa Core.Application.Abstractions actúa como un puente tipado basado en interfaces. Cada interacción entre módulos fluye a través de este puente — nunca mediante importaciones directas de módulo a módulo. Esta página documenta cada interfaz, patrón y flujo de ejecución que hace posible esto.

## El Puente de la Capa Core

Core.Application.Abstractions es el corazón de la comunicación entre módulos. Define más de 32 contratos de interfaces. Identity.Infrastructure y Entitlements.Infrastructure implementan cada uno su lado respectivo de estos contratos. Los comportamientos del pipeline de AstraFlow y los manejadores de módulos consumen únicamente las interfaces — nunca las implementaciones concretas. Esto significa que el sistema compila y se ejecuta de forma idéntica independientemente de si Entitlements está desplegado o no.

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

## Catálogo Completo de Interfaces entre Módulos

La siguiente tabla documenta cada interfaz que cruza los límites de los módulos. Definidas en Core.Application, estas interfaces son la única forma legal para que los módulos se comuniquen entre sí.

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

## El Patrón de Seguridad NoOp

Core.Infrastructure registra una implementación NoOp (sin operación) para cada interfaz entre módulos. Estas se registran con TryAddScoped, lo que significa que las implementaciones reales de los módulos las reemplazan cuando se despliegan. Si un módulo falla al cargar, el NoOp mantiene silenciosamente el sistema en funcionamiento. Los diagnósticos de inicio detectan cuándo las interfaces críticas siguen siendo NoOp y emiten advertencias LogCritical.

> [!WARNING]
> CRÍTICO PARA LA SEGURIDAD: Si IFeatureChecker permanece como NoOpFeatureChecker en producción, TODAS las funcionalidades de edición aparecen habilitadas y TODAS las cuotas son ilimitadas para cada inquilino. El diagnóstico de inicio emite un registro LogCritical, pero esto NO detiene el servidor. Verifica siempre que el módulo Entitlements esté cargado cuando uses el control de funcionalidades basado en suscripción.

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

### Registro NoOp — TryAddScoped vs AddScoped

Todo el mecanismo de sustitución NoOp depende de una regla crítica: Core.Infrastructure registra los NoOps con TryAddScoped. Las implementaciones reales de módulos se registran con AddScoped. Dado que TryAddScoped solo registra si aún no hay un servicio registrado, llamar a AddScoped después lo reemplaza incondicionalmente. El orden importa: Core.Infrastructure siempre se carga primero (es una dependencia transitiva de todos los proyectos Infrastructure de módulos), por lo que el NoOp siempre se registra primero y la implementación real del módulo siempre gana.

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

### Diagnósticos de inicio — Detección de fuga NoOp

PostBuildInitialization.cs se ejecuta después de que el contenedor DI está construido y todos los módulos están registrados. Verifica el tipo resuelto para interfaces críticas. Si el tipo resuelto sigue siendo una implementación NoOp, registra un mensaje LogCritical. Esta es la red de seguridad en producción — no detiene el servidor, pero produce una alerta visible en los registros y paneles de monitoreo sobre la que los operadores pueden actuar de inmediato.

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

## FeatureCheckBehavior — El Punto de Control

FeatureCheckBehavior es un comportamiento del pipeline de AstraFlow que intercepta los comandos que implementan IRequireFeature. Resuelve el ID del inquilino desde el contexto del usuario actual, llama a IFeatureChecker.IsEnabledAsync, y luego deja pasar la solicitud o devuelve un resultado 403 Forbidden. Como usa IFeatureChecker (no una clase concreta), funciona de forma transparente tanto si Entitlements está desplegado como si no. Cuando Entitlements está ausente, NoOpFeatureChecker devuelve true para cada verificación, convirtiendo el comportamiento en un paso transparente sin sobrecarga.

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

### IRequireFeature — La interfaz marcador opt-in

IRequireFeature es una interfaz marcador sin sobrecarga. Los comandos que la implementan se adhieren al filtrado de funciones basado en edición a través de FeatureCheckBehavior. Los comandos que no la implementan pasan por el comportamiento sin ninguna sobrecarga. Este diseño significa que el filtrado de funciones es explícito y opt-in — los comandos existentes nunca son filtrados accidentalmente, y los nuevos comandos declaran conscientemente sus requisitos de funciones.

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

## SubscriptionChangedEvent — La Columna Vertebral de la Sincronización de Permisos

SubscriptionChangedEvent es el evento de dominio entre módulos más crítico en SCRIPE. Publicado por Entitlements, manejado por Identity. Transporta el conjunto completo de funcionalidades efectivas, el estado de la suscripción y los datos de paquete pre-expandidos. Identity usa este evento para reconstruir el pool de permisos completo del inquilino — añadiendo permisos para los módulos recién habilitados y eliminando los de los módulos deshabilitados. Así es como un cambio de facturación en Entitlements se convierte en un cambio de permiso en Identity sin ningún acoplamiento directo entre módulos.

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

### Todos los comandos que publican SubscriptionChangedEvent

SubscriptionChangedEvent es publicado por cualquier comando o servicio de Entitlements que cambia el estado de suscripción de un inquilino. La siguiente tabla documenta cada punto de disparo en el sistema. Entender esta lista es esencial para depurar problemas de sincronización de permisos — si los permisos de un inquilino son incorrectos, uno de estos disparadores es la fuente de la última sincronización.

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

## Ciclo de Vida de Sincronización de Permisos — Paso a Paso

Cuando cambia la suscripción de un inquilino, se ejecuta un ciclo de vida preciso de 5 pasos para reconstruir su pool de permisos. Comprender este ciclo de vida es esencial para depurar problemas de permisos y diseñar nuevas funcionalidades impulsadas por suscripción.

### Step 1: Paso 1 — Entitlements Resuelve las Funcionalidades de la Edición

El manejador de comandos de Entitlements resuelve el mapa completo de funcionalidades efectivas para el inquilino. Esto combina las funcionalidades base de la Edición con los TenantFeatureOverrides y las adiciones BundleExpansion. El resultado es un diccionario plano de nombre de funcionalidad a valor. A partir de esto, se derivan qué nombres de módulos están habilitados.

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

### Step 2: Paso 2 — Evento Publicado via Outbox

El SubscriptionChangedEvent se lanza como un evento de dominio. El EF Core OutboxInterceptor lo captura antes de SaveChangesAsync. El evento se persiste en la misma transacción de base de datos que el cambio de suscripción. Tras el commit, el OutboxProcessor despacha el evento. Esto garantiza una entrega exactamente una vez.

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

### Step 3: Paso 3 — El Manejador de Identity Procesa el Evento

El SubscriptionChangedEventHandler de Identity.Application recibe el evento. Si IsRevocation es true, sincroniza con módulos vacíos para eliminar todos los permisos. De lo contrario, sincroniza para todos los módulos habilitados y procesa las expansiones de paquetes.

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

### Step 4: Paso 4 — ITenantPermissionManager Sincroniza el Pool

TenantPermissionManager usa IPermissionReader para obtener los IDs de permisos de los módulos habilitados. Filtra por RequiredFeature, compara con los registros actuales, añade los faltantes y elimina los sobrantes de forma atómica.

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

### Step 5: Paso 5 — Caché de Permisos de Administrador Invalidada

Tras la sincronización, se llama a IAdminPermissionCache.InvalidateAll(). Los permisos en caché de cada administrador se borran. En la próxima solicitud de API, AuthorizationBehavior recarga desde la base de datos.

```csharp
// After sync, all admin caches for this tenant are invalidated:
_adminPermissionCache.InvalidateAll();  // Nuclear option after bulk sync
// Next request for any admin will reload permissions from DB into cache
// Frontend receives updated permissions on next token refresh
```

## Enriquecimiento de la Respuesta de Inicio de Sesión — ISubscriptionStatusProvider

El manejador de inicio de sesión de Identity enriquece las respuestas con el estado de suscripción mediante ISubscriptionStatusProvider (implementado por Entitlements). Esto permite al frontend mostrar advertencias de período de gracia sin que Identity importe Entitlements.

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
> Si Entitlements no está desplegado, el NoOp devuelve null para la información de suscripción. El frontend no muestra ningún estado de suscripción — un comportamiento seguro y correcto para despliegues sin facturación.

## Impacto de la Topología de Despliegue

La variable de entorno MODULE_NAME controla qué módulos se cargan, cambiando fundamentalmente la comunicación entre módulos. El modo monolito admite todos los patrones de colaboración. El modo microservicio tiene limitaciones críticas.

| Modo Monolito (MODULE_NAME="") | Modo Microservicio (MODULE_NAME="Identity") |
| --- | --- |
| ✅ All 5 modules load in a single process |  Only the specified module loads — others are absent |
| ✅ Domain events dispatched in-process (synchronous, zero latency) |  NoOp implementations active for absent modules |
| ✅ SubscriptionChangedEvent → Identity handler runs in same request scope |  Domain events CANNOT cross process boundaries (silent loss) |
| ✅ Permission sync completes before HTTP response returns |  Self-service signup BLOCKED at startup (G15 guard in PostBuildInitialization.cs) |
| ✅ Self-service signup fully supported (SignupCheckoutCompletedEvent in-process) |  Future: outbox + message bus will bridge the gap |
| ✅ NoOp implementations completely absent — overridden by real modules |  Gateway mode (MODULE_NAME="Gateway"): YARP proxy only, zero modules |

> [!NOTE]
> CRÍTICO: El registro en autoservicio está bloqueado en modo microservicio. La guardia G15 en PostBuildInitialization.cs lanza InvalidOperationException si el registro está habilitado con un MODULE_NAME específico. Los eventos de registro se pierden silenciosamente entre procesos. Hoja de ruta v2: outbox + bus de mensajes cerrará esta brecha.

### Referencia de la variable de entorno MODULE_NAME

La variable de entorno MODULE_NAME se establece al inicio del contenedor y determina qué módulos se cargan en el proceso. El archivo ModuleRegistration.cs en Host/API lee esta variable y registra condicionalmente solo los registros DI del módulo especificado y su DbContext de EF Core. Cuando está vacío (el valor predeterminado), todos los módulos se registran — este es el modo monolito que admite todos los patrones de colaboración entre módulos.

| MODULE_NAME Value | Modules Loaded | Use Case |
| --- | --- | --- |
| ""  (empty) | All 5 modules | Monolith — recommended for most deployments |
| "Gateway" | YARP proxy only | API gateway — routes to individual module services |
| "Identity" | Identity only | Microservice — NoOp for Entitlements features |
| "Entitlements" | Entitlements only | Microservice — NoOp for Identity permission sync |
| "Compliance" | Compliance only | Standalone compliance auditing service |

## Mapa de Co-Dependencias entre Módulos

Esta tabla documenta cada dependencia formal entre módulos, mostrando qué necesita cada módulo de otro y cómo se satisface a través de las interfaces Core.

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

## La Saga Cross-Module de Registro en Autoservicio

El registro de inquilino B2B2C en autoservicio es la saga entre módulos más compleja en SCRIPE. Abarca Identity, Entitlements y Stripe.

> [!WARNING]
> SOLO MONOLITO: La saga de registro usa eventos de dominio en proceso que cruzan los límites de los módulos. Esto solo funciona con ambos módulos en el mismo proceso. El modo microservicio bloquea el registro al inicio mediante la guardia G15.

### Step 1: Fase 1 — Identity Aprovisiona el Inquilino

RegisterTenantSelfServiceCommand se ejecuta de forma atómica: crea el inquilino, configura el subdominio, aprovisiona roles predeterminados, crea la cuenta de administrador, publica SignupPhase1CompletedEvent.

```csharp
// RegisterTenantSelfServiceCommand (Identity module):
// - Creates Tenant + Admin in Identity DB
// - Configures default roles + permissions
// - Publishes SignupPhase1CompletedEvent
// All in a single DB transaction (atomic)
```

### Step 2: Fase 2 — Entitlements Vincula la Suscripción

SignupPhase1CompletedEventHandler crea TenantSubscription. La edición gratuita se activa inmediatamente con SubscriptionChangedEvent. La edición de pago crea una sesión de pago de Stripe.

```csharp
// SignupPhase1CompletedEventHandler (Entitlements module):
// - Creates TenantSubscription for chosen edition
// - If free edition → activates immediately + publishes SubscriptionChangedEvent
// - If paid edition → creates Stripe checkout session
// - Returns checkout URL to frontend for payment redirect
```

### Step 3: Fase 3 — Stripe Confirma, Entitlements Activa

StripeWebhookHelper procesa checkout.session.completed, activa la suscripción, publica SubscriptionChangedEvent. Identity otorga los permisos de edición.

```csharp
// StripeWebhookHelper processes checkout.session.completed:
// - Finds matching SignupSession
// - Activates subscription → publishes SubscriptionChangedEvent
// - Identity handler grants all edition permissions to new tenant
```

### Step 4: Compensación — Si el Pago es Abandonado

CompensatePhase1Async elimina el inquilino y el administrador aprovisionados para evitar cuentas huérfanas. SignupReconciliationSweepJob limpia diariamente los registros obsoletos.

```csharp
// CompensatePhase1Async (Identity module) called if Stripe checkout fails:
// - Deletes the provisioned tenant
// - Deletes the tenant admin account
// - Prevents orphaned accounts with no active subscription
// SignupReconciliationSweepJob runs daily to clean up stale incomplete signups
```

### Cadena de eventos de registro — Flujo de eventos entre módulos

La saga de registro cruza los límites de módulos mediante tres eventos de dominio en proceso. SignupPhase1CompletedEvent fluye de Identity a Entitlements. SignupCheckoutCompletedEvent fluye dentro de Entitlements (webhook de Stripe a activación). SubscriptionChangedEvent fluye de Entitlements de vuelta a Identity. Esta cadena de eventos bidireccional es por qué el registro SOLO funciona en modo monolito — los tres eventos requieren que ambos módulos estén en el mismo proceso.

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

## Expansión de Bundle — Concesiones de permisos granulares

La expansión de bundle permite que una edición conceda o deniegue códigos de permisos específicos más allá de la habilitación a nivel de módulo que SubscriptionChangedEvent lleva. Cuando una suscripción incluye bundles, el SubscriptionChangedEvent lleva entradas BundleExpansionDto pre-expandidas. El manejador de eventos de Identity procesa cada bundle por separado a través de ITenantPermissionManager.SyncBundlePermissionsAsync, que compara los códigos de concesión y denegación con el conjunto de permisos actual del inquilino.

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
> Las expansiones de bundle se procesan DESPUÉS de la sincronización principal de permisos de módulo. Si el código de concesión de un bundle entra en conflicto con una eliminación de permiso de módulo (es decir, el módulo está deshabilitado pero el bundle intenta conceder un permiso de él), la revocación del módulo tiene precedencia. Las expansiones de bundle no pueden volver a conceder permisos de módulos deshabilitados.

## IAdminPermissionCache — El caché de autorización

IAdminPermissionCache es el caché Redis del lado del servidor que AuthorizationBehavior usa para verificar permisos sin acceder a la base de datos en cada solicitud. Almacena una instantánea desnormalizada de los permisos, roles y proyecciones de campos de cada administrador. La entrada de caché se llena de forma perezosa en la primera solicitud después de un cache miss. InvalidateAll() se llama después de operaciones de sincronización de permisos masivas (manejo de SubscriptionChangedEvent) para forzar a todos los administradores a recargar en su próxima solicitud.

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

## ICurrentUser — La interfaz transversal ubicua

ICurrentUser es la única interfaz que cada módulo usa directamente — no es un puente entre módulos como los demás, es una preocupación transversal fundamental disponible en todas partes. Es poblada por el middleware JWT de Identity en cada solicitud autenticada y proporciona el contexto actual de administrador/usuario a cualquier manejador en cualquier módulo. Cada módulo depende de Core.Application que define ICurrentUser, por lo que siempre está disponible sin ninguna ceremonia entre módulos.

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
> ICurrentUser es diferente de las otras interfaces entre módulos. Es poblada por el middleware de Identity y consumida universalmente. NO necesita un fallback NoOp — siempre es implementada por el middleware JWT de Core.Infrastructure independientemente de qué módulos estén cargados. Es la única excepción al patrón NoOp.

## Cadena de resolución de valor de función

Cuando IFeatureChecker.IsEnabledAsync() se llama para un inquilino y función, Entitlements resuelve el valor a través de una cadena de prioridad. TenantFeatureOverride (anulación manual por inquilino) siempre gana. Si no existe ninguna anulación, se usa el valor EditionFeature. Si la edición no define la función, se usa Feature.DefaultValue. Para funciones numéricas con múltiples suscripciones activas (prueba + plan base), gana el valor MAX. Para funciones booleanas, gana true. Para funciones de texto, gana la suscripción Base.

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

## Lista de Verificación del Desarrollador — Agregar una Nueva Dependencia entre Módulos

Cuando dos módulos necesiten compartir datos, sigue este patrón exacto. Nunca importes un módulo desde otro. Pasa siempre por Core.Application.Abstractions.

### Step 1: 1. Definir el contrato en Core.Application.Abstractions

Crea una interfaz en Core.Application/Abstractions/. Mantenla mínima. Añade comentarios XML explicando qué módulo implementa y cuál consume.

```csharp
// Core.Application.Abstractions/IMyNewCrossModuleService.cs
public interface IMyNewCrossModuleService
{
    Task<SomeResult> DoSomethingAsync(Guid tenantId, CancellationToken ct = default);
}
```

### Step 2: 2. Registrar un NoOp en Core.Infrastructure

Crea un NoOp en Core.Infrastructure/Services/ y regístralo con TryAddScoped. Devuelve valores neutros seguros. Nunca uses NotImplementedException.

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

### Step 3: 3. Implementar en la Infraestructura del módulo destino

Crea una implementación real en {Module}.Infrastructure/CrossModule/. Regístrala con AddScoped (no TryAddScoped) para reemplazar el NoOp que Core registró primero.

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

### Step 4: 4. Agregar diagnóstico de inicio en PostBuildInitialization.cs

Añade una verificación para detectar si la interfaz resuelve a NoOp. Registra LogCritical si es así. Esto alerta a los desarrolladores sobre despliegues mal configurados sin colapsar el servidor.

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
> Usa siempre AddScoped (no TryAddScoped) para las implementaciones reales de los módulos. TryAddScoped solo registra si todavía no hay nada registrado — y el NoOp fue registrado primero.

## Colaboración de módulos — Resumen de reglas de arquitectura

Estas son las reglas vinculantes para toda comunicación entre módulos en SCRIPE. Son aplicadas por scripe arch-check (escaneo profundo de 30 reglas), restricciones de referencia de proyectos en el archivo .sln, y revisión de código. Las violaciones de estas reglas crean dependencias circulares, acoplamiento de despliegue e imposibilidad de pruebas.

| ✅ Haz esto | ❌ Nunca hagas esto |
| --- | --- |
| ✅ Define all cross-module contracts in Core.Application.Abstractions | ❌ Never import one module's Infrastructure from another module |
| ✅ Register NoOp implementations in Core.Infrastructure using TryAddScoped | ❌ Never reference Entitlements.Infrastructure from Identity (or vice versa) |
| ✅ Override NoOps in real modules using AddScoped (not Try) | ❌ Never use static calls or service locator pattern across modules |
| ✅ Add startup diagnostics for every new cross-module interface | ❌ Never dispatch domain events synchronously across module boundaries |
| ✅ Use domain events (via Outbox) for cross-module reactions | ❌ Never put cross-module logic in Core.Domain (domain must stay pure) |
| ✅ Keep Core.Application free of any module-specific references | ❌ Never assume a module is loaded — always handle NoOp gracefully |
| ✅ Test with NoOp implementations in unit tests for isolation | ❌ Never skip startup diagnostics for critical cross-module services |
| ✅ Document every new interface in this catalog | ❌ Never hardcode module-specific types in Core layer |

## Aplicación de límites de seguridad

Las reglas de aislamiento de módulos no son solo una preferencia arquitectónica — son límites de seguridad. El aislamiento entre módulos garantiza que un error o compromiso en un módulo no pueda acceder directamente al almacén de datos de otro módulo. Estas reglas se aplican en múltiples niveles: restricciones de referencia de proyectos, reglas lint de arquitectura y listas de verificación de revisión de código.

| Boundary Rule | Why | Enforced By |
| --- | --- | --- |
| Identity NEVER references Entitlements directly | Prevents circular dependency | Architecture lint rule (scripe arch-check) |
| Entitlements NEVER writes to Identity tables directly | Single source of truth per module's DB | No shared DbContext between modules |
| Tenant entity has NO EditionId field | TenantSubscription owns the mapping | Domain model — entity has no edition reference |
| Feature checks run as pipeline behavior, not in handlers | Consistent enforcement, handlers stay pure | AstraFlow pipeline registration |
| Core.Domain has zero module dependencies | Core must be deployable standalone | Project reference graph enforced by .sln |

> [!NOTE]
> Ejecuta scripe arch-check antes de cada PR que toque código entre módulos. El indicador --json sale con código 1 si se encuentran violaciones críticas, haciéndolo adecuado como puerta CI. Las violaciones de arquitectura son mucho más baratas de corregir en la revisión de PR que después de un despliegue.

---

## See Also

- [Eventos de Dominio (Domain Events)](../../technical-docs/02-architecture)
- [Pipeline CQRS](../../technical-docs/02-architecture)
- [Inyección de Dependencias (DI)](../../technical-docs/02-architecture)
- [Sistema de Módulos](../../technical-docs/02-architecture)

