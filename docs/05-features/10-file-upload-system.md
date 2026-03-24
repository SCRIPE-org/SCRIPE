# File Upload System

> **Source**: `FileService.cs` (16KB), `ImageService.cs`, `UploadService.cs`, `UploadsController.cs` (2KB), `ImageUploadController.cs` (5KB), `FileSettings`, `IFileService`, `IImageService`
> **Depth**: Dual upload paths, image processing pipeline, storage provider delegation, validation rules.

---

## Upload Architecture

```mermaid
graph TB
    subgraph "Entry Points"
        IMG[ImageUploadController<br/>Profile photos, logos]
        FILE[UploadsController<br/>General files]
    end

    subgraph "Processing"
        IS[ImageService<br/>Resize, crop, format]
        FS[FileService<br/>Validation, storage]
    end

    subgraph "Storage"
        BLOB[IBlobStorage<br/>Local / Azure / S3 / MinIO]
    end

    subgraph "Serving"
        STATIC[StaticFileMiddleware<br/>Serves from storage path]
    end

    IMG --> IS --> FS --> BLOB
    FILE --> FS
    BLOB --> STATIC
```

## Image Upload Pipeline

```csharp
public class ImageService : IImageService
{
    public async Task<string> UploadAsync(IFormFile file, ImageUploadOptions options)
    {
        // 1. Validate file type (JPEG, PNG, WebP)
        ValidateImageType(file);
        
        // 2. Validate file size (max configurable, default 5MB)
        ValidateFileSize(file, options.MaxSize);
        
        // 3. Read and process image
        using var image = await Image.LoadAsync(file.OpenReadStream());
        
        // 4. Resize if needed (maintains aspect ratio)
        if (image.Width > options.MaxWidth || image.Height > options.MaxHeight)
        {
            image.Mutate(x => x.Resize(new ResizeOptions
            {
                Size = new Size(options.MaxWidth, options.MaxHeight),
                Mode = ResizeMode.Max
            }));
        }
        
        // 5. Save to storage via IBlobStorage
        var path = $"{options.Folder}/{Guid.NewGuid()}.webp";
        await _blobStorage.UploadAsync(path, imageStream, "image/webp");
        
        return path;
    }
}
```

## File Validation Rules

| Rule | Default | Configurable |
|------|---------|-------------|
| **Image max size** | 5 MB | `FileSettings.MaxImageSize` |
| **Document max size** | 25 MB | `FileSettings.MaxDocumentSize` |
| **Allowed image types** | JPEG, PNG, WebP, GIF | `FileSettings.AllowedImageTypes` |
| **Allowed document types** | PDF, DOCX, XLSX, CSV | `FileSettings.AllowedDocumentTypes` |
| **Image max dimensions** | 2048 × 2048 | `ImageUploadOptions` |

## FileService (General Upload Handler)

```csharp
public class FileService : IFileService
{
    public async Task<string> UploadAsync(IFormFile file, string folder)
    {
        // 1. Validate extension against whitelist
        var ext = Path.GetExtension(file.FileName).ToLower();
        if (!_settings.AllowedExtensions.Contains(ext))
            throw new ValidationException($"File type {ext} not allowed");

        // 2. Generate safe filename (GUID prevents collisions / path traversal)
        var safeFileName = $"{Guid.NewGuid()}{ext}";
        var path = Path.Combine(folder, safeFileName);

        // 3. Delegate to blob storage
        await _blobStorage.UploadAsync(path, file.OpenReadStream(), file.ContentType);
        
        return path;
    }
}
```

## Static File Serving

Uploaded files are served via ASP.NET Core static file middleware:

```csharp
// Program.cs
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(settings.StoragePath),
    RequestPath = "/uploads",
    ServeUnknownFileTypes = false,
    DefaultContentType = "application/octet-stream"
});
```

Files served at: `https://nexora.com/uploads/{tenant-id}/admins/{id}/profile.jpg`

## Tenant-Scoped Storage

All uploads are stored under the tenant's directory:

```
uploads/
└── {tenant-id}/
    ├── admins/{admin-id}/profile.webp
    ├── logos/tenant-logo.png
    └── documents/{file-id}.pdf
```
