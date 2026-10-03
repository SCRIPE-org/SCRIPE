# Auditoría y Cumplimiento

Pipeline de auditoría completo, seguimiento de entidades, transmisión SignalR, exportación CSV/Excel/PDF y características de cumplimiento.

Un registro completo de cada modificación de datos y cada solicitud de API.

## Arquitectura de Auditoría

El sistema de auditoría consta del registro de solicitudes HTTP y la interceptación de mutaciones de entidades a nivel de base de datos. Los metadatos de la solicitud se registran de forma asíncrona en el nivel del host a través de RequestLoggingMiddleware, mientras que los cambios en la base de datos son capturados por AuditableEntityInterceptor antes de SaveChanges.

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

## Delimitación jerárquica de inquilinos e aislamiento de seguridad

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

El aislamiento de datos se aplica dinámicamente durante la ejecución de consultas. El DataScopeService determina el alcance efectivo del administrador basándose en una cadena de prioridad estricta: ContextTenant (impersonación a través de encabezados cifrados con AES), anulaciones de permisos, SystemProtectedAdmin, Hierarchy (incluyendo inquilinos secundarios) o OwnTenant. Los descendientes se recorren en tiempo constante a través de rutas materializadas, que se traducen en consultas SQL LIKE indexadas. El repositorio aplica AuditByTenantScopeSpec para asegurar el filtro 'WHERE TenantId IN (...)', mientras que las consultas directas por ID de registro son validadas por GetAuditLogDetailQueryHandler para evitar la escalación de privilegios horizontal.

## Estructura de la Entidad AuditLog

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

## Interceptor de Cambios de Entidad

El AuditableEntityInterceptor se conecta al pipeline SaveChangesAsync de EF Core. Para cada entidad agregada, modificada o eliminada (incluidas las eliminaciones lógicas), captura los valores antiguos y nuevos como JSON, el usuario que realiza el cambio y la marca de tiempo. Omite las entidades AuditLog para evitar recursividad infinita.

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

## Transmisión (Streaming) en Tiempo Real

Los registros de auditoría se transmiten en tiempo real a través del hub SignalR AuditHub. Los clientes administradores conectados reciben notificaciones instantáneas de cualquier cambio en los datos, lo que permite dashboards de monitoreo en vivo.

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

## Capacidades de Exportación

El AuditExportService proporciona exportaciones multiformato. La exportación CSV utiliza CsvHelper con comillas forzadas alrededor de todos los campos para evitar la inyección de CSV (RFC 4180) y un prefijo UTF-8 BOM para Excel. La exportación a Excel genera un libro de ClosedXML con tres hojas detalladas: Executive Summary (KPI y estadísticas), Audit Data (con filtros automáticos, cabeceras congeladas y formato condicional verde/rojo) y Security Analysis. La exportación PDF utiliza el motor de QuestPDF, el cual está marcado como Obsoleto para grandes conjuntos de datos debido al consumo de memoria. Para proteger los recursos, todas las exportaciones están limitadas a un máximo de 10,000 filas y se cargan en memoria antes de la transmisión.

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

## API de Consultas y Exportaciones

La API de auditoría ofrece funciones de búsqueda, filtrado y exportación para registros de auditoría. Todos los endpoints requieren autenticación de administrador y el permiso audit.view o audit.export.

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

Captura los encabezados HTTP, el contexto de la solicitud y las mutaciones de entidades para garantizar una trazabilidad completa.

### 🔒 Registros Inmutables

Los registros están bloqueados y se almacenan en modo de solo lectura, lo que evita eliminaciones o modificaciones después de guardarlos.

### 🏢 Alcance Separado por Inquilino

Los registros se aíslan automáticamente mediante TenantId y límites jerárquicos de inquilinos para evitar fugas de datos.

### 📊 Políticas Configurables de Retención

Los períodos de retención configurados eliminan automáticamente los registros de auditoría caducados a través de servicios en segundo plano.

### 🔍 Altamente Consultable

Los índices optimizados en Timestamp, UserId, EventType y CorrelationId permiten búsquedas instantáneas.

### 📡 Vigilancia en Tiempo Real

Transmita eventos de seguridad y mutaciones directamente a dashboards de SignalR aislados por inquilino.

---

## See Also

- [Visión General de la Seguridad](../../technical-docs/22-security)
- [Pipeline de Middleware](../../technical-docs/22-security)
- [Protección de Datos](../../technical-docs/22-security)

