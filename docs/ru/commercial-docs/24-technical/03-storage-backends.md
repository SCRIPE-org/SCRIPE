# Абстрагированная инфраструктура хранилищ

Абстрагированные, гипермасштабируемые бинарные массивы хранения, бесшовно поддерживающие бэкенды Local Disk, AWS S3, Azure Blob и MinIO.

Enterprise-приложения генерируют терабайты бинарных данных. SCRIPE полностью абстрагирует физическое место хранения. Вы можете начать с локального диска (Local Disk) на этапе инкубации и мигрировать на глобальные корзины (buckets) AWS S3 в продакшене с помощью одной строки конфигурации, не переписывая ни единого модуля.

## Поддерживаемые бэкенды хранения

Платформа динамически инжектит соответствующего storage-провайдера через Dependency Injection на основе переменных окружения (environment variables).

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## Фичи подсистемы хранения

### shield Криптографическая изоляция путей (Path Isolation)

Файлы физически распределяются по корзинам (bucketed) на основе `[TenantId]`, что гарантирует массивную безопасность данных.

### zap Оптимизация изображений на лету (On-The-Fly)

Автоматически сжимайте, изменяйте размер и конвертируйте загруженные изображения в современные WebP-форматы.

### server Многокомпонентные загрузки (Multi-Part Uploads)

Надежно стримьте огромные файлы гигабайтного размера без краша API-узлов (nodes) и без исчерпания памяти.

### building Агностичность провайдеров

Плавно переключайте парадигмы хранения через строго стандартизированные абстракции интерфейсов.

## Безопасная передача файлов

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## Динамическая настройка провайдеров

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

## Абсолютная независимость от вендора

Интерфейс `IStorageService` абсолютно отвязывает вашу бизнес-логику от облачного провайдера. Смена вендора — это строго инфраструктурная операция конфигурации, полностью изолирующая вас от vendor lock-in.

### Step 1: 1. Локальная разработка

Разрабатывайте с ошеломляющей скоростью, используя локальную файловую систему.

### Step 2: 2. Staging инфраструктура

Бесшовно развертывайте на staging, используя open-source контейнеры MinIO.

### Step 3: 3. Бесконечный масштаб в Production

Бесконечно масштабируйтесь в продакшене, используя AWS S3 или Azure Blob Storage.

---

## See Also

- [Агностичность баз данных](../../commercial-docs/24-technical)
- [Архитектура оборонительной отказоустойчивости (Resilience)](../../commercial-docs/24-technical)

