---
description: How to add file upload/download capability to an entity
---

## Adding File Upload to an Entity

### 1. Backend: Add File Field to Entity

Add a string property for the file path:
```csharp
public string? LogoPath { get; set; }
```

### 2. Backend: Create Upload Endpoint

In the controller:
```csharp
[HttpPost("{id}/logo")]
[RequestSizeLimit(5_000_000)]
[PermissionRequired("my_entity.update")]
public async Task<IActionResult> UploadLogo(Guid id, IFormFile file)
{
    // Dispatch to command handler
}
```

### 3. Backend: Command Handler

1. Validate file (extension whitelist, size limits, content-type)
2. Generate unique path: `{module}/{entityId}/{guid}.{ext}`
3. Save to blob storage via `IBlobService.SaveAsync()`
4. Update entity with file path
5. Delete old file if replacing

### 4. Backend: Download Endpoint (if needed)

For secure downloads (not publicly accessible):
```csharp
[HttpGet("{id}/logo")]
public async Task<IActionResult> DownloadLogo(Guid id)
{
    var stream = await _blobService.GetAsync(entity.LogoPath);
    return File(stream, contentType, fileName);
}
```

For public files (e.g., tenant logos), use static file serving:
- Save to `wwwroot/uploads/{module}/`
- Configure `app.UseStaticFiles()` in `Program.cs`

### 5. Frontend: File Upload Component

```typescript
// In service:
async uploadLogo(id: string, file: File): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);
  await this.api.post(`/my-entities/${id}/logo`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
}
```

### 6. File Validation Rules
- Extension whitelist: `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp` (images)
- Max size: configurable per entity (default 5MB)
- Content-type must match extension
- Generate new filename (never use client filename)

### 7. Build and Verify
// turbo
```bash
nexora build all
```
