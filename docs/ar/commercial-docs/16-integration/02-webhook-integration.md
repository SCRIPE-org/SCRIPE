# إرسال Webhook بحجم ضخم

مُرسل Webhook هائل المرونة، وغير متزامن، ومدفوع بالأحداث، يتيح مزامنة بيانات آمنة وفورية مع واجهات برمجة التطبيقات (APIs) الخارجية الضخمة.

يجب أن تتواصل أنظمة المؤسسات الحديثة. بدلاً من إجبار العملاء على إجراء استعلامات (Polling) متكررة وعنيفة على واجهة REST الخاصة بك، تتضمن NEXORA مرسل Webhook خارجياً أصلياً وعالي الكفاءة. ادفع أحداث المجال الهامة على الفور إلى أي نظام خارجي بأمان عبر HTTPS.

## الأحداث المدعومة بالبث العالمي

| Event | Trigger | Payload |
| --- | --- | --- |
| user.created | New user registration | User details, tenant, role |
| user.updated | User profile change | Changed fields, before/after |
| user.deleted | User soft-deleted | User ID, tenant, timestamp |
| tenant.created | New tenant provisioned | Tenant settings, parent |
| tenant.deactivated | Tenant suspended | Tenant ID, reason, timestamp |
| [role.permissions.changed] | Permission assignment | Role, added/removed permissions |
| entity.created/updated/deleted | Any entity CRUD | Entity type, ID, changes |
| [auth.login.failed] | Failed login attempt | Email, IP, attempt count |

## توقيعات تشفيرية (HMAC)

يتم توقيع كل حمولة صادرة (Outbound) بأمان باستخدام توقيع (HMAC-SHA256) تم إنشاؤه من المفتاح السري للمستأجر. يمكن لتكاملات الجهات الخارجية أن تتحقق بشكل قاطع من أن الـ webhook قد نشأ من خوادم NEXORA الخاصة بك وأن الحمولة لم يتم اعتراضها أو تعديلها عالمياً.

<!-- Webhook Delivery Security -->
```text
POST /your-webhook-endpoint HTTP/1.1
Content-Type: application/json
X-Webhook-Signature: sha256=abc123...
X-Webhook-Id: evt_abc123
X-Webhook-Timestamp: 2026-02-20T12:00:00Z

{
  "event": "user.created",
  "timestamp": "2026-02-20T12:00:00Z",
  "tenantId": "tenant_123",
  "data": { ... }
}

// Verify: HMAC-SHA256(secret, body) == X-Webhook-Signature
```

## تراجع أسي مستمر (Exponential Persistent Backoff)

إذا توقف خادم المشترك عن الاتصال، فلن تتجاهل NEXORA الحمولة (Payload). باستخدام نمط الصندوق الصادر (Outbox) المستمر والذكي ذي التراجع الأسي، يتم إعادة المحاولة رياضياً (على سبيل المثال، 5 ثوانٍ، 1 دقيقة، 1 ساعة، 1 يوم) حتى يتم تأكيد الاستلام عبر حالة HTTP 2xx.

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## تدقيق جنائي للإرسال (Dispatch Auditing)

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## إدارة الاشتراكات الديناميكية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/webhooks` | [List subscriptions] | Required | `Webhooks.View` |
| `POST` | `/api/webhooks` | [Create subscription] | Required | `Webhooks.Create` |
| `PUT` | `/api/webhooks/{id}` | [Update subscription] | Required | `Webhooks.Update` |
| `DELETE` | `/api/webhooks/{id}` | [Delete subscription] | Required | `Webhooks.Delete` |
| `POST` | `/api/webhooks/{id}/test` | [Send test event] | Required | `Webhooks.View` |
| `GET` | `/api/webhooks/{id}/logs` | [View delivery logs] | Required | `Webhooks.View` |

---

## See Also

- [سطح واجهة برمجة التطبيقات (RESTful Surface)](../../commercial-docs/16-integration)
- [بنية تحتية مرنة للبريد الإلكتروني](../../commercial-docs/16-integration)

