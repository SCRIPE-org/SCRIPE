# إدارة الميزات (Feature Management)

قم بتعريف وتصنيف وتطبيق الميزات المنطقية والرقمية والنصية مع تتبع تلقائي للحصص وتخزين مؤقت عالي الأداء.

الميزات هي اللبنات الذرية لنظام الصلاحيات الخاص بك. يتم تعريف كل قدرة يمكن تبديلها أو تقييدها أو تكوينها لكل خطة على أنها 'ميزة'. يدعم النظام ثلاثة أنواع من القيم، والحقن التلقائي للبيانات، وتطبيق الحصص في الوقت الفعلي.

## أنواع قيم الميزات

كل ميزة لها نوع قيمة محدد يحدد كيفية تقييمها وتخزينها وتطبيقها عبر الإصدارات والتجاوزات.

| النوع | القيم | مثال | التطبيق (Enforcement) |
| --- | --- | --- | --- |
| منطقي (Boolean) | صحيح / خطأ (true / false) | ApiAccess, CustomDomain, SSO | بوابة الميزة: سماح أو حظر |
| رقمي (Numeric) | قيمة صحيحة (Integer) | MaxUsers: 50, StorageGB: 100 | QuotaCounter: رفض تلقائي عند التجاوز |
| نصي (String) | نص حر | SupportTier: 'Priority', Theme: 'dark' | قيمة تكوين، لا يوجد تطبيق صارم |

## ميزات النظام مقابل الميزات المخصصة

### lock ميزات النظام

محقونة مسبقًا عند بدء تشغيل التطبيق. غير قابلة للتغيير وموجودة دائمًا. تحدد القدرات الأساسية لمنصتك (مثل MaxUsers، ApiAccess).

### edit الميزات المخصصة

يتم إنشاؤها بواسطة المسؤولين في وقت التشغيل عبر واجهة برمجة التطبيقات (API). مثالية للميزات الخاصة بالوحدات التي تتطور مع نمو منتجك.

## تطبيق الحصص التلقائي

يمكن أن تحتوي الميزات الرقمية على كيانات QuotaCounter مرتبطة بها تتبع الاستخدام في الوقت الفعلي. عندما ينفذ أمر IRequireFeature لميزة رقمية، يقوم خط أنابيب FeatureCheckBehavior تلقائيًا بمقارنة العدد الحالي بالحد المسموح به.

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## تخزين مؤقت للميزات عالي الأداء

يتم تخزين قيم الميزات المحللة في ذاكرة التخزين المؤقت بقوة لكل مستأجر لضمان فحوصات التفويض بدون تأخير. يتم إبطال ذاكرة التخزين المؤقت تلقائيًا كلما تغيرت الإصدارات أو الاشتراكات أو التجاوزات.

### zap عمليات بحث في أقل من مللي ثانية

يتم تخزين الميزات المحللة في الذاكرة (in-memory) لكل مستأجر. تكتمل فحوصات خط الأنابيب في أجزاء من الميكروثانية، وليس بالميللي ثانية.

### refresh-cw إبطال تلقائي

يؤدي أي تغيير في الإصدارات أو الاشتراكات أو التجاوزات إلى إبطال ذاكرة التخزين المؤقت لميزات المستأجر المتأثر على الفور.

## نقاط نهاية واجهة برمجة التطبيقات (API)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> يتم حقن ميزات النظام تلقائيًا من الكود الخاص بك عند كل بدء تشغيل للتطبيق. هذا يعني أن كتالوج الميزات الخاص بك يظل متزامنًا تمامًا مع قاعدة الكود الفعلية — لا يلزم إدارة يدوية لقاعدة البيانات.

---

## See Also

- [الإصدارات والخطط](../../commercial-docs/19-modules/entitlements)
- [تجاوزات لكل مستأجر (Overrides)](../../commercial-docs/19-modules/entitlements)
- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)

