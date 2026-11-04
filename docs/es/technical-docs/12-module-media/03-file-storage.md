# Almacenamiento de Archivos (Storage)

Patrón de Estrategia para rotar entre Azure, S3 de Amazon, MinIO, o un FileSystem Local.

La plataforma cambia de un proveedor de Storage a otro únicamente modificando la variable appsettings.json, sin cambios en el código de compilación.

## Arquitectura de Almacenamiento

**File Storage Architecture (Strategy Pattern)**

```mermaid
graph TD
    interface(["IFileStorageService"])
    %% interface: Abstraction interface
    local(["LocalFileStorage"])
    %% local: wwwroot/ filesystem
    azure(["AzureBlobStorage"])
    %% azure: Azure Blob Containers
    aws{{"AwsS3Storage"}}
    %% aws: AWS S3 Buckets
    minio["MinIOStorage"]
    %% minio: Self-hosted S3-compatible
    local -->|"implements"| interface
    azure -->|"implements"| interface
    aws -->|"implements"| interface
    minio -->|"implements"| interface
```

## Interfaz del Servicio IFileStorageService

<!-- IFileStorageService — Contract -->
```csharp
public interface IFileStorageService
{
    Task<string> UploadAsync(Stream stream, string fileName,
        string folder, CancellationToken ct = default);

    Task<Stream?> DownloadAsync(string path,
        CancellationToken ct = default);

    Task<bool> DeleteAsync(string path,
        CancellationToken ct = default);

    Task<bool> ExistsAsync(string path,
        CancellationToken ct = default);

    Task<FileMetadata> GetMetadataAsync(string path,
        CancellationToken ct = default);

    string GetPublicUrl(string path);
}
```

## Implementaciones de Proveedores de Almacenamiento

#### Local Storage

<!-- appsettings.json — Local -->
```json
{
  "FileStorage": {
    "Provider": "Local",
    "Local": {
      "BasePath": "wwwroot/uploads",
      "RequestPath": "/uploads",
      "MaxFileSizeMB": 10,
      "AllowedExtensions": [".jpg", ".png", ".pdf", ".docx"]
    }
  }
}
```

#### Azure Blob

<!-- appsettings.json — Azure Blob -->
```json
{
  "FileStorage": {
    "Provider": "AzureBlob",
    "AzureBlob": {
      "ConnectionString": "DefaultEndpointsProtocol=https;AccountName=...",
      "ContainerName": "scripe-uploads",
      "MaxFileSizeMB": 50,
      "EnableCDN": true,
      "CDNEndpoint": "https://cdn.scripe.dev"
    }
  }
}
```

#### AWS S3

<!-- appsettings.json — AWS S3 -->
```json
{
  "FileStorage": {
    "Provider": "AwsS3",
    "AwsS3": {
      "BucketName": "scripe-uploads",
      "Region": "us-east-1",
      "AccessKeyId": "AKIA...",
      "SecretAccessKey": "...",
      "MaxFileSizeMB": 50
    }
  }
}
```

#### MinIO

<!-- appsettings.json — MinIO (Self-Hosted) -->
```json
{
  "FileStorage": {
    "Provider": "MinIO",
    "MinIO": {
      "Endpoint": "minio.internal:9000",
      "BucketName": "scripe-uploads",
      "AccessKey": "minioadmin",
      "SecretKey": "minioadmin",
      "UseSSL": false
    }
  }
}
```

## Canalización de Subida y Procesamiento de Archivos

<!-- Upload Flow with Validation -->
```csharp
// In Controller
[HttpPost("upload")]
[RequestSizeLimit(10_000_000)] // 10 MB
public async Task<IActionResult> Upload(IFormFile file)
{
    // 1. Validate file
    var validation = _fileValidator.Validate(file);
    if (!validation.IsValid)
        return BadRequest(validation.Errors);

    // 2. Generate safe filename
    var safeFileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";

    // 3. Upload via storage service
    var path = await _storage.UploadAsync(
        file.OpenReadStream(),
        safeFileName,
        "avatars", // folder
        ct
    );

    // 4. Return public URL
    return Ok(new { url = _storage.GetPublicUrl(path) });
}
```

## Validación y Sanidad de Archivos

| Validation | Rule | Error Message |
| --- | --- | --- |
| File size | Max 10 MB (configurable) | File exceeds maximum size |
| Image dimensions | Max 4096×4096 px | Image dimensions too large |
| Extension whitelist | .jpg, .png, .gif, .webp, .pdf, .docx | File type not allowed |
| MIME type check | Verify MIME matches extension | File content doesn't match extension |
| Magic bytes | Check file header bytes | Corrupted or fake file detected |
| Filename sanitization | Remove special chars, limit length | Applied automatically |

> [!TIP]
> Los activos cargados se particionan automáticamente por ID de inquilino en contenedores aislados, garantizando un aislamiento estricto.

---

## See Also

- [API del Sistema Core de Control y Entorno (Global & Dashboard)](../../technical-docs/26-api-reference)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)
- [Protección de Datos](../../technical-docs/22-security)

