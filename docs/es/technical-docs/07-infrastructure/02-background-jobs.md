# Trabajos en Segundo Plano (Background Jobs)

Trabajos recurrentes autodescubiertos, independientes del proveedor (Native, Hangfire, Quartz.NET) — 31 trabajos en 6 módulos sin cableado manual.

El sistema de trabajos en segundo plano de SCRIPE se basa en un principio: escribir una vez, ejecutar en cualquier proveedor. Cada trabajo implementa IAutoRegisteredJob y se descubre automáticamente al inicio. Cambiar entre Native, Hangfire o Quartz es solo un cambio de configuración en appsettings.json — cero cambios de código.

## Visión General de la Arquitectura

Al inicio, BackgroundJobsConfiguration lee el proveedor activo de appsettings.json y llama a GetServices<IAutoRegisteredJob>() para descubrir cada trabajo registrado en el contenedor DI. Para cada trabajo, verifica si hay anulaciones de appsettings por trabajo, analiza Enabled y CronExpression, y luego programa el trabajo utilizando la API del proveedor. Los trabajos en sí no contienen código específico del proveedor.

```mermaid
graph TD
    config(["[ES] appsettings.json
Provider + Per-Job Overrides"])
    %% config: [ES] Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["[ES] BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: [ES] Reads provider, discovers all jobs, schedules them
    discovery{{"[ES] Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: [ES] Scans DI container for every registered IAutoRegisteredJob
    schedule(["[ES] Schedule Each Job
If Enabled -> Register with provider API"])
    %% schedule: [ES] Uses CronExpression from appsettings override or job default
    execute["[ES] job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: [ES] Provider-agnostic - job has zero knowledge of which provider runs it
    config -->|"[ES] drives"| startup
    startup -->|"[ES] triggers"| discovery
    discovery -->|"[ES] for each job"| schedule
    schedule -->|"[ES] on cron tick"| execute
```

## El Contrato IAutoRegisteredJob

Cada trabajo recurrente en segundo plano en SCRIPE implementa una única interfaz: IAutoRegisteredJob. Ese es todo el contrato — tres propiedades y un método. La interfaz excluye intencionalmente cualquier concepto específico del proveedor (sin atributos de Hangfire, sin anotaciones de Quartz). El trabajo no sabe qué proveedor lo está ejecutando.

<!-- IAutoRegisteredJob.cs — The Only Interface You Need -->
<!-- highlight lines: 5, 6, 14, 20, 25 -->
```csharp
public interface IAutoRegisteredJob
{
    // Unique job identifier — kebab-case: "{module}-{purpose}"
    // Examples: "identity-soft-delete-cleanup", "compliance-dsr-execution"
    string JobId { get; }

    // Standard 5-field CRON expression
    // Can be overridden per-job in appsettings.json at runtime
    string CronExpression { get; }

    // Default true — can be disabled in appsettings.json
    bool Enabled => true;

    // MUST be idempotent — safe to call multiple times
    // Provider calls this on every cron tick
    Task ExecuteAsync(CancellationToken ct = default);
}
```

## Registro DI — El Patrón Crítico de Dos Líneas

Cada trabajo requiere exactamente dos líneas de registro DI en el DependencyInjection.cs de su módulo. Omitir la segunda línea hace que el trabajo sea completamente invisible para todos los proveedores — nunca será descubierto ni programado, y no habrá error ni advertencia.

<!-- DependencyInjection.cs — Critical Two-Line Pattern -->
<!-- highlight lines: 2, 5 -->
```csharp
// Line 1: Concrete type (enables constructor injection)
services.AddScoped<MyJob>();

// Line 2: Factory delegate (enables auto-discovery) — NEVER SKIP THIS
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<MyJob>());

// WHY TWO LINES?
// GetServices<IAutoRegisteredJob>() scans for everything registered AS IAutoRegisteredJob.
// Without line 2, the scan returns nothing for MyJob — it is invisible to all providers.
```

> [!CAUTION]
> **NUNCA Omitas la Línea 2**
> 
> El delegado de fábrica de IAutoRegisteredJob (Línea 2) es la clave que hace que funcione el autodescubrimiento. GetServices<IAutoRegisteredJob>() solo devuelve trabajos registrados como IAutoRegisteredJob. Los trabajos registrados solo por su tipo concreto son invisibles para los tres proveedores.

## Jerarquía de Clases — Elige tu Clase Base

Tienes tres opciones dependiendo de la estructura que necesites. Los trabajos ligeros implementan IAutoRegisteredJob directamente. Los trabajos que necesitan registros estructurados de tiempo heredan RecurringJobBase. Los trabajos de limpieza para entidades eliminadas lógicamente heredan SoftDeleteCleanupJob<TContext>.

| Clase | Cuándo usar | Qué obtienes |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | El trabajo es simple y no necesita estructura | Solo el contrato — control total, nada extra |
| RecurringJobBase (abstract) | Necesitas registros estructurados de tiempo y errores | Registros automáticos de inicio/completado/error con tiempo |
| SoftDeleteCleanupJob<TContext> (abstract) | El módulo necesita limpieza permanente de eliminación lógica | Descubrimiento automático de entidades, eliminación ordenada FK, lotes |

<!-- RecurringJobBase.cs — Timing + Structured Logging -->
```csharp
public abstract class RecurringJobBase : IAutoRegisteredJob
{
    protected ILogger Logger { get; }

    public abstract string JobId { get; }
    public abstract string CronExpression { get; }

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var sw = Stopwatch.StartNew();
        Logger.LogInformation("[{JobId}] Starting", JobId);
        try
        {
            await ExecuteJobAsync(ct);
            Logger.LogInformation("[{JobId}] Completed in {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "[{JobId}] Failed after {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
            throw; // Let the provider handle retry
        }
    }

    protected abstract Task ExecuteJobAsync(CancellationToken ct);
}
```

## Comparación de Proveedores

Los tres proveedores usan exactamente la misma interfaz IAutoRegisteredJob. La única diferencia es cómo programan y persisten los trabajos. Configure el proveedor en appsettings.json — el cambio requiere cero cambios de código.

| Característica | Nativo | Hangfire | Quartz |
| --- | --- | --- | --- |
| Persistencia de Trabajos | Solo memoria — perdido en reinicio | Guardado en SQL — sobrevive reinicios | Memoria (almacenamiento en base de datos opcional) |
| Dashboard | Ninguno | /hangfire (Solo SuperAdministrador) | Ninguno (Quartz.UI por separado) |
| Reintentos Automáticos | No | Sí (conteo de reintentos configurable) | Sí (vía políticas misfire) |
| Mejor Para | Desarrollo local, pruebas unitarias | Producción con SQL Server | Producción con Oracle o PostgreSQL |

<!-- appsettings.json — Switching Providers (no code change needed) -->
```json
{
  "BackgroundJobs": {
    "Provider": "Hangfire",          // "Native" | "Hangfire" | "Quartz"
    "PollingIntervalSeconds": 60,    // Native only
    "Jobs": {
      "identity-soft-delete-cleanup": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"  // Override default cron
      },
      "analytics-report": {
        "Enabled": false               // Disable a job in this environment
      },
      "compliance-dsr-execution": {
        "CronExpression": "*/2 * * * *"  // Override cron only
      }
    }
  }
}
```

## Inventario Completo de Trabajos — Todos los 33

Los 33 trabajos recurrentes en segundo plano en los seis módulos. Cada trabajo implementa IAutoRegisteredJob. Los Cron predeterminados se pueden anular por entorno en appsettings.json.

### Módulo Core (5 Trabajos)

| Job Class | JobId | Default Cron | Propósito |
| --- | --- | --- | --- |
| OutboxProcessorJob | core-outbox-processor | * * * * * | Procesa mensajes outbox pendientes y los envía a AstraFlow |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | Elimina mensajes outbox procesados de más de 7 días |
| EmailProcessingJob | core-email-processing | * * * * * | Consulta y envía correos electrónicos retrasados a través de EmailJobProcessor |
| WebhookRetryJob | webhook-retry | * * * * * | Procesa la cola de reintentos de webhooks guardados en lotes de 50 |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | Elimina registros de entrega de webhooks de más de 90 días |

### Módulo Identity (2 Trabajos)

| Job Class | JobId | Default Cron | Propósito |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | Elimina permanentemente entidades Identity eliminadas lógicamente |
| AuthSessionCleanupJob | identity-auth-session-cleanup | 0 4 * * * | Limpia sesiones de autenticación caducadas y tokens de actualización |

> [!NOTE]
> EmailProcessingJob y WebhookRetryJob/WebhookLogCleanupJob son trabajos de infraestructura subyacente registrados en DI del módulo Identity porque dependen de los servicios de Identity.

### Módulo Entitlements (12 Trabajos)

| Job Class | JobId | Default Cron | Propósito |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | Elimina permanentemente entidades Entitlements eliminadas lógicamente |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | Expira pruebas, renueva suscripciones activas de usuarios |
| TrialNotificationJob | trial-notification | 0 9 * * * | Envía recordatorios de fin de prueba a 7, 3 o 1 días de la expiración |
| DunningNotificationJob | dunning-notification | 0 10 * * * | Envía notificaciones de pago fallido cada vez más urgentes |
| EditionRolloutJob | edition-rollout | 0 1 * * * | Aplica subidas y bajadas de categoría programadas |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | Conciliación de suscripciones a nivel de usuario Nivel 2 |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | Agregación de instantáneas diarias de Ingresos/MRR/ARR |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | Recalcula puntajes de salud para todos los inquilinos activos |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | Generación de informes de análisis semanales |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | Generación consolidada de facturas de comisiones mensuales |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | Reintentos de autodescargas fallidas de comisiones |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | Cargos recurrentes guardados en tarjetas de crédito Paymob |

### Módulo Compliance (7 Trabajos)

| Job Class | JobId | Default Cron | Propósito |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | Elimina permanentemente entidades Compliance eliminadas lógicamente |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | Ejecuta solicitudes DSR pendientes cada 5 minutos |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | Advierte sobre plazos SLA de DSR próximos |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | Elimina exportaciones DSR expiradas |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | Aplica políticas de retención de datos |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | Invalida el consentimiento de usuario expirado |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | Consulta y genera informes de cumplimiento pendientes cada 2 minutos |

### Módulo Plugins (3 Trabajos)

| Job Class | JobId | Default Cron | Propósito |
| --- | --- | --- | --- |
| PluginsSoftDeleteCleanupJob | plugins-soft-delete-cleanup | 0 3 * * * | Elimina permanentemente plugins, definiciones y registros de ejecución eliminados lógicamente después del período de retención |
| PluginHealthCheckJob | plugins-health-check | */15 * * * * | Sondea entornos sandbox de plugins activos e informa su estado de salud |
| PluginDataCleanupJob | plugins-data-cleanup | 0 2 * * * | Limpia las claves de almacenamiento temporal de bases de datos caducadas creadas por los plugins |

### Módulo Marketplace (4 Trabajos)

| Job Class | JobId | Default Cron | Propósito |
| --- | --- | --- | --- |
| MarketplaceSoftDeleteCleanupJob | marketplace-soft-delete-cleanup | 0 3 * * * | Elimina permanentemente listados, envíos, perfiles y reseñas eliminados lógicamente después del período de retención |
| PayoutBatchJob | marketplace-payout-batch | 0 4 * * 1 | Reúne ganancias pendientes en transferencias por lotes y ejecuta pagos a través de Stripe Connect |
| StaleSubmissionReminderJob | marketplace-stale-submission-reminder | 0 8 * * * | Busca envíos de aplicaciones pendientes de revisión por más de 7 días y alerta a los administradores |
| InstallCountAggregationJob | marketplace-install-aggregation | */30 * * * * | Agrega recuentos de instalación transitorios en contadores estáticos de listados de aplicaciones |

## Creación de un Nuevo Trabajo

Siga estos cuatro pasos exactamente. Los únicos archivos requeridos son la clase del trabajo en sí y las dos líneas de registro DI. Todo lo demás se conecta automáticamente.

### Step 1: Paso 1 — Crear la Clase del Trabajo

Cree un nuevo archivo en {Module}.Infrastructure/BackgroundJobs/. Utilice la convención kebab-case de JobId: '{module}-{purpose}'. Haga que ExecuteAsync sea idempotente.

<!-- ProductExpiryJob.cs -->
```csharp
// {Module}.Infrastructure/BackgroundJobs/ProductExpiryJob.cs
public class ProductExpiryJob : IAutoRegisteredJob
{
    private readonly IProductRepository _repo;
    private readonly IUnitOfWork _uow;
    private readonly ILogger<ProductExpiryJob> _logger;

    public ProductExpiryJob(
        IProductRepository repo,
        IUnitOfWork uow,
        ILogger<ProductExpiryJob> logger)
    {
        _repo = repo;
        _uow = uow;
        _logger = logger;
    }

    // Convention: "{module}-{purpose}" in kebab-case
    public string JobId => "products-expiry-check";
    public string CronExpression => "0 6 * * *"; // Daily at 6 AM

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var expired = await _repo.GetExpiredProductsAsync(ct);
        foreach (var product in expired)
            product.MarkExpired();
        await _uow.SaveChangesAsync(ct);
        _logger.LogInformation("[{JobId}] Marked {Count} expired", JobId, expired.Count);
    }
}
```

### Step 2: Paso 2 — Registrar DI de Dos Líneas

En el DependencyInjection.cs del módulo, agregue las dos líneas exactas de registro. La línea 1 habilita la inyección en el constructor. La línea 2 habilita el autodescubrimiento. NUNCA omita la línea 2.

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: Paso 3 — Agregar anulación appsettings (Opcional)

Para horarios específicos del entorno o para deshabilitar el trabajo, agregue una anulación en BackgroundJobs.Jobs utilizando el JobId como clave.

<!-- appsettings.json (optional override) -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "products-expiry-check": {
        "Enabled": true,
        "CronExpression": "0 6 * * *"
      }
    }
  }
}
```

### Step 4: Paso 4 — Compilar y Verificar

Ejecute scripe build backend. Cero errores significa que el trabajo está listo. El autodescubrimiento maneja todo lo demás — no es necesario ningún registro manual en ningún lugar.

<!-- Terminal -->
```bash
scripe build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — Eliminación Automática Ordenada por FK

La clase base SoftDeleteCleanupJob<TContext> es la opción más avanzada. Descubre automáticamente todos los tipos de entidades ISoftDeletable en el DbContext, los clasifica topológicamente y los elimina en lotes.

```mermaid
graph TD
    cron["Tick Cron (3:00 AM)"]
    %% cron: Cron predeterminado para tareas de eliminación suave
    init["SoftDeleteCleanupJob<TContext>"]
    %% init: Instanciado por el contenedor DI
    scan["Descubrir ISoftDeletable"]
    %% scan: Escaneo de reflexión en DbContext para entidades que implementan ISoftDeletable
    filter["Filtrar entidades caducadas"]
    %% filter: Buscar registros donde IsDeleted = true Y DeletedAt < DateTime.UtcNow.AddDays(-30)
    cascade["Cascada consciente de FK"]
    %% cascade: Maneja las restricciones de clave externa en el orden de eliminación correcto
    execute["Eliminación definitiva"]
    %% execute: Ejecutar SQL nativo para la eliminación masiva, evitando el seguimiento de cambios de EF
    cron -->|"desencadena"| init
    init -->|"inicia"| scan
    scan -->|"construye consulta"| filter
    filter -->|"ordena"| cascade
    cascade -->|"elimina"| execute
```

<!-- CLI — One Command to Add SoftDeleteCleanupJob -->
```bash
# Add soft-delete cleanup job to a module
scripe add-bg-service Products

# This generates:
# 1. Products.Infrastructure/BackgroundJobs/ProductsSoftDeleteCleanupJob.cs
# 2. Registers BOTH DI lines in Products.Infrastructure/DependencyInjection.cs
```

<!-- ProductsSoftDeleteCleanupJob.cs — Auto-Generated -->
<!-- highlight lines: 3, 4 -->
```csharp
// Minimum implementation — inherits FK-aware deletion logic
// Auto-discovers all ISoftDeletable entities in ProductsDbContext
public class ProductsSoftDeleteCleanupJob
    : SoftDeleteCleanupJob<ProductsDbContext>
{
    public ProductsSoftDeleteCleanupJob(
        ProductsDbContext context,
        IOptions<SoftDeleteCleanupOptions> options,
        ILogger<ProductsSoftDeleteCleanupJob> logger)
        : base(context, options, logger) { }

    public override string JobId => "products-soft-delete-cleanup";
    // CronExpression defaults to "0 3 * * *" from base class
}
```

> [!TIP]
> El comando CLI 'scripe add-bg-service {Module}' genera el archivo de trabajo y agrega los dos registros DI en un solo paso. Esta es la forma recomendada de agregar un SoftDeleteCleanupJob.

## Las Reglas Inquebrantables

| ✅ DEBE HACER | ❌ NUNCA |
| --- | --- |
| ✅ Una clase por archivo en la carpeta BackgroundJobs/ | ❌ Nunca importe namespaces de Hangfire o Quartz en trabajos |
| ✅ Registre DOS líneas en DI (tipo concreto + delegado de fábrica) | ❌ Nunca use [AutomaticRetry] — los reintentos globales se configuran centralmente |
| ✅ Use CRON de 5 campos (NO use el formato Quartz de 6 campos) | ❌ Nunca llame a RecurringJob.AddOrUpdate<T>() en el código del módulo |
| ✅ Haga ExecuteAsync idempotente | ❌ Nunca ponga trabajos en Services/ ni en ninguna otra carpeta |
| ✅ Compile después de cada cambio — scripe build backend | ❌ Nunca registre como Singleton — use siempre AddScoped |

> [!WARNING]
> Los trabajos en segundo plano se ejecutan FUERA del contexto HTTP — no hay contexto de inquilino disponible. Los trabajos que manipulan datos específicos del inquilino DEBEN usar IServiceScopeFactory para crear un alcance (scope) de inquilino explícito.

---

## See Also

- [Eventos de Dominio (Domain Events)](../../technical-docs/02-architecture)
- [Auditoría y Cumplimiento](../../technical-docs/04-security)
- [Patrones de Resiliencia](../../technical-docs/07-infrastructure)
- [Migraciones de Bases de Datos](../../technical-docs/07-infrastructure)

