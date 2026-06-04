# Hintergrundjobs (Background Jobs)

Automatisch erkannte, anbieterunabhängige (Native, Hangfire, Quartz.NET) wiederkehrende Jobs — 31 Jobs in 6 Modulen ohne manuelle Verkabelung.

Das SCRIPE-Hintergrundjob-System basiert auf einem Prinzip: Einmal schreiben, auf jedem Anbieter ausführen. Jeder Job implementiert IAutoRegisteredJob und wird beim Start automatisch erkannt. Der Wechsel zwischen Native, Hangfire oder Quartz ist nur eine Konfigurationsänderung in appsettings.json — keine Codeänderungen.

## Architekturübersicht

Beim Start liest BackgroundJobsConfiguration den aktiven Anbieter aus appsettings.json und ruft GetServices<IAutoRegisteredJob>() auf, um jeden im DI-Container registrierten Job zu erkennen. Für jeden Job prüft es auf jobbezogene appsettings-Überschreibungen, parst Enabled und CronExpression und plant den Job dann über die API des Anbieters. Die Jobs selbst enthalten keinen anbieterspezifischen Code.

```mermaid
graph TD
    config(["[DE] appsettings.json
Provider + Per-Job Overrides"])
    %% config: [DE] Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["[DE] BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: [DE] Reads provider, discovers all jobs, schedules them
    discovery{{"[DE] Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: [DE] Scans DI container for every registered IAutoRegisteredJob
    schedule(["[DE] Schedule Each Job
If Enabled -> Register with provider API"])
    %% schedule: [DE] Uses CronExpression from appsettings override or job default
    execute["[DE] job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: [DE] Provider-agnostic - job has zero knowledge of which provider runs it
    config -->|"[DE] drives"| startup
    startup -->|"[DE] triggers"| discovery
    discovery -->|"[DE] for each job"| schedule
    schedule -->|"[DE] on cron tick"| execute
```

## Der IAutoRegisteredJob-Vertrag

Jeder wiederkehrende Hintergrundjob in SCRIPE implementiert eine einzige Schnittstelle: IAutoRegisteredJob. Das ist der gesamte Vertrag — drei Eigenschaften und eine Methode. Die Schnittstelle schließt absichtlich jedes anbieterspezifische Konzept aus (keine Hangfire-Attribute, keine Quartz-Annotationen). Der Job weiß nicht, welcher Anbieter ihn ausführt.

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

## DI-Registrierung — Das kritische Zwei-Zeilen-Muster

Jeder Job erfordert genau zwei Zeilen DI-Registrierung in der DependencyInjection.cs seines Moduls. Das Weglassen der zweiten Zeile macht den Job für alle Anbieter völlig unsichtbar — er wird niemals erkannt oder geplant, und es gibt keinen Fehler oder keine Warnung.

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
> **Überspringen Sie NIEMALS Zeile 2**
> 
> Der IAutoRegisteredJob-Factory-Delegat (Zeile 2) ist der Schlüssel, der die automatische Erkennung funktioniert. GetServices<IAutoRegisteredJob>() gibt nur Jobs zurück, die als IAutoRegisteredJob registriert sind. Jobs, die nur durch ihren konkreten Typ registriert sind, sind für alle drei Anbieter unsichtbar.

## Klassenhierarchie — Wählen Sie Ihre Basisklasse

Je nach benötigter Struktur haben Sie drei Möglichkeiten. Leichtgewichtige Jobs implementieren IAutoRegisteredJob direkt. Jobs, die strukturierte Zeitprotokolle benötigen, erben von RecurringJobBase. Cleanup-Jobs für soft-deleted Entitäten erben von SoftDeleteCleanupJob<TContext>.

| Klasse | Wann zu verwenden | Was Sie erhalten |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | Der Job ist einfach und braucht keine Struktur | Nur der Vertrag — volle Kontrolle, keine Extras |
| RecurringJobBase (abstract) | Sie benötigen strukturierte Zeit- und Fehlerprotokolle | Automatische Start/Complete/Error-Logs mit verstrichener Zeit |
| SoftDeleteCleanupJob<TContext> (abstract) | Das Modul benötigt permanente Soft-Delete-Bereinigung | Automatische Entitätserkennung, geordnete FK-Löschung, Batching |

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

## Anbietervergleich

Alle drei Anbieter verwenden genau dieselbe IAutoRegisteredJob-Schnittstelle. Der einzige Unterschied besteht darin, wie sie die Jobs planen und persistieren. Konfigurieren Sie den Anbieter in appsettings.json — das Wechseln erfordert null Codeänderungen.

| Feature | Native | Hangfire | Quartz |
| --- | --- | --- | --- |
| Job-Persistenz | Nur Memory — verloren bei Neustart | In SQL gespeichert — übersteht Neustarts | Memory (optionale DB-Speicherung) |
| Dashboard | Keines | /hangfire (Nur SuperAdmin) | Keines (Quartz.UI separat verfügbar) |
| Automatische Wiederholungen | Nein | Ja (konfigurierbare Wiederholungsanzahl) | Ja (über misfire policies) |
| Am besten für | Lokale Entwicklung, Unit-Tests | Produktion mit SQL Server | Produktion mit Oracle oder PostgreSQL |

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

## Vollständiges Job-Inventar — Alle 33

Alle 33 wiederkehrenden Hintergrundjobs über die sechs Module hinweg. Jeder Job implementiert IAutoRegisteredJob. Standard-Crons können pro Umgebung in appsettings.json überschrieben werden.

### Core-Modul (5 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| OutboxProcessorJob | core-outbox-processor | * * * * * | Verarbeitet ausstehende Outbox-Nachrichten und leitet sie an AstraFlow weiter |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | Löscht verarbeitete Outbox-Nachrichten älter als 7 Tage |
| EmailProcessingJob | core-email-processing | * * * * * | Pusht verzögerte E-Mails über den EmailJobProcessor |
| WebhookRetryJob | webhook-retry | * * * * * | Verarbeitet persistierte Webhook-Retry-Warteschlange in 50er-Batches |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | Löscht Webhook-Lieferprotokolle älter als 90 Tage |

### Identity-Modul (2 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Identity-Entitäten |
| AuthSessionCleanupJob | identity-auth-session-cleanup | 0 4 * * * | Bereinigt abgelaufene Authentifizierungssitzungen und Refresh-Token |

> [!NOTE]
> EmailProcessingJob und WebhookRetryJob/WebhookLogCleanupJob sind Basis-Infrastrukturjobs, die in der Identity-Modul-DI registriert sind, da sie von Identity-Diensten abhängen.

### Entitlements-Modul (12 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Entitlements-Entitäten |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | Lässt Trials ablaufen, erneuert aktive Abonnements |
| TrialNotificationJob | trial-notification | 0 9 * * * | Sendet Trial-Ende-Erinnerungen 7, 3 oder 1 Tage vor Ablauf |
| DunningNotificationJob | dunning-notification | 0 10 * * * | Sendet zunehmend dringliche Mahnungen bei fehlgeschlagenen Zahlungen |
| EditionRolloutJob | edition-rollout | 0 1 * * * | Wendet geplante Upgrades und Downgrades an |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | Tier-2 Benutzer-Abonnement-Abstimmung |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | Tägliche Umsatz/MRR/ARR-Snapshot-Aggregation |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | Berechnet Gesundheits-Scores für alle aktiven Mandanten neu |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | Wöchentliche Generierung von Analyseberichten |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | Generiert monatlich konsolidierte Provisionsrechnungen |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | Wiederholt fehlgeschlagene automatische Provisionsabbuchungen |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | Wiederkehrende Belastung gespeicherter Paymob-Kreditkarten |

### Compliance-Modul (7 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Compliance-Entitäten |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | Führt ausstehende DSR-Anfragen alle 5 Minuten aus |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | Warnt vor nahenden SLA-Fristen für DSRs |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | Löscht abgelaufene DSR-Exporte |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | Setzt Datenaufbewahrungsrichtlinien durch |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | Erklärt abgelaufene Benutzerzustimmungen für ungültig |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | Pusht und generiert ausstehende Compliance-Berichte alle 2 Minuten |

### Plugins-Modul (3 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| PluginsSoftDeleteCleanupJob | plugins-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Plugins, Definitionen und Ausführungsprotokolle nach Ablauf der Aufbewahrungsfrist |
| PluginHealthCheckJob | plugins-health-check | */15 * * * * | Fragt aktive Plugin-Sandbox-Umgebungen ab und meldet den Zustand |
| PluginDataCleanupJob | plugins-data-cleanup | 0 2 * * * | Bereinigt abgelaufene temporäre Datenbankschlüssel, die von Plugins erstellt wurden |

### Marketplace-Modul (4 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| MarketplaceSoftDeleteCleanupJob | marketplace-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Listings, Einreichungen, Profile und Bewertungen nach Ablauf der Aufbewahrungsfrist |
| PayoutBatchJob | marketplace-payout-batch | 0 4 * * 1 | Sammelt ausstehende Einnahmen in Batch-Überweisungen und führt Auszahlungen über Stripe Connect aus |
| StaleSubmissionReminderJob | marketplace-stale-submission-reminder | 0 8 * * * | Sucht nach App-Einreichungen, deren Überprüfung seit >7 Tagen aussteht, und warnt Admins |
| InstallCountAggregationJob | marketplace-install-aggregation | */30 * * * * | Aggregiert flüchtige Installationszahlen in statische App-Listing-Zähler |

## Erstellen eines neuen Jobs

Befolgen Sie diese vier Schritte genau. Die einzigen erforderlichen Dateien sind die Jobklasse selbst und die zweizeilige DI-Registrierung. Alles andere wird automatisch verdrahtet.

### Step 1: Schritt 1 — Erstellen der Jobklasse

Erstellen Sie eine neue Datei in {Module}.Infrastructure/BackgroundJobs/. Verwenden Sie die kebab-case JobId-Konvention: '{module}-{purpose}'. Machen Sie ExecuteAsync idempotent.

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

### Step 2: Schritt 2 — Registrieren der DI mit zwei Zeilen

Fügen Sie in der DependencyInjection.cs des Moduls die genauen zwei Registrierungszeilen hinzu. Zeile 1 aktiviert die Konstruktorinjektion. Zeile 2 aktiviert die Auto-Erkennung. Überspringen Sie NIEMALS Zeile 2.

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: Schritt 3 — Appsettings-Überschreibung hinzufügen (Optional)

Für umgebungsspezifische Zeitpläne oder um den Job zu deaktivieren, fügen Sie eine Überschreibung in BackgroundJobs.Jobs hinzu, wobei die JobId als Schlüssel dient.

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

### Step 4: Schritt 4 — Kompilieren und Überprüfen

Führen Sie scripe build backend aus. Null Fehler bedeuten, dass der Job bereit ist. Die Auto-Erkennung übernimmt den Rest — keine manuelle Registrierung an anderer Stelle erforderlich.

<!-- Terminal -->
```bash
scripe build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — FK-geordnete automatische Löschung

Die Basisklasse SoftDeleteCleanupJob<TContext> ist die fortschrittlichste Option. Sie erkennt automatisch alle ISoftDeletable-Entitätstypen im DbContext, sortiert sie topologisch und führt Batch-Löschungen durch.

```mermaid
graph TD
    cron["Cron Tick (3:00 Uhr)"]
    %% cron: Standard-Cron für Soft-Delete-Aufgaben
    init["SoftDeleteCleanupJob<TContext>"]
    %% init: Vom DI-Container instanziiert
    scan["ISoftDeletable entdecken"]
    %% scan: Reflexionsscan im DbContext für Entitäten, die ISoftDeletable implementieren
    filter["Abgelaufene Entitäten filtern"]
    %% filter: Datensätze finden, bei denen IsDeleted = true UND DeletedAt < DateTime.UtcNow.AddDays(-30)
    cascade["FK-bewusste Kaskade"]
    %% cascade: Behandelt Fremdschlüsseleinschränkungen in der richtigen Löschreihenfolge
    execute["Hartes Löschen"]
    %% execute: Ausführen von nativem SQL zum massenhaften Löschen unter Umgehung der EF-Änderungsverfolgung
    cron -->|"löst aus"| init
    init -->|"startet"| scan
    scan -->|"erstellt Abfrage"| filter
    filter -->|"ordnet"| cascade
    cascade -->|"entfernt"| execute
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
> Der CLI-Befehl 'scripe add-bg-service {Module}' generiert die Job-Datei und fügt beide DI-Registrierungen in einem Schritt hinzu. Dies ist der empfohlene Weg, um einen SoftDeleteCleanupJob hinzuzufügen.

## Regeln

| ✅ MUST DO | ❌ NEVER |
| --- | --- |
| ✅ Eine Klasse pro Datei im BackgroundJobs/ Ordner | ❌ Importieren Sie niemals Hangfire- oder Quartz-Namespaces in Jobs |
| ✅ Registrieren Sie ZWEI Zeilen in DI (Konkreter Typ + Factory-Delegat) | ❌ Verwenden Sie niemals [AutomaticRetry] — globale Retries werden zentral konfiguriert |
| ✅ Verwenden Sie 5-Feld-CRON (KEIN Quartz 6-Feld-Format) | ❌ Rufen Sie niemals RecurringJob.AddOrUpdate<T>() in Modulcode auf |
| ✅ Machen Sie ExecuteAsync idempotent | ❌ Legen Sie Jobs niemals in Services/ oder einem anderen Ordner ab |
| ✅ Nach jeder Änderung kompilieren — scripe build backend | ❌ Registrieren Sie niemals als Singleton — verwenden Sie immer AddScoped |

> [!WARNING]
> Hintergrundjobs laufen AUSSERHALB des HTTP-Kontexts — es ist kein Mandantenkontext verfügbar. Jobs, die mandantenspezifische Daten manipulieren, MÜSSEN IServiceScopeFactory verwenden, um einen expliziten Mandanten-Scope zu erstellen.

---

## See Also

- [Domain Events](../../technical-docs/02-architecture)
- [Audit & Compliance](../../technical-docs/04-security)
- [Resilienz-Muster (Resilience)](../../technical-docs/07-infrastructure)
- [Enterprise Datenbank-Migrationen](../../technical-docs/07-infrastructure)

