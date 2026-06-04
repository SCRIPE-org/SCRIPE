# Tâches en Arrière-plan (Background Jobs)

Tâches récurrentes auto-découvertes et agnostiques du fournisseur (Native, Hangfire, Quartz.NET) — 31 tâches à travers 6 modules, aucun câblage manuel.

Le système de tâches en arrière-plan de SCRIPE repose sur un principe : écrire une fois, exécuter sur n'importe quel fournisseur. Chaque tâche implémente IAutoRegisteredJob et est découverte automatiquement au démarrage. Basculer entre Native, Hangfire ou Quartz est un simple changement de configuration dans appsettings.json — aucune modification de code n'est requise.

## Aperçu de l'Architecture

Au démarrage, BackgroundJobsConfiguration lit le fournisseur actif depuis appsettings.json et appelle GetServices<IAutoRegisteredJob>() pour découvrir chaque tâche enregistrée depuis le conteneur DI. Pour chaque tâche, il vérifie un remplacement appsettings par tâche, résout Enabled et CronExpression, puis planifie la tâche avec l'API du fournisseur. La tâche elle-même ne contient aucun code spécifique au fournisseur.

```mermaid
graph TD
    config(["[FR] appsettings.json
Provider + Per-Job Overrides"])
    %% config: [FR] Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["[FR] BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: [FR] Reads provider, discovers all jobs, schedules them
    discovery{{"[FR] Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: [FR] Scans DI container for every registered IAutoRegisteredJob
    schedule(["[FR] Schedule Each Job
If Enabled -> Register with provider API"])
    %% schedule: [FR] Uses CronExpression from appsettings override or job default
    execute["[FR] job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: [FR] Provider-agnostic - job has zero knowledge of which provider runs it
    config -->|"[FR] drives"| startup
    startup -->|"[FR] triggers"| discovery
    discovery -->|"[FR] for each job"| schedule
    schedule -->|"[FR] on cron tick"| execute
```

## Contrat IAutoRegisteredJob

Chaque tâche en arrière-plan récurrente dans SCRIPE implémente une interface : IAutoRegisteredJob. Ceci est le contrat complet — trois propriétés et une méthode. L'interface exclut délibérément tout concept spécifique au fournisseur (pas d'attributs Hangfire, pas d'annotations Quartz). La tâche n'a aucune connaissance du fournisseur qui l'exécute.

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

## Enregistrement DI — Le Modèle Critique à Deux Lignes

Chaque tâche nécessite exactement deux enregistrements DI dans le DependencyInjection.cs de son module. Omettre la deuxième ligne rend la tâche complètement invisible à tous les fournisseurs — elle ne sera jamais découverte ni planifiée, sans erreur ni avertissement.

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
> **Ne Sautez Jamais la Ligne 2**
> 
> Le délégué d'usine IAutoRegisteredJob (ligne 2) est ce qui fait fonctionner l'auto-découverte. GetServices<IAutoRegisteredJob>() retourne uniquement les tâches enregistrées EN TANT QUE IAutoRegisteredJob. Une tâche enregistrée uniquement par son type concret est invisible pour les trois fournisseurs.

## Hiérarchie des Classes — Choisissez Votre Base

Trois options existent selon la structure dont vous avez besoin. Les tâches légères implémentent IAutoRegisteredJob directement. Les tâches qui nécessitent des journaux de minutage structurés étendent RecurringJobBase. Les tâches qui nettoient les entités supprimées logiquement étendent SoftDeleteCleanupJob<TContext>.

| Classe | Utiliser Quand | Ce que Vous Obtenez |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | La tâche est simple, peu de code boilerplate nécessaire | Juste le contrat — contrôle total, aucun supplément |
| RecurringJobBase (abstract) | Vous voulez des journaux de minutage et d'erreurs structurés | Journaux de démarrage/achèvement/erreur automatiques avec temps écoulé |
| SoftDeleteCleanupJob<TContext> (abstract) | Le module a besoin d'une tâche de nettoyage permanent des suppressions logiques | Découverte automatique des entités, suppression ordonnée par FK, traitement par lots |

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

## Comparaison des Fournisseurs

Les trois fournisseurs utilisent exactement la même interface IAutoRegisteredJob. La seule différence réside dans la manière dont ils planifient et persistent les tâches. Configurez le fournisseur dans appsettings.json — aucune modification de code requise pour basculer.

| Fonctionnalité | Native | Hangfire | Quartz |
| --- | --- | --- | --- |
| Persistance des Tâches | En mémoire uniquement — perdu au redémarrage | Sauvegardé sur SQL — survit aux redémarrages | En mémoire (stockage DB en option) |
| Tableau de Bord | Aucun | /hangfire (SuperAdmin uniquement) | Aucun (Quartz.UI disponible séparément) |
| Nouvelle Tentative Auto | Non | Oui (tentatives configurables) | Oui (via politique de misfire) |
| Idéal Pour | Développement local, tests unitaires | Production avec SQL Server | Production avec Oracle ou PostgreSQL |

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

## Inventaire Complet des Tâches — 33 Tâches

Les 33 tâches en arrière-plan récurrentes à travers les six modules. Chaque tâche implémente IAutoRegisteredJob. Le Cron par défaut peut être remplacé par environnement dans appsettings.json.

### Module Core (5 tâches)

| Job Class | JobId | Default Cron | Objectif |
| --- | --- | --- | --- |
| OutboxProcessorJob | core-outbox-processor | * * * * * | Traite les messages outbox en attente et les transmet à AstraFlow |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | Supprime les messages outbox traités de plus de 7 jours |
| EmailProcessingJob | core-email-processing | * * * * * | Interroge et envoie les emails différés via EmailJobProcessor |
| WebhookRetryJob | webhook-retry | * * * * * | Traite la file d'attente de relance de webhook persistant par lots de 50 |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | Supprime les journaux de livraison webhook de plus de 90 jours |

### Module Identity (2 tâches)

| Job Class | JobId | Default Cron | Objectif |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | Supprime définitivement les entités Identity supprimées logiquement |
| AuthSessionCleanupJob | identity-auth-session-cleanup | 0 4 * * * | Nettoie les sessions d'authentification expirées et les jetons de rafraîchissement |

> [!NOTE]
> EmailProcessingJob et WebhookRetryJob/WebhookLogCleanupJob sont des tâches d'infrastructure de base enregistrées dans l'injection de dépendances du module Identity car elles dépendent de services de l'Identity.

### Module Entitlements (12 tâches)

| Job Class | JobId | Default Cron | Objectif |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | Supprime définitivement les entités Entitlements supprimées logiquement |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | Expire les essais, renouvelle les abonnements actifs |
| TrialNotificationJob | trial-notification | 0 9 * * * | Envoie des rappels pour les essais expirant dans 7, 3 ou 1 jour |
| DunningNotificationJob | dunning-notification | 0 10 * * * | Avis d'échec de paiement avec urgence croissante |
| EditionRolloutJob | edition-rollout | 0 1 * * * | Applique les mises à niveau et rétrogradations d'édition planifiées |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | Réconciliation d'abonnement au niveau utilisateur Tier 2 |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | Agrégation quotidienne des instantanés de revenus/MRR/ARR |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | Recalcule le score de santé pour tous les locataires actifs |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | Génération de rapport d'analyse hebdomadaire |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | Consolidation de la facture de commission mensuelle |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | Relance les frais automatiques de commission échoués |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | Frais récurrents de carte au dossier Paymob |

### Module Compliance (7 tâches)

| Job Class | JobId | Default Cron | Objectif |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | Supprime définitivement les entités Compliance supprimées logiquement |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | Exécute les Demandes de Personnes Concernées en attente toutes les 5 minutes |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | Alerte sur les DSR approchant de leur délai SLA |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | Supprime les fichiers d'exportation DSR expirés |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | Applique les politiques de rétention des données |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | Expire les consentements utilisateurs périmés |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | Interroge et génère les rapports de conformité en attente toutes les 2 min |

### Module Plugins (3 tâches)

| Job Class | JobId | Default Cron | Objectif |
| --- | --- | --- | --- |
| PluginsSoftDeleteCleanupJob | plugins-soft-delete-cleanup | 0 3 * * * | Supprime définitivement les plugins, définitions et journaux d'exécution supprimés logiquement après le délai de rétention |
| PluginHealthCheckJob | plugins-health-check | */15 * * * * | Sonde les environnements de bac à sable de plugins actifs et signale leur état de santé |
| PluginDataCleanupJob | plugins-data-cleanup | 0 2 * * * | Purge les clés de stockage de base de données temporaires expirées créées par les plugins |

### Module Marketplace (4 tâches)

| Job Class | JobId | Default Cron | Objectif |
| --- | --- | --- | --- |
| MarketplaceSoftDeleteCleanupJob | marketplace-soft-delete-cleanup | 0 3 * * * | Supprime définitivement les annonces, soumissions, profils et avis supprimés logiquement après le délai de rétention |
| PayoutBatchJob | marketplace-payout-batch | 0 4 * * 1 | Assemble les gains en attente dans des transferts groupés et exécute les paiements via Stripe Connect |
| StaleSubmissionReminderJob | marketplace-stale-submission-reminder | 0 8 * * * | Recherche les soumissions d'applications en attente de révision depuis plus de 7 jours et alerte les administrateurs |
| InstallCountAggregationJob | marketplace-install-aggregation | */30 * * * * | Agrège les nombres d'installations transitoires dans les compteurs d'annonces d'applications statiques |

## Créer une Nouvelle Tâche en Arrière-plan

Suivez exactement ces quatre étapes. Les seuls fichiers obligatoires sont la classe de tâche elle-même et les deux lignes d'enregistrement DI. Tout le reste est câblé automatiquement.

### Step 1: Étape 1 — Créer la Classe de Tâche

Créez un nouveau fichier dans {Module}.Infrastructure/BackgroundJobs/. Utilisez la convention JobId : '{module}-{purpose}' en kebab-case. Implémentez ExecuteAsync de manière idempotente.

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

### Step 2: Étape 2 — Enregistrer les DEUX Lignes DI

Dans DependencyInjection.cs du module, ajoutez exactement deux enregistrements. La ligne 1 active l'injection de constructeur. La ligne 2 active l'auto-découverte. Ne sautez jamais la ligne 2.

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: Étape 3 — Ajouter un Remplacement appsettings (Facultatif)

Pour un calendrier spécifique à l'environnement ou pour désactiver la tâche, ajoutez un remplacement sous BackgroundJobs.Jobs en utilisant le JobId comme clé.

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

### Step 4: Étape 4 — Compiler et Vérifier

Exécutez la compilation du backend. Zéro erreur signifie que la tâche est prête. L'auto-découverte gère le reste — aucune inscription manuelle nulle part.

<!-- Terminal -->
```bash
scripe build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — Suppression Automatique Ordonnée par FK

La classe de base SoftDeleteCleanupJob<TContext> est l'option la plus sophistiquée. Elle découvre automatiquement tous les types d'entités ISoftDeletable dans le DbContext, les trie topologiquement et supprime par lots.

```mermaid
graph TD
    cron["Tick Cron (3h00)"]
    %% cron: Cron par défaut pour les tâches de suppression douce
    init["SoftDeleteCleanupJob<TContext>"]
    %% init: Instancié par le conteneur DI
    scan["Découvrir ISoftDeletable"]
    %% scan: Scan de réflexion sur DbContext pour les entités implémentant ISoftDeletable
    filter["Filtrer les entités expirées"]
    %% filter: Trouver les enregistrements où IsDeleted = true ET DeletedAt < DateTime.UtcNow.AddDays(-30)
    cascade["Cascade sensible aux FK"]
    %% cascade: Gère les contraintes de clés étrangères dans l'ordre de suppression correct
    execute["Suppression définitive"]
    %% execute: Exécuter SQL natif pour la suppression en masse, en contournant le suivi des modifications EF
    cron -->|"déclenche"| init
    init -->|"démarre"| scan
    scan -->|"construit la requête"| filter
    filter -->|"ordonne"| cascade
    cascade -->|"supprime"| execute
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
> La commande CLI 'scripe add-bg-service {Module}' génère le fichier de tâche et ajoute les deux enregistrements DI en une seule étape. C'est la méthode recommandée pour ajouter un SoftDeleteCleanupJob.

## Règles

| ✅ À Faire Obligatoirement | ❌ À Ne Jamais Faire |
| --- | --- |
| ✅ Une classe par fichier dans le dossier BackgroundJobs/ | ❌ Ne jamais importer les espaces de noms Hangfire ou Quartz dans les tâches |
| ✅ Enregistrer les DEUX lignes DI (concret + délégué d'usine) | ❌ Ne jamais utiliser [AutomaticRetry] — la relance globale est dans BackgroundJobsConfiguration |
| ✅ Utiliser CRON à 5 champs (pas de format Quartz à 6 champs) | ❌ Ne jamais appeler RecurringJob.AddOrUpdate<T>() dans le code du module |
| ✅ Rendre ExecuteAsync idempotent | ❌ Ne jamais placer de tâches dans Services/ ou tout autre dossier |
| ✅ Compiler après chaque changement — scripe build backend | ❌ Ne jamais enregistrer en tant que Singleton — toujours AddScoped |

> [!WARNING]
> Les tâches en arrière-plan s'exécutent en dehors du contexte HTTP — il n'y a pas de contexte de locataire disponible. Les tâches qui traitent des données spécifiques au locataire doivent créer une portée explicite à l'aide de IServiceScopeFactory.

---

## See Also

- [Événements de Domaine (Domain Events)](../../technical-docs/02-architecture)
- [Audit et Conformité](../../technical-docs/04-security)
- [Modèles de Résilience](../../technical-docs/07-infrastructure)
- [Migrations de Bases de Données d'Entreprise](../../technical-docs/07-infrastructure)

