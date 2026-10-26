# رحلة الحقول المخصصة والإضافات

برنامج تعليمي شامل حول توسيع كيانات المنصة بحقول مخصصة مشفرة ديناميكياً وتسجيل الإضافات المعزولة.

تعلم كيفية تغيير نماذج البيانات ديناميكياً في وقت التشغيل دون أي توقف لقاعدة البيانات وتغليف الإضافات البرمجية.

> [!TIP]
> **حماية سلامة المخطط**
> 
> يتم تخزين قيم الحقول المخصصة الديناميكية في مستندات JSON مشفرة مع التحقق من صحة JSON Schema.

## الخطوة 1: تحديد البيانات الوصفية للحقول المخصصة

أنشئ تعريفات الحقول المخصصة مع أنواع البيانات وقواعد التحقق وعلامات التشفير وإمكانية رؤية المستأجر.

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

## الخطوة 2: توسيع مخطط الكيان والعرض الديناميكي للنماذج

اربط السمات المخصصة بالكيانات الأساسية مثل الموقع أو الحجز مع عرض مدخلات واجهة المستخدم التفاعلية تلقائياً في Studio.

## الخطوة 3: معمارية الإضافات وتسجيل بيئة الحماية (Sandbox)

أنشئ حزم إضافات مستقلة تكشف عن نقاط التوسيع وعناصر واجهة المستخدم وخطافات أحداث AstraFlow.

## الخطوة 4: خطافات دورة الحياة والتنفيذ الآمن عبر WebAssembly

قم بتنفيذ المنطق البرمجي للإضافات بأمان داخل بيئة WebAssembly معزولة مع إمكانيات نظام مقيدة.

<!-- Node.js Webhook Receiver (HMAC-SHA256 Verification) -->
```typescript
import crypto from "crypto";

/**
 * Documentation for verifyScripeWebhook
 */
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

