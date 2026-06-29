# خطافات الويب

موزع خطافات ويب مستقل عن البوابة يتميز بتوقيعات HMAC الآمنة وقوائم إعادة المحاولة الأسية التلقائية.

نظام فرعي غير متزامن لتنفيذ خطافات الويب الصادرة للتحقق من سلامة الحمولة عبر رؤوس HMAC-SHA256 مع سياسات تراجع قابلة للتكوين.

## بنية محرك Webhook

WebhookDispatcher هو INotificationHandler يشترك في جميع أحداث المجال التي تنفذ IWebhookTriggered. عند إطلاق حدث، يبحث المُرسّل عن جميع webhooks المستأجر النشطة المصفاة حسب نوع الحدث ويُرسل حمولات HTTP POST بشكل غير متزامن عبر background Task. تُضاف عمليات التسليم الفاشلة إلى WebhookDeliveryAttempts لجدولة إعادة المحاولة.

**Webhook Dispatch Flow**

```mermaid
graph TD
    n1["Domain Event Raised"]
    n2(["WebhookDispatcher (INotificationHandler)"])
    n3(["Lookup Active Tenant Webhooks (filtered by EventType)"])
    n4["HTTP POST to Endpoint URL"]
    n5(["Success (2xx)"])
    n6["Failure (non-2xx or timeout)"]
    n7{{"Queue to WebhookDeliveryAttempts"}}
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 -->|"2xx"| n5
    n4 -->|"non-2xx"| n6
    n6 --> n7
```

## تنسيق حمولة Webhook

تتبع جميع حمولات webhook غلافًا قياسيًا. يحتوي رأس X-Scripe-Signature على توقيع HMAC-SHA256 لجسم JSON الخام باستخدام المفتاح السري للـ webhook. تحقق دائمًا من هذا التوقيع على خادمك المُستقبِل قبل معالجة الحمولة.

<!-- Webhook Payload Envelope -->
```json
{
  "id": "evt_01HXZ8FQ2N4JMKRV9C3T6S7YBW",
  "type": "admin.created",
  "timestamp": "2026-06-28T14:30:00.000Z",
  "tenantId": "enc_a1b2c3d4e5",
  "data": {
    "id": "enc_f6g7h8i9j0",
    "email": "admin@company.com",
    "name": "Alice Johnson",
    "createdAt": "2026-06-28T14:30:00.000Z"
  }
}
```

<!-- Signature Verification (C# Receiving Server) -->
```csharp
// Verify the X-Scripe-Signature header on your webhook receiver
public static bool VerifySignature(
    string rawBody,
    string receivedSignature,
    string secretKey)
{
    using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secretKey));
    var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(rawBody));
    var computed = Convert.ToHexString(hash).ToLower();

    // Constant-time comparison — prevents timing attacks
    return CryptographicOperations.FixedTimeEquals(
        Encoding.UTF8.GetBytes(computed),
        Encoding.UTF8.GetBytes(receivedSignature));
}
```

## جدول إعادة المحاولة والتراجع

تُعاد محاولة عمليات تسليم webhook الفاشلة تلقائيًا بواسطة WebhookRetryJob (IAutoRegisteredJob يومي). يستخدم جدول إعادة المحاولة التراجع الأسي: 5 دقائق، 30 دقيقة، ساعتان، 8 ساعات، 24 ساعة. بعد 5 محاولات فاشلة، تُعلَّم عملية تسليم webhook بأنها Abandoned ونقطة نهاية webhook للمراجعة. إذا فشلت نقطة نهاية webhook باستمرار عبر 10 أحداث، يُعطَّل webhook تلقائيًا لمنع المكالمات المهدرة.

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## الأمان: التحقق من التوقيع

أنشئ مفتاحًا سريًا فريدًا لكل نقطة نهاية webhook. على خادمك، احسب HMAC-SHA256 لجسم الطلب الخام باستخدام المفتاح السري وقارنه برأس X-Scripe-Signature. لا تتحقق أبدًا من التوقيعات باستخدام JSON معاد بناؤه — دائمًا استخدم البايتات الخام لجسم الطلب.

> [!NOTE]
> لا تتخطى أبدًا التحقق من التوقيع في الإنتاج. بدونه، يمكن لأي طرف يكتشف عنوان webhook URL الخاص بك إرسال حمولات مزيفة. دائمًا قارن التوقيعات باستخدام دالة مقارنة ثابتة الوقت (مثل CryptographicOperations.FixedTimeEquals) لمنع هجمات التوقيت.

## [modules.webhooks.registeringTitle]

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [المراقبة الأمنية](../../technical-docs/09-modules)
- [المتجر](../../technical-docs/09-modules)
- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)

