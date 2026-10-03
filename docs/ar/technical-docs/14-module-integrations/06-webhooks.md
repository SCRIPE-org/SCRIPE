# خطافات الويب

موزع خطافات ويب مستقل عن البوابة يتميز بتوقيعات HMAC الآمنة وقوائم إعادة المحاولة الأسية التلقائية.

نظام فرعي غير متزامن لتنفيذ خطافات الويب الصادرة للتحقق من سلامة الحمولة عبر رؤوس HMAC-SHA256 مع سياسات تراجع قابلة للتكوين.

## محرك إرسال الويب هوك

يعالج محرك إرسال الويب هوك الأحداث النطاقية بشكل غير متزامن. يعمل كمستهلك لصندوق الصادر (outbox) الذي يستمع للأحداث، ويطابقها مع اشتراكات الويب هوك الخاصة بالمستأجرين، ويضعها في قائمة الانتظار للتسليم. العملية مفصولة تمامًا عن مؤشر ترابط طلب HTTP الرئيسي، مما يضمن أن الخوادم الخارجية البطيئة لا تؤثر على أداء المنصة.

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

## هيكل وتنسيق حمولة البيانات

جميع إشعارات الويب هوك المرسلة بواسطة SCRIPE هي طلبات HTTP POST تحتوي على مظروف حمولة JSON قياسي. يحتوي المظروف على بيانات وصفية حول الحدث، وتحتوي حمولة البيانات داخل 'data' على الحالة التسلسلية للمورد المعدل.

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

## إعادة المحاولة التلقائية والتراجع

عندما يعيد نقطة نهاية ويب هوك خارجية رمز حالة غير ناجح (غير 2xx) أو تنتهي مهلته، يقوم محرك الإرسال بوضعه في قائمة انتظار لإعادة المحاولة. يستخدم استراتيجية تراجع أسي للانتظار لفترة أطول بين المحاولات المتتالية، مما يمنع إرهاق الخادم المستهدف.

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## أمان توقيع HMAC-SHA256

لمنع هجمات الانتحال، تتضمن جميع طلبات الويب هوك رأس X-Scripe-Signature. يحتوي هذا الرأس على توقيع HMAC-SHA256 لجسم طلب JSON الخام، والذي يتم حسابه باستخدام المفتاح السري للويب هوك. يجب على المستلمين حساب توقيع الجسم المستلم ومقارنته باستخدام مساعد مقارنة وقت ثابت.

> [!NOTE]
> تنبيه أمني: تحقق دائمًا من تواقيع الويب هوك قبل معالجة الحمولات لضمان الأصالة ومنع الوصول غير المصرح به أو الانتحال.

## واجهات برمجة إدارة الويب هوك

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [مراقبة الأمان](../../technical-docs/17-module-analytics)
- [سوق التطبيقات](../../technical-docs/20-module-marketplace)
- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)

