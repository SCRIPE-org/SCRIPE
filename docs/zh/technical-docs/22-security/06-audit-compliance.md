# 审计与合规 (Audit & Compliance)

完整审计管道、实体跟踪、SignalR 流式推送、CSV/Excel/PDF 导出和合规功能。

完整记录每次数据修改和每次 API 请求的审计日志。

## 审计架构

审计系统由 HTTP 请求日志记录和数据库级别的实体变更拦截组成。请求元数据通过 RequestLoggingMiddleware 在主机级别异步记录，而数据库更改由 AuditableEntityInterceptor 在 SaveChanges 之前捕获。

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

## 层级租户范围和安全隔离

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

数据隔离在查询执行期间强制执行。DataScopeService 基于严格的优先级链确定管理员的有效范围：ContextTenant（通过 AES 加密标头进行穿透）、权限重写、SystemProtectedAdmin、Hierarchy（包括子租户）或 OwnTenant。后代通过物化路径在常数时间内遍历，这被翻译为索引 SQL LIKE 查询。存储库应用 AuditByTenantScopeSpec 以确保使用 'WHERE TenantId IN (...)' 进行过滤，而按记录 ID 进行的直接查询通过 GetAuditLogDetailQueryHandler 验证，以防止水平权限提升。

## 审计日志实体结构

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

## 实体变更拦截器

AuditableEntityInterceptor 挂载到 EF Core 的 SaveChangesAsync 管道中。对于每个新增、修改或删除的实体（包括软删除），它将旧值和新值捕获为 JSON，并记录执行用户和时间戳。它会跳过 AuditLog 实体本身以防止无限递归。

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

## SignalR 实时大屏流

审计日志通过 SignalR 的 AuditHub 实时推送。已连接的管理员客户端在数据修改时可立即接收到实时通知，从而支持实时监控仪表盘的展示。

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

## 审计数据导出

AuditExportService 提供多格式导出。CSV 导出使用 CsvHelper，并对所有字段强制使用双引号以防范 CSV 注入攻击（RFC 4180），同时附带 UTF-8 BOM 以前置适配 Excel。Excel 导出利用 ClosedXML 引擎生成包含三个工作表的工作簿：Executive Summary（KPI 和图表数据）、Audit Data（包含自动筛选器、冻结首行以及绿色/红色的条件格式）和 Security Analysis. PDF 导出基于 QuestPDF 引擎，针对大型数据集标记为废弃（Obsolete）以避免过高内存消耗。出于资源保护的目的，所有导出行为均限制在 10,000 行以内，并在发送前完整在内存中进行缓冲。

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

## 查询与导出 API

高性能的数据筛查查询端点，仅限授权的审计员或管理层使用。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | 分页过滤查询。 | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | 导出 CSV 数据格式。 | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | 导出 Excel 格式。 | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | 导出带水印的 PDF 文档。 | Admin + audit.export | -- |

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

## 合规功能清单

### 📝 完整可追溯

捕获 HTTP 标头、请求上下文和实体变更，确保端到端的可追溯性。

### 🔒 不可变日志

日志锁定并以只读方式存储，防止在提交后被删除或修改。

### 🏢 租户数据隔离

日志通过 TenantId 和层级租户边界进行自动隔离，防范跨租户数据泄露。

### 📊 自动保留策略清理

已配置的保留期参数指示后台服务自动定期清理过期的审计日志记录。

### 🔍 高速检索

针对 Timestamp、UserId、EventType 和 Correlation ID 进行优化的索引，支持即时搜索。

### 📡 实时推送

直接将安全性事件和数据更改推送到对应租户的 SignalR 实时大屏。

---

## See Also

- [安全概述](../../technical-docs/22-security)
- [中间件管道 (Middleware Pipeline)](../../technical-docs/22-security)
- [数据保护](../../technical-docs/22-security)

