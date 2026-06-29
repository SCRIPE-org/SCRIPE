# Audit et Conformité

Pipeline d'audit complet, suivi des entités, streaming SignalR, export CSV/Excel/PDF et fonctionnalités de conformité.

Un journal complet de chaque modification de données et de chaque requête API.

## Architecture d'Audit

Le système d'audit comprend la journalisation des requêtes HTTP et l'interception des mutations d'entités en base de données. Les métadonnées de requête sont enregistrées de manière asynchrone au niveau de l'hôte via le RequestLoggingMiddleware, tandis que les modifications en base de données sont capturées par l'AuditableEntityInterceptor avant SaveChanges.

**Audit Log Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    middleware(["RequestLoggingMiddleware"])
    %% middleware: Synchronously captures context, awaits next, Task.Run background write
    mediator["AstraFlow Mediator Behaviors"]
    %% mediator: LoggingBehavior & StreamLoggingBehavior console tracing
    handler(["Command / Query Handler"])
    %% handler: Processes request, triggers unit of work save changes
    interceptor{{"AuditableEntityInterceptor"}}
    %% interceptor: ChangeTracker inspection for CRUD & Soft Delete before saving
    service(["AuditService"])
    %% service: Orchestrates database writes & hub broadcasting
    db(["IdentityDbContext (AuditLogs Table)"])
    %% db: Multi-provider indexed persistent store
    hub(["SignalR AuditHub"])
    %% hub: Broadcasts events to tenant-scoped groups
    req --> middleware
    middleware -->|"Pipeline"| mediator
    middleware -.->|"Task.Run"| service
    mediator --> handler
    handler -->|"SaveChanges"| interceptor
    interceptor -.->|"LogEntityChange"| service
    service -->|"persist"| db
    service -->|"broadcast"| hub
```

## Ciblage hiérarchique des locataires et isolation de sécurité

**Hierarchical Scope Check Logs Traversal**

```mermaid
graph LR
    request(["Fetch Log Request"])
    %% request: Admin requests audit log lists or detail by ID
    datascope(["DataScopeService Resolution"])
    %% datascope: Resolves effective scope: SuperAdmin, Drill-down, Hierarchy, or OwnTenant
    hierarchy{{"TenantHierarchyService"}}
    %% hierarchy: Looks up materialized HierarchyPath (/parent/child/) & caches result
    db_desc["Descendants Lookup (SQL LIKE)"]
    %% db_desc: Query: HierarchyPath.StartsWith(parentPath) on indexed path
    verify["Security Verification Gate"]
    %% verify: Checks if requested AuditLog.TenantId matches accessible tenant list
    spec(["AuditByTenantScopeSpec"])
    %% spec: Applies 'WHERE TenantId IN (...)' filter to EF Core query
    result(["Secure Data Returned"])
    %% result: Returns isolated audit log data
    request --> datascope
    datascope -->|"If Hierarchy/Drilldown"| hierarchy
    datascope -->|"Direct ID fetch"| verify
    hierarchy -->|"Cache miss"| db_desc
    db_desc --> verify
    verify -->|"Approved"| spec
    spec --> result
```

L'isolation des données est appliquée dynamiquement lors de l'exécution des requêtes. Le DataScopeService résout la portée effective de l'administrateur selon une chaîne de priorité stricte : ContextTenant (impersonnalisation via des en-têtes chiffrés AES), surcharges de permission, SystemProtectedAdmin, Hierarchy (incluant les enfants) ou OwnTenant. Les descendants sont parcourus en temps fixe via des chemins matérialisés, traduits en requêtes SQL LIKE indexées. Le dépôt applique AuditByTenantScopeSpec pour assurer le filtre 'WHERE TenantId IN (...)', tandis que l'accès direct par identifiant est vérifié par GetAuditLogDetailQueryHandler afin d'éviter toute escalade horizontale de privilèges.

## Structure de l'Entité AuditLog

<!-- AuditLog Entity — Database Schema -->
```csharp
/// <summary>
/// Represents a single audit log entry in the database.
/// Captures WHO did WHAT to WHICH entity, WHEN, and from WHERE.
/// </summary>
public class AuditLog : AuditableEntity
{
    public string EventType { get; set; } = string.Empty;
    public string? HttpMethod { get; set; }
    public string? Endpoint { get; set; }
    public string? EntityType { get; set; }
    public string? EntityId { get; set; }
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
    public string? ChangedProperties { get; set; }
    public Guid? UserId { get; set; }
    public Guid? TenantId { get; set; }
    public string? Username { get; set; }
    public bool IsAdmin { get; set; }
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public string? CorrelationId { get; set; }
    public int? StatusCode { get; set; }
    public long? DurationMs { get; set; }
    public bool IsSuccess { get; set; } = true;
    public string? ErrorMessage { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public string? Metadata { get; set; }
    public string? ModuleTag { get; set; }
}
```

| Field | Type | Indexed | Description & Purpose |
| --- | --- | --- | --- |
| Id | Guid | Primary Key | Unique identifier for the audit record |
| EventType | string | ✅ Single / ✅ Composite | Event category (Create, Update, Delete, Login, etc.) |
| Timestamp | DateTime | ✅ Single / ✅ Composite | Execution timestamp in UTC. Sorts & filters logs |
| UserId | Guid? | ✅ Single | User ID of the actor executing the transaction |
| CorrelationId | string? | ✅ Single | Trace ID correlating HTTP requests to database transactions |
| TenantId | Guid? | ✅ Single / ✅ Composite | Tenant context enforcing boundary isolation |
| Endpoint | string? | ✅ Composite | Request API endpoint path, indexed with Timestamp |
| OldValues | string? (JSON) | — | JSON serialization of properties before mutation |
| NewValues | string? (JSON) | — | JSON serialization of properties after mutation |

## Intercepteur de Changement d'Entité

L'AuditableEntityInterceptor se branche sur le pipeline SaveChangesAsync d'EF Core. Pour chaque entité ajoutée, modifiée ou supprimée (y compris les suppressions logiques), il capture les anciennes et nouvelles valeurs sous format JSON, l'utilisateur auteur du changement et le timestamp. Il ignore les entités AuditLog pour éviter une récursion infinie.

<!-- AuditableEntityInterceptor — Change Tracking -->
<!-- highlight lines: 14, 15, 16, 32, 33, 39, 41, 42 -->
```csharp
/// <summary>
/// EF Core interceptor that captures entity changes before SaveChanges.
/// Handles standard CRUD mutations, Soft Deletes, and prevents infinite recursion.
/// </summary>
public class AuditableEntityInterceptor : SaveChangesInterceptor
{
    private readonly IAuditService _auditService;

    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData, InterceptionResult<int> result, CancellationToken ct)
    {
        var context = eventData.Context;
        if (context == null) return await base.SavingChangesAsync(eventData, result, ct);

        // 1. Intercept Soft Delete BEFORE state is modified by BaseDbContext
        var softDeleteEntries = context.ChangeTracker.Entries<ISoftDeletable>()
            .Where(e => e.State == EntityState.Deleted)
            .ToList();

        foreach (var entry in softDeleteEntries)
        {
            await _auditService.LogEntityChangeAsync(
                AuditEventTypes.Delete,
                entry.Entity.GetType().Name,
                GetEntityId(entry.Entity),
                "Soft Deleted",
                null,
                "IsDeleted",
                ct
            );
        }

        // 2. Intercept Standard CRUD mutations
        foreach (var entry in context.ChangeTracker.Entries())
        {
            if (entry.Entity is AuditLog) // Prevent infinite recursion StackOverflow
                continue;

            if (entry.State == EntityState.Unchanged || entry.State == EntityState.Detached)
                continue;

            string eventType = entry.State switch
            {
                EntityState.Added => AuditEventTypes.Create,
                EntityState.Modified => AuditEventTypes.Update,
                EntityState.Deleted => AuditEventTypes.Delete,
                _ => "Unknown"
            };

            var oldValues = new Dictionary<string, object?>();
            var newValues = new Dictionary<string, object?>();
            var changedProps = new List<string>();

            foreach (var prop in entry.Properties)
            {
                if (prop.Metadata.IsPrimaryKey()) continue;

                if (entry.State == EntityState.Added)
                {
                    newValues[prop.Metadata.Name] = prop.CurrentValue;
                }
                else if (entry.State == EntityState.Modified && prop.IsModified)
                {
                    var original = entry.OriginalValues[prop.Metadata.Name];
                    var current = prop.CurrentValue;
                    if (!Equals(original, current))
                    {
                        oldValues[prop.Metadata.Name] = original;
                        newValues[prop.Metadata.Name] = current;
                        changedProps.Add(prop.Metadata.Name);
                    }
                }
                else if (entry.State == EntityState.Deleted)
                {
                    oldValues[prop.Metadata.Name] = entry.OriginalValues[prop.Metadata.Name];
                }
            }

            if (entry.State == EntityState.Modified && !changedProps.Any())
                continue; // Skip if no properties changed

            await _auditService.LogEntityChangeAsync(
                eventType,
                entry.Entity.GetType().Name,
                GetEntityId(entry.Entity),
                entry.State.ToString(),
                Serialize(oldValues),
                Serialize(newValues),
                ct
            );
        }

        return await base.SavingChangesAsync(eventData, result, ct);
    }
}
```

## Diffusion SignalR en Temps Réel

Les journaux d'audit sont diffusés en temps réel via le hub SignalR AuditHub. Les clients administrateurs connectés reçoivent des notifications instantanées lors de toute modification de données, ce qui permet des tableaux de bord de surveillance en direct.

#### AuditHub (Backend)

<!-- AuditHub.cs — SignalR Hub -->
```csharp
/// <summary>
/// SignalR hub for real-time audit log streaming.
/// Clients join tenant-specific groups for scoped updates.
/// </summary>
[Authorize]
public class AuditHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var tenantId = Context.User?.FindFirst("tenant_id")?.Value;
        if (tenantId != null)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, tenantId);
        }
        await base.OnConnectedAsync();
    }
}

// In IAuditService — broadcast after persisting
public async Task LogAsync(AuditEntry entry)
{
    await _dbContext.AuditLogs.AddAsync(entry.ToAuditLog());
    await _dbContext.SaveChangesAsync();

    // Broadcast to tenant group in real-time
    await _hubContext.Clients
        .Group(entry.TenantId.ToString())
        .SendAsync("AuditLogCreated", entry.ToDto());
}
```

#### Frontend Listener

<!-- useAuditStream.ts — Frontend Hook -->
```typescript
// Frontend hook for real-time audit log streaming
/**
 * React hook/ViewModel orchestrating state and data flows for audit stream.
 * Handles active states updates, form fields validations, and browser navigation controllers.
 */
export function useAuditStream() {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const connection = useSignalR(); // From SignalRProvider

  useEffect(() => {
    connection?.on("AuditLogCreated", (log: AuditLogDto) => {
      setLogs(prev => [log, ...prev].slice(0, 100)); // Keep latest 100
    });

    return () => connection?.off("AuditLogCreated");
  }, [connection]);

  return logs;
}
```

## Capacités d'Exportation

L'AuditExportService fournit des exports multi-formats. L'export CSV utilise CsvHelper en forçant les guillemets (RFC 4180) pour éviter l'injection CSV, avec un préambule UTF-8 BOM pour Excel. L'export Excel génère un classeur ClosedXML avec trois onglets : Executive Summary (statistiques/KPI), Audit Data (avec filtres automatiques, en-têtes figés et mise en forme conditionnelle vert/rouge) et Security Analysis. L'export PDF utilise le moteur QuestPDF, marqué comme obsolète pour les grands jeux de données en raison de sa consommation mémoire. Pour protéger les ressources, les exports sont limités à 10 000 lignes et chargés entièrement en mémoire avant l'envoi.

| Export Format | Service | Features |
| --- | --- | --- |
| CSV | CsvExportService | Lightweight, spreadsheet-compatible, RFC 4180 quote enforcement, UTF-8 BOM for Excel |
| Excel (.xlsx) | ExcelExportService | ClosedXML workbook with Executive Summary (KPI metrics dashboard), Audit Data (auto-filters, frozen headers, green/red conditional formatting), and Security Analysis sheets |
| PDF | PdfExportService | QuestPDF community license, Cover page, executive summary charts, Obsolete for large datasets due to RAM overhead |

<!-- ExportService — Common Interface -->
```csharp
public interface IExportService
{
    Task<byte[]> ExportAsync<T>(
        IEnumerable<T> data,
        ExportOptions options,
        CancellationToken ct = default);
}

public class ExportOptions
{
    public string Title { get; set; } = "Export";
    public string[] Columns { get; set; } = Array.Empty<string>();
    public string DateFormat { get; set; } = "yyyy-MM-dd HH:mm:ss";
    public bool IncludeHeaders { get; set; } = true;
    public string? WatermarkText { get; set; }     // PDF only
    public string? BrandingLogoPath { get; set; }   // PDF only
}
```

## API de Requête et Exportation

L'API d'audit offre des fonctionnalités de recherche, de filtrage et d'exportation pour les journaux d'audit. Tous les endpoints nécessitent une authentification administrateur et la permission audit.view ou audit.export.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | Rechercher et filtrer les journaux. | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | Exporter sous format fichier CSV. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | Exporter sous tableur Excel. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | Exporter sous document PDF. | Admin + audit.export | -- |

<!-- Search Audit Logs — Query Parameters -->
```json
GET /api/v1/audit?
  userId=a1b2c3d4...
  &action=Modified
  &entityName=Admin
  &from=2026-01-01T00:00:00Z
  &to=2026-02-20T23:59:59Z
  &search=password
  &page=1
  &pageSize=25
  &sortBy=timestamp
  &sortDirection=desc
```

## Fonctionnalités de Conformité

### 📝 Traçabilité Totale

Capture les en-têtes HTTP, le contexte de requête et les mutations d'entité pour garantir une traçabilité complète.

### 🔒 Journaux Immuables

Les journaux sont verrouillés et stored en lecture seule, empêchant toute suppression ou mise à jour après validation.

### 🏢 Cloisonné par Locataire

Les journaux sont isolés automatiquement par TenantId et arborescence de descendants, évitant toute fuite.

### 📊 Politique de Rétention

Les périodes de rétention configurées purgent automatiquement les journaux expirés via des tâches de fond.

### 🔍 Facilement Consultable

Des index optimisés sur Timestamp, UserId, EventType et CorrelationId permettent des recherches instantanées.

### 📡 Temps Réel

Diffusez les événements de sécurité en direct vers des tableaux de bord SignalR isolés par locataire.

---

## See Also

- [Vue d'ensemble de la Sécurité](../../technical-docs/04-security)
- [Pipeline de Middlewares](../../technical-docs/04-security)
- [Protection des Données](../../technical-docs/04-security)

