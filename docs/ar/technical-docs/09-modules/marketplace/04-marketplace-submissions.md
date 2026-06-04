# تقديم التطبيقات

إعداد ملف المطور الشخصي، وإنشاء القائمة، وسير عمل المراجعة.

يمكن للمطورين الخارجيين تسجيل ملفاتهم الشخصية، وتقديم طلبات إدراج تطبيقاتهم لمراجعتها وتأكيد أمانها.

## نقاط نهاية التقديم

يتم إدارة تأهيل المطورين والتقديم بواسطة DeveloperProfileController و AppSubmissionController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | إنشاء أو تحديث تفاصيل حساب المطور | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | إنشاء سجل تقديم تطبيق جديد ورفع الأصول المرافقة | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | الحصول على سجل التقديمات النشط للمطور المسجل | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | نقطة نهاية المدير للموافقة على التطبيق ونشره في الدليل | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | نقطة نهاية المدير لرفض التطبيق مع تقديم تعليقات توضيحية | AdminOnly | `marketplace.listings.approve` |

## دورة حياة التقديم

تمر جميع طلبات التقديم عبر خط أنابيب مراجعة محمي.

### Step 1: تأهيل المطور

يسجل المطور ملفاً شخصياً، ويعد شروط العوائد المادية، ويهيئ البيئات التجريبية.

### Step 2: هيكلة القائمة

يحدد المطور اسم التطبيق، ووصفه، والعلامات، والتسعير، ولقطات الشاشة، وتفاصيل الأمان.

### Step 3: التحقق في البيئة التجريبية

يختبر مسؤولو SCRIPE التكامل داخل بيئة مستأجر تجريبية آمنة للتحقق من الامتثال الأمني.

### Step 4: النشر في الدليل العام

عند الموافقة، ينشئ النظام سجلات التسعير وينشر التطبيق في الدليل العالمي.

---

## See Also

- [نظرة عامة على متجر التطبيقات](../../technical-docs/09-modules/marketplace)
- [دليل التطبيقات](../../technical-docs/09-modules/marketplace)
- [المالية والعمولات](../../technical-docs/09-modules/marketplace)

