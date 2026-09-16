# 下载与导出系统

认证下载与基于会话的下载，支持 Range 断点续传、ETag 缓存及目录穿越防御。

## 下载架构

支持两种模式：需要 JWT 的认证下载，和生成临时无认证 URL 的会话下载。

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

## [features.downloadExport.sessionTokenTitle]

[features.downloadExport.sessionTokenIntro]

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

## 下载端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/downloads/{*filePath}` | [Download file (supports Range headers)] | JWT | -- |
| `POST` | `/api/downloads/session` | [Create temp download URL] | JWT | -- |
| `GET` | `/api/downloads/session/{sessionId}` | [Download via session (no auth required)] | Public | -- |

## [features.downloadExport.exportEnginesTitle]

[features.downloadExport.exportEnginesIntro]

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

## 可恢复下载 (Range Headers)

客户端可请求文件的特定字节范围，服务器返回 206 Partial Content。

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

## ETag 缓存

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

通过比对 ETag 避免重复传输相同的文件，节省带宽资源 (返回 304 Not Modified)。

## 基于会话 (Session) 的下载

为需要分享的外部人员生成具有过期时间的临时下载链接。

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
> 下载会话一旦过期将返回 404，无法延期，只能创建新会话。

## 目录穿越防御

<!-- DownloadService.cs -->
```csharp
private string GetFullPath(string filePath)
{
    var normalizedPath = filePath.Replace("..", "").TrimStart('/', '\\');
    return Path.Combine(_settings.StoragePath ?? "uploads", normalizedPath);
}
```

过滤 '..' 序列，验证解析路径是否被限制在规定的存储目录范围内。

## 文件流配置 (FileStream)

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

- [文件上传系统](../../technical-docs/03-features)

