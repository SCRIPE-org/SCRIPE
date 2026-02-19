# Storage Options

> Unified blob storage API supporting four providers — switch without code changes.

---

## Storage Providers

| Provider | Use Case | Cost | Region Support |
|----------|----------|------|---------------|
| **Local FileSystem** | Development, on-premise | Free | On-premise only |
| **Azure Blob Storage** | Azure cloud deployments | Pay per GB | Global (60+ regions) |
| **AWS S3** | AWS cloud deployments | Pay per GB | Global (30+ regions) |
| **MinIO** | Self-hosted S3-compatible | Free (open-source) | On-premise / any cloud |

## Unified API

All providers implement the same `IBlobStorage` interface:

```csharp
public interface IBlobStorage
{
    Task<string> UploadAsync(string path, Stream content, string contentType);
    Task<Stream> DownloadAsync(string path);
    Task DeleteAsync(string path);
    Task<bool> ExistsAsync(string path);
    Task<BlobInfo> GetInfoAsync(string path);
}
```

Application code calls `IBlobStorage` — never talks to a specific provider directly.

## Configuration

```json
// Local FileSystem (development)
{
  "BlobStorage": {
    "Provider": "Local",
    "BasePath": "./uploads",
    "MaxFileSize": 30000000
  }
}

// Azure Blob Storage (production)
{
  "BlobStorage": {
    "Provider": "Azure",
    "ConnectionString": "DefaultEndpointsProtocol=https;AccountName=...",
    "ContainerName": "nexora-uploads"
  }
}

// AWS S3
{
  "BlobStorage": {
    "Provider": "S3",
    "BucketName": "nexora-uploads",
    "Region": "us-east-1",
    "AccessKey": "...",
    "SecretKey": "..."
  }
}

// MinIO (S3-compatible)
{
  "BlobStorage": {
    "Provider": "MinIO",
    "Endpoint": "minio.internal:9000",
    "BucketName": "nexora-uploads",
    "AccessKey": "...",
    "SecretKey": "..."
  }
}
```

## File Organization

```
uploads/
├── tenants/
│   └── {tenant-id}/
│       ├── logos/
│       │   └── logo.png
│       └── documents/
│           └── report-2024.pdf
├── admins/
│   └── {admin-id}/
│       └── profile/
│           └── avatar.jpg
└── temp/
    └── {session-id}/
        └── export.xlsx
```

## Image Processing Pipeline

Uploaded images are automatically processed:

| Step | Operation | Detail |
|------|-----------|--------|
| 1 | **Validate format** | Only JPEG, PNG, WebP, GIF, BMP allowed |
| 2 | **Check file size** | Max 10MB (configurable) |
| 3 | **Scan content** | Verify magic bytes match declared format |
| 4 | **Resize** | Max 2048×2048 pixels |
| 5 | **Compress** | Lossy compression (quality 85%) |
| 6 | **Convert** | Convert to WebP for optimized serving |
| 7 | **Upload** | Store via IBlobStorage provider |

## Serving Strategy

| Storage Provider | Serving Method |
|-----------------|---------------|
| **Local** | ASP.NET Core `UseStaticFiles` middleware |
| **Azure** | Azure CDN or direct blob URL |
| **S3** | CloudFront CDN or presigned URL |
| **MinIO** | Nginx reverse proxy or presigned URL |
