---
title: "File Storage"
description: "Strategy pattern with 4 providers (Local, Azure Blob, AWS S3, MinIO) with tenant-scoped directories."
category: "infrastructure"
order: 3
last_updated: "2026-02-20"
lang: "en"
slug: "infrastructure/file-storage"
health_score: 75
health_grade: "Good"
---

# File Storage

Strategy pattern with 4 providers (Local, Azure Blob, AWS S3, MinIO) with tenant-scoped directories.

NEXORA uses the Strategy pattern for file storage, allowing seamless switching between local filesystem, Azure Blob Storage, AWS S3, and MinIO. All storage is tenant-scoped with configurable directories.

## Storage Architecture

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

## [infrastructure.fileStorage.interfaceTitle]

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

## [infrastructure.fileStorage.providerTitle]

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
      "ContainerName": "nexora-uploads",
      "MaxFileSizeMB": 50,
      "EnableCDN": true,
      "CDNEndpoint": "https://cdn.nexora.dev"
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
      "BucketName": "nexora-uploads",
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
      "BucketName": "nexora-uploads",
      "AccessKey": "minioadmin",
      "SecretKey": "minioadmin",
      "UseSSL": false
    }
  }
}
```

## [infrastructure.fileStorage.uploadTitle]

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

## File Validation

| Validation | Rule | Error Message |
| --- | --- | --- |
| File size | Max 10 MB (configurable) | File exceeds maximum size |
| Image dimensions | Max 4096×4096 px | Image dimensions too large |
| Extension whitelist | .jpg, .png, .gif, .webp, .pdf, .docx | File type not allowed |
| MIME type check | Verify MIME matches extension | File content doesn't match extension |
| Magic bytes | Check file header bytes | Corrupted or fake file detected |
| Filename sanitization | Remove special chars, limit length | Applied automatically |

> [!TIP]
> [infrastructure.fileStorage.tenantIsolationTip]

---

## See Also

- [System API](../../technical-docs/05-api-reference)
- [Background Jobs](../../technical-docs/07-infrastructure)
- [Data Protection](../../technical-docs/04-security)

