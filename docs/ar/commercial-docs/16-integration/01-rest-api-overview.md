# سطح واجهة برمجة التطبيقات (RESTful Surface)

واجهة برمجة تطبيقات RESTful نظيفة وموثقة بالكامل تتميز بتصفية ديناميكية (Dynamic filtering)، وتقسيم استناداً إلى المؤشر (Cursor-based pagination)، واستجابات HATEOAS الغنية.

الواجهة الخلفية ليست مجرد غلاف لقاعدة البيانات (Database wrapper)؛ إنها سطح HTTP مصنوع بدقة. تعرض NEXORA واجهة برمجة تطبيقات RESTful أصلية تلتزم بصرامة بأفعال (Verbs) HTTP القياسية، ورموز الحالة، واصطلاحات الوسائط التشعبية (Hypermedia).

## طوبولوجيا متحكمات (Controllers) صارمة

| المتحكم (Controller) | نقاط النهاية (Endpoints) | الوصف |
| --- | --- | --- |
| AuthController | 8 | تسجيل الدخول، التسجيل، 2FA، إعادة تعيين كلمة المرور، الجلسات |
| UserController | 27 | CRUD، العمليات المجمعة، عمليات المؤسسات |
| RoleController | 12 | إدارة الأدوار، تعيين الأذونات |
| TenantController | 10 | دورة حياة المستأجر، الإعدادات، التنشيط |
| AuditController | 6 | الاستعلام عن سجل التدقيق، التصدير، البث |
| NotificationController | 5 | إشعارات الدفع (Push)، وضع علامة مقروء، التفضيلات |
| FileController | 4 | الرفع، التنزيل، الحذف، البيانات الوصفية |
| TemplateController | 5 | عمليات CRUD لقوالب البريد الإلكتروني/الرسائل، المعاينة |
| MenuController | 6 | إدارة القوائم الديناميكية، التجاوزات |
| SettingsController | 4 | إعدادات النظام، إعدادات المستأجر |
| DashboardController | 3 | بيانات KPI (مؤشرات الأداء)، بيانات المخططات، الملخصات |
| WebhookController | 5 | إدارة الاشتراكات، كتالوج الأحداث |
| RecycleBinController | 4 | العناصر المحذوفة بشكل ناعم، الاستعادة، الإفراغ التام |
| EditionsController | 11 | عمليات CRUD للإصدارات، الميزات، إدارة الإصدارات، النشر |
| FeaturesController | 5 | عمليات CRUD للميزات، أنواع القيم، ميزات النظام |
| SubscriptionsController | 12 | تعيين، ترقية، تخفيض، دورة الحياة، تحليل التأثير |
| TenantFeaturesController | 4 | تجاوزات لكل مستأجر، الميزات المحللة |

## حمولات بيانات موحدة ومتوقعة (Predictable Payloads)

لا مزيد من تحليل سلاسل الأخطاء العشوائية. كل استجابة لواجهة برمجة التطبيقات — سواء كانت ناجحة أو فشل كارثي — مغلفة بهيكل تفاصيل المشكلة الموحد الخاص بنا `Result<T>`، مما يضمن القدرة على التنبؤ المطلق للواجهة الأمامية ومستهلكي الطرف الثالث.

<!-- Standard API Response -->
```json
// Success response
{
  "succeeded": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error response
{
  "succeeded": false,
  "errors": ["Validation failed: Email is required"],
  "errorCode": "VALIDATION_ERROR"
}
```

## التقسيم باستخدام المؤشر والإزاحة (Cursor & Offset Pagination)

<!-- Paginated Response Format -->
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## تفويض تشفيري صارم

كل متحكم (Controller) مقفل افتراضياً. تستخدم NEXORA التحقق القوي من رموز JWT المميزة، مما يتطلب أذونات دقيقة محددة ومطالبات مستأجر (Tenant claims) تم التحقق منها قبل إرجاع بايت واحد من JSON.

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## بوابات OpenAPI التفاعلية

نقوم بإنشاء وثائق Swagger (OpenAPI 3.0) شاملة ومشروحة بعمق مباشرة من الكود المصدري لـ C# في وقت التشغيل. يمكن للمطورين اختبار الحمولات (Payloads) المصادق عليها تفاعلياً مباشرة من متصفحهم لحظة إقلاع النظام.

- يتم إنشاؤه تلقائياً من سمات المتحكم (Attributes) ووثائق XML
- وضع (Try-it-out) لاختبار نقاط النهاية مباشرة
- دعم المصادقة عبر JWT في واجهة Swagger UI
- توثيق مخطط (Schema) الطلب/الاستجابة مع أمثلة
- مجمعة حسب المتحكم لتسهيل التنقل
- متاح على المسار /swagger في وضع التطوير (Development mode)

---

## See Also

- [إرسال Webhook بحجم ضخم](../../commercial-docs/16-integration)
- [تصميم وبنية واجهة برمجة التطبيقات](../../commercial-docs/15-developer)

