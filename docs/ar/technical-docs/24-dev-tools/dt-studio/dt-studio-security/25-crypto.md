# استوديو التشفير

مراقبة حلقة المفاتيح وحالة Magic Frame v2 وتدوير المفاتيح وإعادة التغليف دون توقف (/crypto).

تعرض صفحة التشفير (/crypto) حالة حلقة المفاتيح (`AES-256-GCM + HKDF-SHA256`) وإصدار المفتاح النشط وأدوات التدوير وإعادة تغليف البيانات.

```mermaid
graph LR
    keyring(["حلقة المفاتيح"])
    rotate{{"تدوير المفتاح"}}
    rewrap(["إعادة التغليف"])
    verify(["التحقق"])
    keyring -->|"تدوير"| rotate
    rotate -->|"إعادة تشفير"| rewrap
    rewrap -->|"تحقق"| verify
```

## مكونات الصفحة

| المكون | الوظيفة |
| --- | --- |
| بطاقات الملخص | تعرض معرف المفتاح النشط وصيغة `Magic Frame v2` وعدد السجلات ومزود القاعدة. |
| جدول حلقة المفاتيح (KeyringTable) | يعرض جميع إصدارات المفاتيح وحالتها والخوارزمية والبصمة المقنّعة. |
| تدوير مفتاح المنصة | ينفّذ `scripe crypto rotate --platform` ويحدّث الحالة. |
| مراقب إعادة التغليف (RewrapJobMonitor) | ينفّذ `scripe crypto rewrap --batch 500` لترحيل النصوص المشفرة دون توقف. |

<!-- Equivalent CLI & Engine Endpoints -->
```bash
# Engine status endpoint:
GET /api/crypto/status

# Equivalent CLI lifecycle:
$ scripe crypto status --json
$ scripe crypto rotate --platform
$ scripe crypto rewrap --batch 500
$ scripe crypto verify
```

> [!NOTE]
> **عدم كشف المفاتيح الخام**
> 
> يتم تقنيع مادة المفاتيح دائماً في استجابات API ولا تظهر المفاتيح الخام في الواجهة أبداً.

---

## See Also

- [توثيق Enterprise Crypto](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [توثيق Crypto Envelope](../../technical-docs/24-dev-tools/dt-cli/dt-cli-security)
- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

