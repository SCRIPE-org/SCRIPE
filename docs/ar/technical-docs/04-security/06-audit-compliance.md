# التدقيق والامتثال

قناة تدقيق كاملة، وتتبع الكيانات، وبث SignalR، وتصدير CSV/Excel/PDF، وميزات الامتثال.

يضمن النظام أن كل تعديل محفوظ في السجلات ليوافق متطلبات الامتثال القانونية.

## بنية التدقيق

يتكون نظام التدقيق من تسجيل طلبات HTTP واعتراض تعديل كيان قاعدة البيانات. يتم تسجيل بيانات الطلب بشكل غير متزامن على مستوى المضيف عبر RequestLoggingMiddleware، بينما يتم التقاط الطفرات على مستوى قاعدة البيانات بواسطة AuditableEntityInterceptor قبل SaveChanges.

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

## عزل أمان الوحدات ونطاق التدرج الهرمي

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

يتم فرض عزل البيانات ديناميكيًا عند الاستعلام. تحدد خدمة DataScopeService النطاق الفعلي للمشرف بناءً على سلسلة أولوية صارمة: ContextTenant (عبر ترويسة AES مشفرة)، وتجاوز الصلاحيات، و SystemProtectedAdmin، ونطاق الهرم (يشمل الفروع)، أو OwnTenant. يتم تتبع الفروع في وقت ثابت عبر المسارات المادية، حيث تترجم مقارنات StartsWith إلى استعلامات SQL LIKE المدعومة بالفهارس. يطبق المستودع مواصفة AuditByTenantScopeSpec لضمان العزل عبر 'WHERE TenantId IN (...)'، بينما يتم التحقق من الطلبات المباشرة بناءً على المعرف بواسطة GetAuditLogDetailQueryHandler لمنع تصعيد الامتيازات الأفقي.

## هيكل كيان سجل التدقيق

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

## معترض تغييرات الكيان

يقوم معترض AuditableEntityInterceptor بالارتباط بقناة SaveChangesAsync في EF Core. لكل كيان مضاف أو معدل أو محذوف (بما في ذلك الحذف الناعم)، يلتقط القيم القديمة والجديدة بتنسيق JSON والمستخدم الذي أجرى التغيير والطابع الزمني. يتخطى كيانات AuditLog لتجنب التكرار اللانهائي.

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

## البث عبر SignalR

يتم بث سجلات التدقيق في الوقت الفعلي عبر SignalR AuditHub. يتلقى مشرفو النظام المتصلون إشعارات فورية عند حدوث أي تغيير في البيانات، مما يتيح لوحات مراقبة حية.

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

## قدرات التصدير

يوفر AuditExportService عمليات تصدير متعددة التنسيقات. يستخدم تصدير CSV مكتبة CsvHelper مع فرض علامات الاقتباس حول جميع الحقول لمنع حقن CSV (RFC 4180) وبادئة UTF-8 BOM لـ Excel. يولد تصدير Excel دفتر عمل ClosedXML بثلاث أوراق عمل مفصلة: الملخص التنفيذي (إحصائيات/مؤشرات أداء رئيسية)، بيانات التدقيق (مع التصفية التلقائية، تجميد الصفوف العليا، وتنسيق شرطي باللون الأخضر/الأحمر)، وتحليل الأمان. يستخدم تصدير PDF محرك QuestPDF، والذي تم وضع علامة Obsolete عليه لمجموعات البيانات الكبيرة بسبب استهلاك الذاكرة. لحماية الموارد، يتم تحديد حد أقصى لجميع عمليات التصدير يبلغ 10,000 صف ويتم تحميلها في الذاكرة قبل الإرسال.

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

## واجهة برمجة تطبيقات الاستعلام والتصدير

توفر واجهة برمجة تطبيقات التدقيق إمكانيات البحث والتصفية والتصدير لسجلات التدقيق. تتطلب جميع نقاط النهاية مصادقة المسؤول وصلاحية audit.view أو audit.export.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | البحث في السجلات مع ترحيل الصفحات. | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | تصدير السجلات كملف CSV. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | تصدير كملف إكسل. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | تصدير كملف PDF. | Admin + audit.export | -- |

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

## ميزات الامتثال

### 📝 تتبع كامل

يلتقط ترويسات HTTP، وسياق الطلب، وتعديلات الكيان لضمان رؤية تتبع كاملة.

### 🔒 سجلات غير قابلة للتغيير

يتم قفل السجلات وتخزينها للقراءة فقط، مما يمنع الحذف أو التعديل بعد حفظها.

### 🏢 نطاق الوحدات

يتم عزل السجلات تلقائيًا بواسطة حدود TenantId وشجرة الفروع لمنع التسريبات.

### 📊 سياسة الاحتفاظ

فترات الاحتفاظ المحددة تقوم تلقائيًا بتطهير السجلات منتهية الصلاحية عبر عمال الخلفية.

### 🔍 قابل للبحث

الفهارس المحسنة على الطابع الزمني، ومعرف المستخدم، ونوع الحدث، ومعرف الارتباط تتيح البحث الفوري.

### 📡 في الوقت الفعلي

بث أحداث الأمان والتعديلات مباشرة إلى لوحات التحكم عبر SignalR بنطاق الوحدة.

---

## See Also

- [نظرة عامة على الأمان](../../technical-docs/04-security)
- [مسار البرمجيات الوسيطة (Middleware)](../../technical-docs/04-security)
- [حماية البيانات](../../technical-docs/04-security)

