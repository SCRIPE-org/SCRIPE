# Abstrahierte Speicherinfrastruktur

Abstrahierte, hyperskalierbare binäre Speicherarrays, die nahtlos Local Disk, AWS S3, Azure Blob und MinIO-Backends unterstützen.

Unternehmensanwendungen generieren Terabytes an Binärdaten. SCRIPE abstrahiert den physischen Speicherort vollständig. Sie können während der Inkubation auf der lokalen Festplatte beginnen und in der Produktion mit einem einzigen Konfigurationsstring in globale AWS S3-Buckets migrieren, ohne ein einziges Modul neu schreiben zu müssen.

## Unterstützte Storage Backends

Die Plattform injiziert den entsprechenden Speicheranbieter dynamisch über Dependency Injection basierend auf Umgebungsvariablen.

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## Speichersubsystem-Funktionen

### shield Kryptographische Pfadisolierung

Dateien werden physisch nach `[TenantId]` gruppiert (bucketed), was eine massive Datensicherheit garantiert.

### zap On-The-Fly Bildoptimierung

Hochgeladene Bilder automatisch komprimieren, in der Größe ändern und in moderne WebP-Formate konvertieren.

### server Multi-Part-Uploads

Streamen Sie zuverlässig massive Dateien im Gigabyte-Maßstab, ohne API-Nodes abstürzen zu lassen oder den Speicher zu erschöpfen.

### building Provider-Agnostizismus

Wechseln Sie Speicherparadigmen nahtlos über strikt standardisierte Schnittstellenabstraktionen.

## Sichere Dateiübertragung

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## Dynamische Provider-Konfiguration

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

## Absolute Herstellerunabhängigkeit

Die Schnittstelle `IStorageService` entkoppelt Ihre Geschäftslogik absolut vom Cloud-Anbieter. Der Wechsel von Anbietern ist streng genommen eine Infrastruktur-Konfigurationsoperation, die Sie vollständig vor Vendor-Lock-in schützt.

### Step 1: 1. Lokale Entwicklung

Entwickeln Sie in rasender Geschwindigkeit mit dem lokalen Dateisystem.

### Step 2: 2. Staging-Infrastruktur

Stellen Sie nahtlos in der Staging-Umgebung mithilfe von Open-Source-MinIO-Containern bereit.

### Step 3: 3. Unendliche Produktionsskalierung

Skalieren Sie unendlich in der Produktion mit AWS S3 oder Azure Blob Storage.

---

## See Also

- [Datenbank-Agnostizismus](../../commercial-docs/24-technical)
- [Defensive Resilience-Architektur](../../commercial-docs/24-technical)

