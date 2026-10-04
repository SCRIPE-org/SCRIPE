# وقت تشغيل المكون والبيانات

PluginDataStore وPluginExecutionLog وPluginWebhookSubscription — الكيانات الثلاثة التي تُشغّل استمرار بيانات المكون ومراقبة التنفيذ والاشتراك في الأحداث.

بمجرد تثبيت المكون وتنشيطه، تتعامل ثلاثة كيانات وقت تشغيل مع عمليته المستمرة: PluginDataStore لاستمرار حالة المكون، وPluginExecutionLog لمراقبة صحة استدعاءات API، وPluginWebhookSubscription لتلقي أحداث المنصة.

## كيان PluginDataStore

إدخال مخزن مفتاح-قيمة مُقيَّد بتثبيت مكون ومستأجر. تستخدم المكونات هذا لاستمرار بيانات JSON التعسفية المنظمة حسب مساحة الأسماء والمفتاح. يتتبع الحجم المتسلسل لتطبيق الحصة.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| PluginInstallationId | Guid | FK to the plugin installation that owns this data entry |
| TenantId | Guid | Tenant scope — ensures strict data isolation between tenants |
| Namespace | string | Logical grouping for keys (e.g. "config", "cache", "state") |
| Key | string | Key within the namespace (unique per installation + namespace + key) |
| ValueJson | string | Serialized JSON value (default: "{}") |
| ValueSizeBytes | long | Byte size of ValueJson for quota enforcement |

> [!NOTE]
> يُطبَّق عزل البيانات على مستويين: القيد الفريد على (PluginInstallationId + TenantId + Namespace + Key) يمنع التصادمات، وTenantId مطلوب دائماً لمنع تسرب البيانات بين المستأجرين. لا يمكن للمكونات قراءة إدخالات مخزن بيانات مستأجر آخر.

## كيان PluginExecutionLog

إدخال سجل تدقيق غير قابل للتغيير يسجل تنفيذ API لمكون واحد. يلتقط طريقة HTTP ونقطة النهاية ورمز حالة الاستجابة والمدة بالميلي ثانية وحالة النجاح/الفشل. يُستخدم لمراقبة صحة المكون وتصحيح الأخطاء.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| PluginInstallationId | Guid | FK to the installation that made this API call |
| TenantId | Guid | Tenant context for this log entry |
| Endpoint | string | API endpoint path that was called (e.g. "/api/v1/plugin-api/v1/data/...") |
| HttpMethod | string | HTTP method used (GET, POST, PUT, DELETE) |
| HttpStatusCode | int? | HTTP response status code returned (null if request never completed) |
| DurationMs | int | Total round-trip duration of the API call in milliseconds |
| IsSuccess | bool | Whether the call completed with a 2xx status code |
| ErrorMessage | string? | Error description if the call failed (null on success) |
| ExecutedAt | DateTime | UTC timestamp when this API call was executed (default: DateTime.UtcNow) |

> [!TIP]
> تستعلم مهمة plugins-health-check الخلفية عن PluginExecutionLog لحساب ConsecutiveHealthCheckFails وتحديث HealthCheckPassing على PluginInstallation. تُمييز قيم DurationMs العالية كتحذيرات أداء.

## كيان PluginWebhookSubscription

يمثل اشتراك webhook مُسجَّلاً بواسطة تثبيت مكون. عند إطلاق نوع حدث المنصة المحدد، يُرسل النظام HTTP POST إلى عنوان URL للاستدعاء. يمكن إلغاء تنشيط الاشتراكات (IsActive=false) دون حذفها.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| PluginInstallationId | Guid | FK to the installation registering this subscription |
| TenantId | Guid | Tenant scope for this subscription |
| EventType | string | Platform event type to listen for (e.g. "user.created", "tenant.updated") |
| CallbackUrl | string | HTTPS URL that receives HTTP POST payloads when the event fires |
| IsActive | bool | Whether this subscription is active and will receive deliveries (default: true) |

## تدفق تسليم Webhook

تستخدم المنصة نمط outbox لتسليم webhook الموثوق. تُكتب الأحداث أولاً في صندوق الصادر، ثم تُسلَّم بشكل غير متزامن إلى CallbackUrl الخاص بالمكون مع إعادة المحاولة بتراجع أسي.

```mermaid
graph TD
    event(["Platform Event Fired"])
    bus["Event Bus Dispatches"]
    subs(["Active Subscriptions Queried"])
    deliver{{"HTTP POST to CallbackUrl"}}
    success(["2xx → Delivery Complete"])
    fail["Non-2xx → Retry with Backoff"]
    log["Execution Logged"]
    event -->|"raises domain event"| bus
    bus -->|"finds matching IsActive subs"| subs
    subs -->|"for each subscription"| deliver
    deliver -->|"HTTP 2xx"| success
    deliver -->|"HTTP 4xx/5xx"| fail
    fail -->|"retry (exponential backoff)"| deliver
    success -->|"log result"| log
    fail -->|"log failure"| log
```

---

## See Also

- [نظرة عامة على نظام المكونات الإضافية](../../technical-docs/19-module-plugins)
- [تعريف المكون والإصدارات](../../technical-docs/19-module-plugins)
- [تثبيت المكون والأمان](../../technical-docs/19-module-plugins)

