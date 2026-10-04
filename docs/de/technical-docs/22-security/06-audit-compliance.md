# Audit & Compliance

Vollständige Audit-Pipeline, Entitätsverfolgung, SignalR-Streaming, CSV/Excel/PDF-Export und Compliance-Funktionen.

Ein lückenloses Protokoll jeder Datenänderung und API-Anfrage.

## Audit-Architektur

Das Audit-System besteht aus der HTTP-Anforderungsprotokollierung und dem Abfangen von Entitätsänderungen auf Datenbankebene. Anforderungsmetadaten werden asynchron auf Host-Ebene über die RequestLoggingMiddleware protokolliert, während Änderungen auf Datenbankebene durch den AuditableEntityInterceptor vor SaveChanges erfasst werden.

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

## Hierarchische Mandantenabgrenzung und Sicherheitsisolation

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

Die Datenisolation wird dynamisch bei der Abfrageausführung erzwungen. Der DataScopeService ermittelt den effektiven Bereich des Administrators basierend auf einer strikten Prioritätskette: ContextTenant (Drilldown über AES-verschlüsselte Kontext-Header), Berechtigungs-Overrides, SystemProtectedAdmin, Hierarchy (einschließlich Unterkunden) oder OwnTenant. Nachkommen werden in konstanter Zeit über materialisierte Pfade durchlaufen, wobei Starts-With-Abfragen in indexierte SQL-LIKE-Befehle übersetzt werden. Das Repository wendet AuditByTenantScopeSpec an, um die Filterung per 'WHERE TenantId IN (...)' sicherzustellen, während direkte GUID-Abfragen durch GetAuditLogDetailQueryHandler validiert werden, um horizontale Rechteausweitung zu verhindern.

## AuditLog Entitäts-Struktur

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

## Entity Change Interceptor

Der AuditableEntityInterceptor klinkt sich in die SaveChangesAsync-Pipeline von EF Core ein. Für jede hinzugefügte, geänderte oder gelöschte Entität (einschließlich Soft Deletes) erfasst er die alten und neuen Werte als JSON, den ausführenden Benutzer und den Zeitstempel. AuditLog-Entitäten werden übersprungen, um unendliche Rekursionen zu verhindern.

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

## Echtzeit SignalR-Streaming

Audit-Logs werden in Echtzeit über den SignalR AuditHub übertragen. Verbundene Admin-Clients erhalten sofortige Benachrichtigungen bei Datenänderungen, was Live-Überwachungs-Dashboards ermöglicht.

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

## Exportfunktionen

Der AuditExportService bietet Exporte in mehreren Formaten. Der CSV-Export nutzt CsvHelper mit erzwungenen Anführungszeichen (RFC 4180) zur Vermeidung von CSV-Injektionen und fügt ein UTF-8-BOM für Excel hinzu. Der Excel-Export generiert eine ClosedXML-Arbeitsmappe mit drei Tabellenblättern: Executive Summary (KPIs und Statistiken), Audit Data (mit Auto-Filtern, fixierten Kopfzeilen und bedingter Formatierung in Grün/Rot) sowie Security Analysis. Der PDF-Export basiert auf QuestPDF und ist für große Datenmengen als veraltet (Obsolete) markiert. Zum Schutz der Systemressourcen sind alle Exporte auf 10.000 Zeilen begrenzt und werden vor der Übertragung vollständig im Arbeitsspeicher gepuffert.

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

## Abfrage- & Export-API

Die Audit-API bietet Such-, Filter- und Exportfunktionen für Audit-Logs. Alle Endpunkte erfordern eine Admin-Authentifizierung sowie die Berechtigung audit.view oder audit.export.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | Audit-Logs durchsuchen. | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | Audit-Logs als CSV exportieren. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | Als Excel-Tabelle exportieren. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | Als PDF-Dokument exportieren. | Admin + audit.export | -- |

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

## Compliance-Funktionen

### 📝 Lückenlose Nachverfolgbarkeit

Erfasst HTTP-Header, Anforderungskontext und Entitätsänderungen, um eine vollständige Nachverfolgbarkeit zu gewährleisten.

### 🔒 Unveränderliche Logs

Protokolle sind gesperrt und schreibgeschützt gespeichert, um Löschungen oder Änderungen nach dem Speichern zu verhindern.

### 🏢 Mandantenbezogen (Tenant Scoped)

Protokolle werden automatisch durch TenantId- und Mandantenhierarchie-Grenzen isoliert, um Datenlecks zu verhindern.

### 📊 Aufbewahrungsrichtlinie

Konfigurierte Aufbewahrungsfristen löschen abgelaufene Audit-Logs automatisch über Hintergrunddienste.

### 🔍 Durchsuchbar

Optimierte Indizes auf Timestamp, UserId, EventType und CorrelationId ermöglichen eine sofortige Suche.

### 📡 In Echtzeit

Streamen Sie Sicherheitsereignisse und Mutationen direkt an mandantenspezifische SignalR-Dashboards.

---

## See Also

- [Sicherheitsübersicht](../../technical-docs/22-security)
- [Middleware-Pipeline](../../technical-docs/22-security)
- [Datenschutz (Data Protection)](../../technical-docs/22-security)

