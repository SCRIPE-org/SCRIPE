# Download & Export System

> **Source**: `DownloadService.cs` (159 lines), `DownloadsController.cs` (161 lines), `IDownloadService`, `DownloadInfoDto`
> **Depth**: Resumable downloads, session-based auth-free downloads, Range header parsing, ETag caching, path traversal prevention.

---

## Architecture

```mermaid
graph TB
    subgraph "Authenticated Downloads"
        AD[GET /api/downloads/{filePath}] --> AUTH[JWT Required]
        AUTH --> DS[DownloadService]
    end
    
    subgraph "Session Downloads"
        CS[POST /api/downloads/session] --> SID[Returns sessionId]
        SID --> SD[GET /api/downloads/session/{sessionId}]
        SD --> DS
    end
    
    DS --> CACHE[Cache: ETag check]
    DS --> RANGE[Range: partial content]
    DS --> STREAM[FileStream: 64KB buffer]
    
    CACHE -->|304 Not Modified| CLIENT
    RANGE -->|206 Partial Content| CLIENT[Client]
    STREAM -->|200 OK| CLIENT
```

## Controller Endpoints

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/downloads/{*filePath}` | GET | JWT | Download file (supports Range) |
| `/api/downloads/session` | POST | JWT | Create temp download URL |
| `/api/downloads/session/{sessionId}` | GET | None | Download via session (no auth!) |

## Resumable Downloads (Range Requests)

```csharp
// Parse Range header: "bytes=1024-2048"
private (long? Start, long? End) ParseRangeHeader(long fileSize)
{
    var range = rangeHeader.ToString(); // "bytes=1024-2048"
    var parts = range["bytes=".Length..].Split('-');
    
    long? start = string.IsNullOrEmpty(parts[0]) ? null : long.Parse(parts[0]);
    long? end = string.IsNullOrEmpty(parts[1]) ? null : long.Parse(parts[1]);

    // Handle suffix range (last N bytes): "bytes=-500" → last 500 bytes
    if (!start.HasValue && end.HasValue)
    {
        start = fileSize - end.Value;
        end = fileSize - 1;
    }

    return (start, end);
}
```

Response with Range:
```
HTTP/1.1 206 Partial Content
Content-Range: bytes 1024-2048/10240
Accept-Ranges: bytes
```

## ETag Caching

```csharp
// Generate deterministic ETag from file metadata
private static string GenerateETag(FileInfo fileInfo)
{
    var data = $"{fileInfo.FullName}|{fileInfo.Length}|{fileInfo.LastWriteTimeUtc:O}";
    var hash = MD5.HashData(System.Text.Encoding.UTF8.GetBytes(data));
    return $"\"{Convert.ToHexString(hash)}\"";
}
```

If client sends `If-None-Match` header matching current ETag → **304 Not Modified** (no body transferred).

## Session-Based Downloads

For scenarios where JWT headers can't be sent (e.g., `<a href="...">` downloads, `<iframe>` embeds):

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

The session URL requires **no authentication** — knowledge of the sessionId IS the authorization. Sessions auto-expire.

## Path Traversal Prevention

```csharp
private string GetFullPath(string filePath)
{
    var normalizedPath = filePath.Replace("..", "").TrimStart('/', '\\');
    return Path.Combine(_settings.StoragePath ?? "uploads", normalizedPath);
}
```

This prevents `../../etc/passwd` style attacks by stripping `..` sequences and leading slashes.

## FileStream Configuration

```csharp
var stream = new FileStream(
    fullPath,
    FileMode.Open,
    FileAccess.Read,
    FileShare.Read,      // Allow concurrent reads
    bufferSize: 64 * 1024, // 64KB buffer (4× default)
    useAsync: true         // Async I/O for non-blocking reads
);
```
