# Sistema de Subida de Archivos

Pipeline de subida dual para imágenes y documentos con validación, procesamiento y almacenamiento vinculado al inquilino.

## Arquitectura de Subidas

El sistema separa las rutas de ImageUploadController (redimensionado, formato) de UploadsController (archivos generales, adjuntos).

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

## Carga Segmentada de Archivos Pesados

División de archivos grandes en bloques con reanudación automática ante microcortes de conexión.

**File Chunk Assembly & Processing**

```mermaid
graph TD
    init["Initialize Session (POST /api/uploads/initialize)"]
    gen(["Generate Upload ID & Temp File Path"])
    chunk["Upload Chunks (POST /api/uploads/{id}/chunk)"]
    write(["Write/Append to Temp File (FileMode.Append)"])
    complete["Complete Session (POST /api/uploads/{id}/complete)"]
    validate{{"Validate Magic Bytes & Size"}}
    save(["Save to IBlobStorage"])
    cleanup(["Clean Up Temp File"])
    init --> gen
    gen --> chunk
    chunk --> write
    write -->|"Repeat for each chunk"| chunk
    chunk -->|"All chunks uploaded"| complete
    complete --> validate
    validate --> save
    save --> cleanup
```

<!-- UploadService.cs -->
```csharp
public async Task UploadChunkAsync(string uploadId, Stream chunk, long offset, CancellationToken cancellationToken = default)
{
    if (!_sessions.TryGetValue(uploadId, out var session))
    {
        throw new InvalidOperationException($"Upload {uploadId} not found");
    }

    // Opens or appends chunk data depending on the current offset
    await using var fileStream = new FileStream(
        session.TempPath,
        offset == 0 ? FileMode.Create : FileMode.Append,
        FileAccess.Write
    );

    await chunk.CopyToAsync(fileStream, cancellationToken);
    session.UploadedBytes = fileStream.Length;
}
```

## Pipeline de Subida de Imágenes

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

## Sistemas de Almacenamiento Adaptables

Integración directa con Azure Blob Storage, AWS S3 y almacenamiento local cifrado.

| Provider | Configuration Key | Details |
| --- | --- | --- |
| Local Disk | Provider: "local" | Saves files to ContentRootPath/FileHost |
| AWS S3 | Provider: "AwsS3" | Uses AWSSDK.S3 to upload to configured bucket |
| Azure Blob | Provider: "AzureBlob" | Uses Azure.Storage.Blobs client SDK |
| MinIO | Provider: "MinIO" | S3-compatible API client configured locally |

## Reglas de Validación de Archivos

| Rule | Default | Configurable / Enforcement |
| --- | --- | --- |
| Image max size | 10 MB | FileSettings.MaxFileSizeMb |
| Document max size | 100 MB | FileSettings.MaxFileSizeMb |
| Allowed image types | JPEG, PNG, WebP, GIF | FileSettings.AllowedExtensions |
| Allowed document types | PDF, DOC, DOCX, XLS, XLSX, PPTX | FileSettings.AllowedExtensions |
| Magic-byte validation | PNG, JPEG, GIF, PDF, WebP headers | Enforced on save to prevent malicious files (S0.12) |
| SVG Sanitization | Remove script, iframe, onload, javascript: URI | Enforced for SVG/XML types (S0.11) |
| Tenant-scoped isolation | Stored in directory uploads/{tenant-id}/ | Enforced on save |

## Subida de Archivos Generales

<!-- FileService.cs -->
```csharp
public class FileService : IFileService
{
    public async Task<string> SaveFileAsync(Stream stream, string fileName, string scheme, string? preferredFileName = null, CancellationToken cancellationToken = default)
    {
        var settings = GetSettings(scheme);
        var extension = Path.GetExtension(fileName).TrimStart('.').ToLowerInvariant();

        // 1. Validate extension against whitelist
        if (settings.AllowedExtensions != null && !settings.AllowedExtensions.Contains(extension))
            throw new InvalidOperationException($"File type '{extension}' is not allowed");

        // 2. Validate size
        if (stream.Length > settings.MaxFileSizeBytes)
            throw new InvalidOperationException($"File size exceeds maximum");

        // 3. Magic-byte signature validation (S0.12)
        if (stream.CanSeek)
        {
            var originalPos = stream.Position;
            if (!ValidateMagicBytes(stream, extension))
                throw new InvalidOperationException("File content does not match declared extension.");
            stream.Position = originalPos;
        }

        // 4. Save to destination
        var uniqueFileName = preferredFileName ?? $"{Guid.NewGuid():N}.{extension}";
        if (!_blobStorageSettings.Provider.Equals("local", StringComparison.OrdinalIgnoreCase) && IsPublicScheme(scheme))
        {
            var contentType = GetContentType("." + extension);
            return await _blobStorage.UploadAsync(scheme, uniqueFileName, stream, contentType, cancellationToken);
        }

        var relativePath = Path.Combine(settings.StoragePath!, uniqueFileName);
        var absolutePath = GetAbsolutePath(relativePath);
        Directory.CreateDirectory(Path.GetDirectoryName(absolutePath)!);

        await using var fileStream = new FileStream(absolutePath, FileMode.Create);
        await stream.CopyToAsync(fileStream, cancellationToken);
        return $"{settings.RequestPath}/{uniqueFileName}";
    }
}
```

## Servicio de Archivos Estáticos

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

Los archivos estáticos usan StaticFileMiddleware devolviendo application/octet-stream para tipos desconocidos, previniendo ataques MIME-sniffing.

## Almacenamiento por Inquilino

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

- [Sistema de Descarga y Exportación](../../technical-docs/12-module-media)

