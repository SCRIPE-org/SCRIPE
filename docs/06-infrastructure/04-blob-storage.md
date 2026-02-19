# Blob Storage Providers

> **Source**: `LocalBlobStorage.cs`, `AzureBlobStorage.cs`, `AwsS3BlobStorage.cs`, `MinIOBlobStorage.cs`, `IBlobStorage` interface, `BlobStorageSettings`
> **Depth**: Provider implementations, configuration patterns, path structure, error handling.

---

## Provider Architecture

```mermaid
graph TB
    SVC[FileService / ImageService] --> IBS[IBlobStorage Interface]
    
    IBS -.-> LOCAL[LocalBlobStorage<br/>File system]
    IBS -.-> AZURE[AzureBlobStorage<br/>Azure Blob Containers]
    IBS -.-> S3[AwsS3BlobStorage<br/>S3 Buckets]
    IBS -.-> MINIO[MinIOBlobStorage<br/>S3-compatible self-hosted]
    
    style IBS fill:#f9f,stroke:#333
```

## IBlobStorage Interface

```csharp
public interface IBlobStorage
{
    Task<string> UploadAsync(string path, Stream content, string contentType, CancellationToken ct);
    Task<Stream?> DownloadAsync(string path, CancellationToken ct);
    Task DeleteAsync(string path, CancellationToken ct);
    Task<bool> ExistsAsync(string path, CancellationToken ct);
    Task<BlobInfo?> GetInfoAsync(string path, CancellationToken ct);
}
```

## Provider Comparison

| Feature | Local | Azure Blob | AWS S3 | MinIO |
|---------|-------|-----------|--------|-------|
| **Infrastructure** | None | Azure subscription | AWS account | Docker container |
| **Durability** | Disk dependent | 99.999999999% (11 nines) | 99.999999999% | Self-managed |
| **Scalability** | Single server | Unlimited | Unlimited | Self-managed |
| **Cost** | Disk cost only | Pay per GB + operations | Pay per GB + operations | Self-hosted |
| **Best For** | Development | Azure deployments | AWS deployments | On-premise, S3-compatible |
| **CDN Support** | Nginx/IIS | Azure CDN | CloudFront | Self-configured |
| **Backup** | Manual | Built-in | Built-in | Manual |

## Storage Path Structure

All providers use the same path conventions:

```
{tenant-id}/
├── admins/
│   └── {admin-id}/
│       └── profile.jpg
├── users/
│   └── {user-id}/
│       └── avatar.png
├── logos/
│   └── tenant-logo.png
└── exports/
    └── report-2024-01-15.xlsx
```

## Configuration

```json
// appsettings.json
{
  "BlobStorage": {
    "Provider": "Azure",  // "Local" | "Azure" | "S3" | "MinIO"
    
    // Local provider
    "LocalPath": "./uploads",
    
    // Azure provider
    "AzureConnectionString": "DefaultEndpointsProtocol=https;...",
    "AzureContainerName": "nexora-files",
    
    // S3 provider
    "AwsAccessKey": "AKIA...",
    "AwsSecretKey": "...",
    "AwsRegion": "us-east-1",
    "AwsBucketName": "nexora-files",
    
    // MinIO provider (S3-compatible)
    "MinIOEndpoint": "localhost:9000",
    "MinIOAccessKey": "minioadmin",
    "MinIOSecretKey": "minioadmin",
    "MinIOBucketName": "nexora-files",
    "MinIOUseSSL": false
  }
}
```

## DI Registration

```csharp
// Registered based on Provider setting
services.AddSingleton<IBlobStorage>(sp =>
{
    return settings.Provider switch
    {
        "Azure" => new AzureBlobStorage(settings.AzureConnectionString, ...),
        "S3"    => new AwsS3BlobStorage(settings.AwsAccessKey, ...),
        "MinIO" => new MinIOBlobStorage(settings.MinIOEndpoint, ...),
        _       => new LocalBlobStorage(settings.LocalPath)
    };
});
```

Switching providers requires only changing `"Provider"` in configuration — no code changes.
