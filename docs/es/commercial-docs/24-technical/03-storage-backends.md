# Infraestructura de Almacenamiento Abstraída

Matrices de almacenamiento de archivos binarios abstractas e hiperescalables que soportan a la perfección sistemas locales (Local Disk), AWS S3, Azure Blob y backends MinIO.

Las aplicaciones empresariales generan terabytes de datos binarios. SCRIPE abstrae por completo la ubicación de almacenamiento físico. Puede comenzar en un disco local durante la incubación y migrar a buckets globales de AWS S3 en producción a través de una sola cadena de configuración, sin reescribir un solo módulo.

## Backends de Almacenamiento Soportados

La plataforma inyecta dinámicamente el proveedor de almacenamiento adecuado mediante la Inyección de Dependencias según las variables de entorno.

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## Características del Subsistema de Almacenamiento

### shield Aislamiento Criptográfico de Rutas

Los archivos se agrupan (bucketed) físicamente mediante el identificador `[TenantId]`, lo que garantiza una seguridad de datos masiva.

### zap Optimización de Imágenes al Vuelo (On-The-Fly)

Comprima, redimensione y convierta automáticamente las imágenes cargadas a formatos WebP modernos.

### server Subidas Multiparte (Multi-Part Uploads)

Transmita de manera confiable archivos masivos a escala de gigabytes sin bloquear los nodos de la API ni agotar la memoria.

### building Agnosticismo de Proveedores

Cambie los paradigmas de almacenamiento de forma transparente a través de abstracciones de interfaz estrictamente estandarizadas.

## Transmisión Segura de Archivos

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## Configuración Dinámica de Proveedores

<!-- Storage Backend Configuration -->
```json
{
  "StorageSettings": {
    "Provider": "azure",
    "MaxFileSizeMB": 50,
    "AllowedExtensions": [".pdf", ".docx", ".png", ".jpg", ".xlsx"],
    "Azure": {
      "ConnectionString": "DefaultEndpointsProtocol=https;...",
      "ContainerName": "scripe-files"
    },
    "S3": {
      "AccessKey": "...",
      "SecretKey": "...",
      "BucketName": "scripe-files",
      "Region": "us-east-1"
    }
  }
}
```

## Independencia Absoluta de Proveedores

La interfaz `IStorageService` desacopla absolutamente su lógica de negocio del proveedor de la nube. Cambiar de proveedor es estrictamente una operación de configuración de infraestructura, lo que lo aísla por completo del 'vendor lock-in'.

### Step 1: 1. Desarrollo Local

Desarrolle a una velocidad vertiginosa utilizando el sistema de archivos local.

### Step 2: 2. Infraestructura de Preproducción (Staging)

Despliegue a la perfección en entornos de preproducción (staging) utilizando contenedores MinIO open-source.

### Step 3: 3. Escala Infinita en Producción

Escale de forma infinita en producción utilizando AWS S3 o Azure Blob Storage.

---

## See Also

- [Agnosticismo de Bases de Datos](../../commercial-docs/24-technical)
- [Arquitectura de Resiliencia Defensiva](../../commercial-docs/24-technical)

