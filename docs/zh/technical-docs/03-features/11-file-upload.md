# 文件上传系统

图片和文档的双重上传管道，支持验证、处理和基于租户的作用域存储。

## 上传架构

拆分为 ImageUploadController (图片处理、裁剪) 和 UploadsController (通用附件)。

**Upload Architecture**

```mermaid
graph TD
    img["ImageUploadController (Profile photos, logos)"]
    file["UploadsController (General files)"]
    is(["ImageService (Resize, crop, format)"])
    fs(["FileService (Validation, storage)"])
    blob(["IBlobStorage (Local / Azure / S3 / MinIO)"])
    static(["StaticFileMiddleware (Serves from storage)"])
    img --> is
    file --> fs
    is --> fs
    fs --> blob
    blob --> static
```

## 图片上传管道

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

## 文件验证规则

| Rule | Default | Configurable |
| --- | --- | --- |
| Image max size | 5 MB | FileSettings.MaxImageSize |
| Document max size | 25 MB | FileSettings.MaxDocumentSize |
| Allowed image types | JPEG, PNG, WebP, GIF | FileSettings.AllowedImageTypes |
| Allowed document types | PDF, DOCX, XLSX, CSV | FileSettings.AllowedDocumentTypes |
| Image max dimensions | 2048 × 2048 | ImageUploadOptions |

## 通用文件上传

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

## 静态文件服务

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

上传的文件通过 ASP.NET Core 的静态文件中间件提供服务。未知文件类型会返回 application/octet-stream 防止被恶意执行。

## 租户作用域存储

<!-- Storage Directory Structure -->
```text
uploads/
└── {tenant-id}/
    ├── admins/{admin-id}/profile.webp
    ├── logos/tenant-logo.png
    └── documents/{file-id}.pdf
```

---

## See Also

- [下载与导出系统](../../technical-docs/03-features)

