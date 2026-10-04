# نظام التحميل والتصدير

تحميلات مصادق عليها، دعم استكمال التحميل (Range)، والتخزين المؤقت عبر ETag.

## بنية التحميل

دعم لروابط التحميل الدائمة (الموثقة) والمؤقتة (عبر جلسات).

**Download Architecture**

```mermaid
graph TD
    auth["GET /api/downloads/{filePath} (JWT Required)"]
    session-create["POST /api/downloads/session (Returns sessionId)"]
    session-get{{"GET /api/downloads/session/{sessionId} (No Auth)"}}
    ds(["DownloadService"])
    cache(["Cache: ETag check -> 304"])
    range(["Range: partial -> 206"])
    stream(["FileStream: 64KB buffer -> 200"])
    auth --> ds
    session-create --> session-get
    session-get --> ds
    ds --> cache
    ds --> range
    ds --> stream
```

## رموز جلسات التنزيل الموقوتة

توليد روابط تنزيل مؤقتة تنتهي بعد دقائق لمنع مشاركة الروابط مع جهات غير مخولة.

**Download Session Token Generation**

```mermaid
graph TD
    req["Request Token (POST /api/downloads/session)"]
    auth(["Verify JWT & Permissions"])
    check{{"Verify File Existence"}}
    gen(["Generate unique Session ID (GUID N)"])
    redis(["Store in Redis cache (TTL: ExpirationHours)"])
    resp(["Return sessionId to Client"])
    get["Request File (GET /api/downloads/session/{sessionId})"]
    lookup(["Fetch Session from Redis Cache"])
    stream(["Stream file to client with 64KB buffer"])
    req --> auth
    auth --> check
    check --> gen
    gen --> redis
    redis --> resp
    resp -->|"Share URL with external users"| get
    get --> lookup
    lookup -->|"If exists & not expired"| stream
```

## نقاط نهاية التحميل

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/downloads/{*filePath}` | [Download file (supports Range headers)] | JWT | -- |
| `POST` | `/api/downloads/session` | [Create temp download URL] | JWT | -- |
| `GET` | `/api/downloads/session/{sessionId}` | [Download via session (no auth required)] | Public | -- |

## محركات تصدير البيانات المتعددة

تصدير فوري وبدقة عالية لتقارير Excel وCSV وPDF مع تطبيق فلاتر الأمان والصلاحيات.

<!-- ExcelExportService.cs -->
```csharp
public Task<byte[]> GenerateExcelReportAsync(AuditExportData data, CancellationToken ct = default)
{
    using var workbook = new XLWorkbook();

    BuildSummarySheet(workbook, data);   // Sheet 1: Executive Summary & KPIs
    BuildDataSheet(workbook, data, ct);  // Sheet 2: Audit Logs Table (failures in light-red)
    BuildSecuritySheet(workbook, data);  // Sheet 3: Security Alerts & Suspicious IPs

    using var ms = new MemoryStream();
    workbook.SaveAs(ms);
    return Task.FromResult(ms.ToArray());
}
```

<!-- CsvExportService.cs -->
```csharp
public Task<byte[]> GenerateCsvAsync(AuditExportData data, CancellationToken ct = default)
{
    using var ms = new MemoryStream();
    
    // Write UTF-8 BOM first for automatic Excel double-click encoding detection
    ms.Write(Encoding.UTF8.GetPreamble());

    using var writer = new StreamWriter(ms, new UTF8Encoding(false), leaveOpen: true);
    using var csv = new CsvWriter(writer, new CsvConfiguration(CultureInfo.InvariantCulture)
    {
        HasHeaderRecord = true,
        ShouldQuote = args => true // Security: always quote fields to prevent CSV Injection
    });

    // Write header and rows...
    csv.NextRecord();
    writer.Flush();
    return Task.FromResult(ms.ToArray());
}
```

## التحميل القابل للاستكمال (Range Headers)

يمكن للعميل طلب نطاق بايتات معين من الملف.

<!-- DownloadService.cs -->
```csharp
// Parse Range header: "bytes=1024-2048"
private (long? Start, long? End) ParseRangeHeader(long fileSize)
{
    var range = rangeHeader.ToString(); // "bytes=1024-2048"
    var parts = range["bytes=".Length..].Split('-');
    
    long? start = string.IsNullOrEmpty(parts[0]) ? null : long.Parse(parts[0]);
    long? end = string.IsNullOrEmpty(parts[1]) ? null : long.Parse(parts[1]);

    // Handle suffix range (last N bytes): "bytes=-500" -> last 500 bytes
    if (!start.HasValue && end.HasValue)
    {
        start = fileSize - end.Value;
        end = fileSize - 1;
    }

    return (start, end);
}
```

<!-- Response with Range -->
```http
HTTP/1.1 206 Partial Content
Content-Range: bytes 1024-2048/10240
Accept-Ranges: bytes
```

## التخزين المؤقت ETag

<!-- DownloadService.cs -->
```csharp
// Generate deterministic ETag from file metadata
private static string GenerateETag(FileInfo fileInfo)
{
    var data = `${fileInfo.FullName}|${fileInfo.Length}|${fileInfo.LastWriteTimeUtc:O}`;
    var hash = MD5.HashData(System.Text.Encoding.UTF8.GetBytes(data));
    return $"\"{Convert.ToHexString(hash)}\"";
}
```

لتجنب إعادة نقل الملفات غير المعدلة لتوفير الباندويث.

## التحميل عبر الجلسات

يسمح بإنشاء روابط تحميل مؤقتة آمنة دون المصادقة.

<!-- DownloadService.cs -->
```csharp
public async Task<string> CreateDownloadSessionAsync(string filePath, TimeSpan? expiration, ...)
{
    var sessionId = Guid.NewGuid().ToString("N"); // 32-char hex string
    var exp = expiration ?? TimeSpan.FromHours(1);

    await _cacheService.SetAsync(
        $"download:session:{sessionId}",
        new DownloadSession(filePath, DateTime.UtcNow.Add(exp)),
        exp);

    return sessionId;
}
```

> [!WARNING]
> تنتهي جلسات التحميل بعد المدة المحددة.

## منع تجاوز المسار (Path Traversal)

<!-- DownloadService.cs -->
```csharp
private string GetFullPath(string filePath)
{
    var normalizedPath = filePath.Replace("..", "").TrimStart('/', '\\');
    return Path.Combine(_settings.StoragePath ?? "uploads", normalizedPath);
}
```

يتم تعقيم مسارات الملفات لمنع الهجمات الخبيثة خارج المجلد.

## تكوين مسار الملفات (FileStream)

<!-- DownloadService.cs -->
```csharp
var stream = new FileStream(
    fullPath,
    FileMode.Open,
    FileAccess.Read,
    FileShare.Read,      // Allow concurrent reads
    bufferSize: 64 * 1024, // 64KB buffer (4x default)
    useAsync: true         // Async I/O for non-blocking reads
);
```

---

## See Also

- [نظام رفع الملفات](../../technical-docs/12-module-media)

