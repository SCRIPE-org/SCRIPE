# Auditoría y Cumplimiento

El pipeline de captura y exportación más robusto posible sobre el modelo transaccional de la empresa.

Proporciona pruebas periciales de quién hizo qué, y a qué hora precisa.

## Arquitectura de Auditoría

El sistema no depende del programador sino de Interceptores a bajo nivel del ORM.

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

## Estructura de la Entidad AuditLog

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

## Interceptor de Cambios de Entidad

Calcula los deltas del valor Viejo -> Nuevo automáticamente y lo convierte a formato JSON persistido.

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

## Transmisión (Streaming) en Tiempo Real

SignalR emite el evento al navegador del auditor milisegundos después de ocurrir el cambio en la base de datos.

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

## Capacidades de Exportación

Saca los datos fuera del sistema mediante formatos corporativos CSV y Excel, listos para la autoridad correspondiente.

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

## API de Consultas y Exportaciones

Totalmente enlazada al sistema de RBAC y filtrada mediante los límites del inquilino respectivo.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | Busca con indexación profunda y paginación rápida. | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | Generación asincrónica en formato CSV. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | Exportación empaquetada XLSX. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | Exportación legal sellada en PDF. | Admin + audit.export | -- |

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

## Características de Cumplimiento

### 📝 Trazabilidad Completa

[security.auditCompliance.fullTraceDesc]

### 🔒 Registros Inmutables

[security.auditCompliance.immutableDesc]

### 🏢 Alcance Separado por Inquilino

[security.auditCompliance.tenantScopedDesc]

### 📊 Políticas Configurables de Retención

[security.auditCompliance.retentionDesc]

### 🔍 Altamente Consultable

[security.auditCompliance.searchableDesc]

### 📡 Vigilancia en Tiempo Real

[security.auditCompliance.realtimeDesc]

---

## See Also

- [Visión General de la Seguridad](../../technical-docs/04-security)
- [Pipeline de Middleware](../../technical-docs/04-security)
- [Protección de Datos](../../technical-docs/04-security)

