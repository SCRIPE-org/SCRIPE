# Storage Options

## Supported Storage Providers

NEXORA supports four storage backends for file and image management:

| Provider | Type | Best For |
|----------|------|----------|
| **Local** | File system | Development, single-server |
| **Azure Blob** | Cloud | Azure deployments |
| **AWS S3** | Cloud | AWS deployments |
| **MinIO** | Self-hosted | On-premise, S3-compatible |

## Features

- **Automatic provider selection** via configuration
- **Unified API** — Same upload/download code regardless of provider
- **Tenant-scoped storage** — Files isolated per tenant
- **Image processing** — Automatic resize and crop for profile images
- **Supported formats** — JPEG, PNG, WebP images; any document type
- **Size limits** — Configurable per file type

## Switching Providers

```json
{
  "BlobStorage": {
    "Provider": "Azure"
  }
}
```

No code changes required. Files are stored and retrieved through the same API.
