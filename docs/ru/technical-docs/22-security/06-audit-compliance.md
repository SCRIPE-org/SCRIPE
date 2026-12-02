# Аудит и комплаенс (Compliance)

Полный конвейер аудита, отслеживание сущностей, вещание SignalR, экспорт CSV/Excel/PDF и функции соответствия требованиям.

Полный журнал каждого изменения данных и каждого запроса API.

## Архитектура аудита

Система аудита состоит из логирования HTTP-запросов и перехвата изменений сущностей на уровне базы данных. Метаданные запроса записываются асинхронно на уровне хоста через RequestLoggingMiddleware, а изменения базы данных фиксируются AuditableEntityInterceptor перед SaveChanges.

**Audit Log Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    middleware(["RequestLoggingMiddleware"])
    %% middleware: Synchronously captures context, awaits next, Task.Run background write
    mediator["AstraFlow Pipeline Behaviors"]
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

## Иерархическое разграничение тенантов и изоляция безопасности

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

Изоляция данных принудительно применяется динамически при выполнении запросов. DataScopeService разрешает эффективную область видимости администратора на основе строгой цепочки приоритетов: ContextTenant (детализация с шифрованием заголовков по AES), переопределения прав доступа, SystemProtectedAdmin, Hierarchy (включая дочерние тенанты) или OwnTenant. Обход дочерних элементов выполняется за константное время с помощью материализованных путей, транслируемых в индексированные SQL-запросы LIKE. Репозиторий применяет спецификацию AuditByTenantScopeSpec для обеспечения фильтра 'WHERE TenantId IN (...)', а прямые запросы по GUID записи проверяются с помощью GetAuditLogDetailQueryHandler для предотвращения горизонтального повышения привилегий.

## Структура сущности AuditLog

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

## Перехватчик изменений сущностей

AuditableEntityInterceptor подключается к конвейеру SaveChangesAsync в EF Core. Для каждой добавленной, измененной или удаленной сущности (включая логическое удаление) он фиксирует старые и новые значения в формате JSON, пользователя и метку времени. Сущности AuditLog игнорируются для предотвращения бесконечной рекурсии.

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

## Вещание через SignalR в реальном времени

Журналы аудита транслируются в реальном времени через SignalR-хаб AuditHub. Подключенные администраторы мгновенно получают уведомления об изменениях данных для интерактивных дашбордов.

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

## Возможности экспорта

AuditExportService обеспечивает экспорт логов в различных форматах. Экспорт CSV использует библиотеку CsvHelper с принудительным квотированием полей для предотвращения CSV-инъекций (RFC 4180) и префиксом UTF-8 BOM для корректного открытия в Excel. Экспорт Excel создает рабочую книгу ClosedXML с тремя вкладками: Executive Summary (сводка/KPI), Audit Data (с автофильтрами, закрепленной шапкой и условным форматированием зеленый/красный) и Security Analysis. Экспорт PDF основан на движке QuestPDF и помечен как устаревший (Obsolete) для больших объемов данных из-за высокого потребления памяти. Для защиты ресурсов все виды экспорта ограничены лимитом в 10 000 строк и буферизуются полностью в памяти перед отправкой.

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

## API запросов и экспорта

Мощная система поиска и фильтрации журналов аудита, ограниченная тенантом.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | Поиск с пагинацией. | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | Экспорт в файл CSV. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | Экспорт в Excel-таблицу. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | Экспорт в PDF-документ. | Admin + audit.export | -- |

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

## Возможности для комплаенса

### 📝 Полная трассировка

Сбор HTTP-заголовков, контекста запросов и изменений сущностей для обеспечения сквозной трассируемости.

### 🔒 Неизменяемые логи

Журналы заблокированы и хранятся в режиме только для чтения, что исключает удаление или изменение после фиксации.

### 🏢 Изоляция по тенантам

Автоматическое разграничение доступа по границам TenantId и иерархии дочерних организаций для предотвращения утечек данных.

### 📊 Политика хранения (Retention Policy)

Настроенные сроки хранения автоматически очищают устаревшие логи с помощью фоновых служб.

### 🔍 Удобный поиск

Оптимизированные индексы по меткам времени, пользователям, типам событий и Correlation ID для мгновенного поиска.

### 📡 Реальное время

Прямая трансляция событий безопасности и мутаций данных в изолированные SignalR-панели тенантов.

---

## See Also

- [Обзор безопасности](../../technical-docs/22-security)
- [Конвейер промежуточного ПО (Middleware Pipeline)](../../technical-docs/22-security)
- [Защита данных](../../technical-docs/22-security)

