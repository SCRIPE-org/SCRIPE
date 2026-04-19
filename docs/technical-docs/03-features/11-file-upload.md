---
title: "File Upload System"
description: "Dual upload pipeline for images and documents with validation, processing, and tenant-scoped storage."
category: "features"
order: 11
last_updated: "2026-02-20"
---

# File Upload System

Dual upload pipeline for images and documents with validation, processing, and tenant-scoped storage.

## Upload Architecture

NEXORA has two upload paths: ImageUploadController for profile photos and logos (with resize/crop/format processing), and UploadsController for general files (documents, attachments). Both validate file types and sizes before delegating to IBlobStorage.

**Flow Description:**

- ImageUploadController (Profile photos, logos) ➔ ImageService (Resize, crop, format)
- UploadsController (General files) ➔ FileService (Validation, storage)
- ImageService (Resize, crop, format) ➔ FileService (Validation, storage)
- FileService (Validation, storage) ➔ IBlobStorage (Local / Azure / S3 / MinIO)
- IBlobStorage (Local / Azure / S3 / MinIO) ➔ StaticFileMiddleware (Serves from storage)

```mermaid
graph TD
    img["ImageUploadController (Profile photos, logos)"]
    file["UploadsController (General files)"]
    is["ImageService (Resize, crop, format)"]
    fs["FileService (Validation, storage)"]
    blob["IBlobStorage (Local / Azure / S3 / MinIO)"]
    static["StaticFileMiddleware (Serves from storage)"]
    img --> is
    file --> fs
    is --> fs
    fs --> blob
    blob --> static
```

## Image Upload Pipeline

<!-- ImageService.cs -->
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
| --- | --- | --- |
| Image max size | 5 MB | FileSettings.MaxImageSize |
| Document max size | 25 MB | FileSettings.MaxDocumentSize |
| Allowed image types | JPEG, PNG, WebP, GIF | FileSettings.AllowedImageTypes |
| Allowed document types | PDF, DOCX, XLSX, CSV | FileSettings.AllowedDocumentTypes |
| Image max dimensions | 2048 × 2048 | ImageUploadOptions |

## General File Upload

<!-- FileService.cs -->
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

<!-- Program.cs -->
```csharp
// Static file middleware for uploaded files
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(settings.StoragePath),
    RequestPath = "/uploads",
    ServeUnknownFileTypes = false,
    DefaultContentType = "application/octet-stream"
});
```

Uploaded files are served through ASP.NET Core's StaticFileMiddleware. The /uploads request path maps to the physical storage directory. Unknown file types return application/octet-stream to prevent MIME sniffing attacks.

## Tenant-Scoped Storage

<!-- Storage Directory Structure -->
```text
uploads/
└── {tenant-id}/
    ├── admins/{admin-id}/profile.webp
    ├── logos/tenant-logo.png
    └── documents/{file-id}.pdf
```

