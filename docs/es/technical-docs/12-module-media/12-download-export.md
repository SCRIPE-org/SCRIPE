# Sistema de Descarga y Exportación

Descargas autenticadas y basadas en sesión con soporte Range, almacenamiento en caché ETag y prevención de salto de directorios.

## Arquitectura de Descargas

Soporta enlaces de descarga autenticados por JWT y enlaces temporales de sesión externa sin autenticación.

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

## Tokens Temporales de Descarga Segura

Generación de enlaces de acceso de corta duración para evitar filtraciones de documentos protegidos.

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

## Endpoints de Descarga

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/downloads/{*filePath}` | [Download file (supports Range headers)] | JWT | -- |
| `POST` | `/api/downloads/session` | [Create temp download URL] | JWT | -- |
| `GET` | `/api/downloads/session/{sessionId}` | [Download via session (no auth required)] | Public | -- |

## Motores de Exportación Multiformato

Generación eficiente de archivos Excel, CSV y PDF aplicando los filtros de permisos del usuario.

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

## Descargas Reanudables (Cabeceras Range)

El soporte Range permite descargas pausables (código 206) enviando byte ranges en lugar del archivo completo a la vez.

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

## Almacenamiento en Caché ETag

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

Evita transferir archivos que el cliente ya tiene descargados y sin modificar, ahorrando ancho de banda (304 Not Modified).

## Descargas basadas en Sesión

Genera una URL compartible de validez temporal (por ejemplo, 1 hora) para usuarios externos.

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
> Las sesiones expiran y no son renovables; debes crear una nueva URL de sesión si caduca.

## Prevención de Path Traversal

<!-- DownloadService.cs -->
```csharp
private string GetFullPath(string filePath)
{
    var normalizedPath = filePath.Replace("..", "").TrimStart('/', '\\');
    return Path.Combine(_settings.StoragePath ?? "uploads", normalizedPath);
}
```

Todos los nombres de archivos pasan por un saneamiento riguroso para evitar ataques de salto de directorio (..).

## Configuración de FileStream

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

- [Sistema de Subida de Archivos](../../technical-docs/12-module-media)

