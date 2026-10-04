# توسيع المنصة: الحقول المخصصة وإضافات المتجر

دليل عملي لتوسيع مخططات الكيانات بحقول مخصصة وتثبيت الإضافات المعزولة من المتجر.

خصص منصتك دون تعديل كود الواجهة الخلفية باستخدام محرك الحقول المخصصة EAV وإضافات المتجر.

> [!TIP]
> **توسيع فوري دون توقف**
> 
> تدخل تغييرات الحقول المخصصة حيز التنفيذ فورًا عبر الواجهات وواجهات البرمجة دون الحاجة لترحيل قواعد البيانات.

## الخطوة 1: تعريف مجموعات الحقول وأنواع البيانات

إلحاق حقول نصية، عددية، تواريخ، أو حقول بحث بكيانات النظام مثل الحجوزات والعملاء.

<!-- Custom Field Definition (POST /api/v1/custom-fields/definitions) -->
```json
{
  "targetEntity": "Venue.Reservation",
  "name": "EmergencyContactPhone",
  "labelKey": "custom.reservation.emergencyPhone",
  "valueType": "Text",
  "isRequired": true,
  "isEncrypted": true,
  "validationRegex": "^\\+?[1-9]\\d{1,14}$",
  "fieldGroupId": "fg_safety_protocol"
}
```

## الخطوة 2: التحقق من صحة الحقول والتشفير بـ AES-256

ضبط أنماط التحقق (Regex)، الإلزامية، وتشفير البيانات الحساسة على مستوى الحقل.

## الخطوة 3: استكشاف وتثبيت إضافات المتجر

تصفح دليل الإضافات، مراجعة أذونات الأمان، وتثبيت التوسيعات بنقرة واحدة.

## الخطوة 4: تكامل خطافات الويب والاشتراك في الأحداث

ربط التطبيقات الخارجية عبر الاشتراك في أحداث الويب الفورية مع التحقق من توقيعات HMAC.

<!-- Node.js Webhook Receiver (HMAC-SHA256 Verification) -->
```typescript
import crypto from "crypto";

export function verifyScripeWebhook(
  rawBody: string,
  signatureHeader: string,
  signingSecret: string
): boolean {
  const computedHash = crypto
    .createHmac("sha256", signingSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(computedHash, "utf8"),
    Buffer.from(signatureHeader, "utf8")
  );
}
```

---

## See Also

- [وحدة الحقول المخصصة](../../modules/custom-fields/custom-fields-overview)
- [نظرة عامة على نظام المكونات الإضافية](../../modules/plugins/plugins-overview)
- [نظام خطافات الويب (Webhook)](../../technical-docs/14-module-integrations)

