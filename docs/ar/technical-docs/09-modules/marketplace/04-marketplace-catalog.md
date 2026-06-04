# دليل التطبيقات

تصفح دليل التطبيقات، والفئات، والتثبيت، وتقييمات المستخدمين.

يعرض نظام الدليل الفرعي التطبيقات النشطة، ويدعم التجميع حسب الفئات، والبحث النصي، ومهام التثبيت/إلغاء التثبيت، ومراجعات المستخدمين.

## نقاط نهاية الدليل

يتم إدارة نقاط نهاية الدليل بواسطة AppCatalogController و AppCategoryController و AppReviewController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | استرجاع الدليل النشط مع الصفحات، والبحث، وفلاتر الفئات | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | استرجاع البيانات الوصفية الكاملة، والتسعير، ولقطات الشاشة، والمراجعات للتطبيق | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | قائمة الفئات النشطة لتصفية الدليل | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | بدء تثبيت التطبيق وتحديث استحقاقات المستأجر | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | بدء إلغاء تثبيت التطبيق وتطهير التبعيات | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | إضافة تقييم ومراجعة لتطبيق معين | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | السماح للمطورين بالرد على مراجعات المستخدمين | AdminOnly | `marketplace.reviews.reply` |

## سير عمل التثبيت

يتبع تثبيت التطبيق سلسلة خطوات للتحقق والتأكيد.

### Step 1: حارس الاستحقاقات

يتحقق النظام من إصدارات اشتراك المستأجر للتأكد من السماح بعمليات التكامل المخصصة وعدم تجاوز الحصص.

### Step 2: التحقق من الدفع

إذا كان التطبيق مدفوعاً، يتحقق النظام من وجود ترخيص نشط أو يوجه المستخدم لجلسة الدفع قبل تفعيل التطبيق.

### Step 3: تفعيل المستأجر

يتم وضع علامة نشط على التطبيق للمستأجر، مما يؤدي إلى إطلاق معالجات أحداث الويب لتهيئة متغيرات البيئة.

---

## See Also

- [نظرة عامة على متجر التطبيقات](../../technical-docs/09-modules/marketplace)
- [تقديم التطبيقات](../../technical-docs/09-modules/marketplace)
- [المالية والعمولات](../../technical-docs/09-modules/marketplace)

