---
title: "Download & Export System"
description: "Authenticated and session-based downloads with Range support, ETag caching, and path traversal prevention."
category: "features"
order: 12
last_updated: "2026-02-20"
---

# Download & Export System

Authenticated and session-based downloads with Range support, ETag caching, and path traversal prevention.

## Download Architecture

The Download System supports two modes: authenticated downloads (JWT required) and session-based downloads (temporary URL, no auth). Both support resumable downloads via HTTP Range headers and cache validation via ETags.

**Flow Description:**

- GET /api/downloads/{filePath} (JWT Required) ➔ DownloadService
- POST /api/downloads/session (Returns sessionId) ➔ GET /api/downloads/session/{sessionId} (No Auth)
- GET /api/downloads/session/{sessionId} (No Auth) ➔ DownloadService
- DownloadService ➔ Cache: ETag check †’ 304
- DownloadService ➔ Range: partial †’ 206
- DownloadService ➔ FileStream: 64KB buffer †’ 200

```mermaid
graph TD
    auth["GET /api/downloads/{filePath} (JWT Required)"]
    session-create["POST /api/downloads/session (Returns sessionId)"]
    session-get["GET /api/downloads/session/{sessionId} (No Auth)"]
    ds["DownloadService"]
    cache["Cache: ETag check †’ 304"]
    range["Range: partial †’ 206"]
    stream["FileStream: 64KB buffer †’ 200"]
    auth --> ds
    session-create --> session-get
    session-get --> ds
    ds --> cache
    ds --> range
    ds --> stream
```

## Download Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/downloads/{*filePath}` | Download file (supports Range headers) | Public | `None` |
| `POST` | `/api/downloads/session` | Create temp download URL | Public | `None` |
| `GET` | `/api/downloads/session/{sessionId}` | Download via session (no auth required) | Public | `None` |

## Resumable Downloads (Range Headers)

The system supports HTTP Range headers for resumable downloads. Clients can request specific byte ranges (e.g., bytes=1024-2048) and receive partial content with a 206 status code.

<!-- DownloadService.cs -->
```csharp
// Parse Range header: "bytes=1024-2048"
private (long? Start, long? End) ParseRangeHeader(long fileSize)
{
    var range = rangeHeader.ToString(); // "bytes=1024-2048"
    var parts = range["bytes=".Length..].Split('-');
    
    long? start = string.IsNullOrEmpty(parts[0]) ? null : long.Parse(parts[0]);
    long? end = string.IsNullOrEmpty(parts[1]) ? null : long.Parse(parts[1]);

    // Handle suffix range (last N bytes): "bytes=-500" †’ last 500 bytes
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

## ETag Caching

<!-- DownloadService.cs -->
```csharp
// Generate deterministic ETag from file metadata
private static string GenerateETag(FileInfo fileInfo)
{
    var data = $"{fileInfo.FullName}|{fileInfo.Length}|{fileInfo.LastWriteTimeUtc:O}";
    var hash = MD5.HashData(System.Text.Encoding.UTF8.GetBytes(data));
    return $"\"{Convert.ToHexString(hash)}\"";
}
```

ETags are generated from file path, size, and last modified time. When a client sends If-None-Match with a matching ETag, the server returns 304 Not Modified without transferring the file, saving bandwidth.

## Session-Based Downloads

Session-based downloads allow sharing temporary download URLs without requiring authentication. A session is created with an expiration time, and the URL can be shared with external users.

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
> Download sessions expire after the configured duration (default: 1 hour). After expiration, the session URL returns 404. Sessions cannot be renewed  create a new session instead.

## Path Traversal Prevention

<!-- DownloadService.cs -->
```csharp
private string GetFullPath(string filePath)
{
    var normalizedPath = filePath.Replace("..", "").TrimStart('/', '\\');
    return Path.Combine(_settings.StoragePath ?? "uploads", normalizedPath);
}
```

All file paths are sanitized by removing '..' sequences and normalizing slashes. The resolved path is validated to ensure it stays within the configured storage directory, preventing directory traversal attacks.

## FileStream Configuration

<!-- DownloadService.cs -->
```csharp
var stream = new FileStream(
    fullPath,
    FileMode.Open,
    FileAccess.Read,
    FileShare.Read,      // Allow concurrent reads
    bufferSize: 64 * 1024, // 64KB buffer (4Ã— default)
    useAsync: true         // Async I/O for non-blocking reads
);
```

