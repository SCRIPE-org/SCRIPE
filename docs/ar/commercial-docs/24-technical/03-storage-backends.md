# بنية تحتية مجردة للتخزين (Abstracted Storage)

مصفوفات تخزين ثنائية مجردة (Abstracted) وعالية التوسع تدعم بسلاسة الأقراص المحلية، و AWS S3، و Azure Blob، وخلفيات MinIO.

تولد تطبيقات المؤسسات تيرابايت من البيانات الثنائية (Binary Data). تقوم SCRIPE بتجريد موقع التخزين المادي تماماً. يمكنك البدء على القرص المحلي (Local Disk) أثناء فترة الاحتضان والانتقال إلى دلاء AWS S3 العالمية في الإنتاج عبر سلسلة تكوين واحدة، دون إعادة كتابة وحدة واحدة.

## خلفيات التخزين المدعومة

تحقن المنصة ديناميكياً مزود التخزين المناسب عبر حقن التبعية (DI) بناءً على متغيرات البيئة.

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## ميزات النظام الفرعي للتخزين

### shield عزل مسار تشفيري (Cryptographic Path Isolation)

تُجمع الملفات (Bucketed) مادياً بواسطة `[TenantId]`، مما يضمن أماناً هائلاً للبيانات.

### zap تحسين الصور بسرعة أثناء الطيران (On-The-Fly)

ضغط وتغيير حجم وتحويل الصور المرفوعة تلقائياً إلى تنسيقات WebP الحديثة.

### server رفع متعدد الأجزاء (Multi-Part Uploads)

بث ملفات ضخمة بحجم جيجابايت بشكل موثوق دون التسبب في انهيار عقد (Nodes) واجهة برمجة التطبيقات أو استنفاد الذاكرة.

### building حيادية المزودين (Provider Agnosticism)

قم بتبديل نماذج التخزين بسلاسة عبر تجريدات (Abstractions) واجهات موحدة بصرامة.

## نقل آمن للملفات

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## تكوين ديناميكي للمزودين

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

## استقلال مطلق عن البائعين

واجهة `IStorageService` تفصل منطق الأعمال الخاص بك تماماً عن المزود السحابي (Cloud provider). تغيير البائعين هو مجرد عملية تكوين (Config) بنية تحتية، مما يعزلك تماماً عن احتكار البائعين.

### Step 1: 1. التطوير المحلي

طوّر بسرعة فائقة باستخدام نظام الملفات المحلي.

### Step 2: 2. البنية التحتية للتجهيز

انشر بسلاسة إلى بيئة التجهيز (Staging) باستخدام حاويات MinIO مفتوحة المصدر.

### Step 3: 3. مقياس إنتاج لا نهائي

توسع بلا حدود في الإنتاج باستخدام AWS S3 أو Azure Blob Storage.

---

## See Also

- [حيادية قاعدة البيانات](../../commercial-docs/24-technical)
- [بنية المرونة الدفاعية (Resilience Architecture)](../../commercial-docs/24-technical)

