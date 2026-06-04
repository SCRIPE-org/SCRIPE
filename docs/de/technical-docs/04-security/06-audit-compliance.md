# Audit & Compliance

Interceptors, Entity-Tracking, SignalR-Streaming und Export.

Ein lückenloses Protokoll jeder Datenänderung und API-Anfrage.

## Audit-Architektur

Drei Schichten: Interceptors, SCRIPE mediator-Behavior, Middleware.

**Audit Log Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    logging(["RequestLoggingMiddleware"])
    %% logging: Logs method, path, duration, user
    interceptor{{"AuditableEntityInterceptor"}}
    %% interceptor: Captures entity changes (before/after)
    behavior(["AuditBehavior (AstraFlow mediator)"])
    %% behavior: Business-level audit events
    service(["IAuditService"])
    db(["AuditLog Table"])
    hub(["AuditHub (SignalR)"])
    %% hub: Real-time streaming to dashboard
    req --> logging
    logging --> service
    interceptor --> service
    behavior --> service
    service -->|"persist"| db
    service -->|"broadcast"| hub
```

## AuditLog Entitäts-Struktur

<!-- AuditLog Entity — Database Schema -->
```csharp
/// <summary>
/// Represents a single audit log entry in the database.
/// Captures WHO did WHAT to WHICH entity, WHEN, and from WHERE.
/// </summary>
public class AuditLog : Entity<Guid>
{
    public string UserId { get; set; }        // Who performed the action
    public string? UserName { get; set; }      // Display name
    public string Action { get; set; }         // CRUD operation type
    public string EntityName { get; set; }     // Entity type (Admin, User, etc.)
    public string? EntityId { get; set; }      // ID of affected entity
    public string? OldValues { get; set; }     // JSON: values before change
    public string? NewValues { get; set; }     // JSON: values after change
    public string? AffectedColumns { get; set; } // JSON: list of changed columns
    public string? IpAddress { get; set; }     // Client IP
    public string? UserAgent { get; set; }     // Browser/client info
    public DateTime Timestamp { get; set; }    // UTC timestamp
    public Guid? TenantId { get; set; }        // Tenant scope
    public string? CorrelationId { get; set; } // Request correlation ID
    public int? StatusCode { get; set; }       // HTTP status code
    public long? Duration { get; set; }        // Request duration (ms)
    public string? RequestPath { get; set; }   // API endpoint path
    public string? RequestMethod { get; set; } // HTTP method
}
```

| Field | Type | Indexed | Purpose |
| --- | --- | --- | --- |
| UserId | string | ✅ | Quick lookup by user |
| Action | string | ✅ | Filter by CRUD type |
| EntityName | string | ✅ | Filter by entity type |
| Timestamp | DateTime | ✅ | Date range queries |
| TenantId | Guid? | ✅ | Tenant isolation |
| CorrelationId | string? | ✅ | Distributed tracing |
| OldValues | string? (JSON) | — | Change tracking |
| NewValues | string? (JSON) | — | Change tracking |

## Entity Change Interceptor

Fängt Added, Modified, Deleted ab und serialisiert sie als JSON.

<!-- AuditableEntityInterceptor — Change Tracking -->
<!-- highlight lines: 13, 17, 18, 19, 20, 33, 34, 35, 36, 37, 38 -->
```csharp
/// <summary>
/// EF Core interceptor that captures entity changes before SaveChanges.
/// For each Modified or Deleted entity, records old/new values.
/// </summary>
public class AuditableEntityInterceptor : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData, InterceptionResult<int> result, CancellationToken ct)
    {
        var context = eventData.Context!;
        var auditEntries = new List<AuditEntry>();

        foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Unchanged) continue;

            var auditEntry = new AuditEntry
            {
                EntityName = entry.Entity.GetType().Name,
                EntityId = entry.Property("Id").CurrentValue?.ToString(),
                Action = entry.State.ToString(), // Added, Modified, Deleted
                UserId = _currentUser.GetUserId(),
                Timestamp = DateTime.UtcNow,
            };

            foreach (var property in entry.Properties)
            {
                if (entry.State == EntityState.Added)
                {
                    auditEntry.NewValues[property.Metadata.Name]
                        = property.CurrentValue;
                }
                else if (entry.State == EntityState.Modified && property.IsModified)
                {
                    auditEntry.OldValues[property.Metadata.Name]
                        = property.OriginalValue;
                    auditEntry.NewValues[property.Metadata.Name]
                        = property.CurrentValue;
                    auditEntry.AffectedColumns.Add(property.Metadata.Name);
                }
                else if (entry.State == EntityState.Deleted)
                {
                    auditEntry.OldValues[property.Metadata.Name]
                        = property.OriginalValue;
                }
            }

            auditEntries.Add(auditEntry);
        }

        // Save audit entries via IAuditService
        _auditService.EnqueueAsync(auditEntries);

        return base.SavingChangesAsync(eventData, result, ct);
    }
}
```

## Echtzeit SignalR-Streaming

Verbindungen zu AuditHub ermöglichen Live-Dashboards.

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

Unterstützt CSV, Excel und PDF gefiltert nach Mandant.

| Export Format | Service | Features |
| --- | --- | --- |
| CSV | CsvExportService | Lightweight, spreadsheet-compatible, UTF-8 BOM for Excel |
| Excel (.xlsx) | ExcelExportService | Formatted headers, auto-width columns, color-coded rows |
| PDF | PdfExportService | Branded header, summary stats, pagination, A4 landscape |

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

Vollständige Such- und Filter-API für Audit-Einträge.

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

[security.auditCompliance.fullTraceDesc]

### 🔒 Unveränderliche Logs

[security.auditCompliance.immutableDesc]

### 🏢 Mandantenbezogen (Tenant Scoped)

[security.auditCompliance.tenantScopedDesc]

### 📊 Aufbewahrungsrichtlinie

[security.auditCompliance.retentionDesc]

### 🔍 Durchsuchbar

[security.auditCompliance.searchableDesc]

### 📡 In Echtzeit

[security.auditCompliance.realtimeDesc]

---

## See Also

- [Sicherheitsübersicht](../../technical-docs/04-security)
- [Middleware-Pipeline](../../technical-docs/04-security)
- [Datenschutz (Data Protection)](../../technical-docs/04-security)

