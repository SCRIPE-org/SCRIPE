# Media Module

The Media module handles file upload, download, storage, and export functionality.

## Architecture

```
Media/
├── Media.Domain/
│   ├── Entities/         # FileRecord, FileMetadata
│   └── Interfaces/       # IFileStorageProvider
├── Media.Application/
│   ├── Commands/         # UploadFile, DeleteFile
│   └── Queries/          # GetFile, ListFiles
└── Media.Infrastructure/
    ├── Services/         # LocalStorageProvider, S3Provider
    └── Persistence/      # Repositories
```

## Components

### File Upload
- **Multi-part upload** with streaming for large files
- **Validation** — file type whitelist, max size enforcement
- **Auto-generated thumbnails** for image files
- **Virus scanning** (future-ready via `IFileScanProvider`)
- **Tenant-scoped storage** — files isolated per tenant

### File Download & Export
- **Streaming download** — efficient large file delivery
- **Export support** — CSV, Excel, PDF generation
- **Signed URLs** — time-limited download links for security
- **Content-Disposition** — proper browser download behavior

### Storage Backends
| Backend | Config Key | Description |
|---------|-----------|-------------|
| Local | `Storage:Provider=Local` | File system storage (development) |
| AWS S3 | `Storage:Provider=S3` | Amazon S3 compatible |
| Azure Blob | `Storage:Provider=AzureBlob` | Azure Blob Storage |

Configuration is in `appsettings.json`:
```json
{
  "Storage": {
    "Provider": "Local",
    "BasePath": "./uploads",
    "MaxFileSizeMB": 25,
    "AllowedExtensions": [".jpg", ".png", ".pdf", ".docx"]
  }
}
```

## Key Features

| Feature Flag | Description |
|-------------|-------------|
| `Media.Enabled` | Module access gate |
| `Media.Upload.Enabled` | File upload capability |
| `Media.Download.Enabled` | File download capability |
| `Storage.MaxFileSizeMB` | Per-file size limit (numeric) |
| `Storage.TotalStorageGB` | Total storage quota (pooled) |

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/v1/files/upload` | Upload file |
| GET | `/api/v1/files/{id}` | Download file |
| GET | `/api/v1/files/{id}/metadata` | Get file metadata |
| DELETE | `/api/v1/files/{id}` | Delete file |
| GET | `/api/v1/files` | List tenant files |
| POST | `/api/v1/exports` | Generate export |

## Related Docs
- [File Upload Feature](../../05-features/file-upload.md)
- [Download & Export](../../05-features/download-export.md)
- [Storage Backends](../../06-infrastructure/file-storage.md)
