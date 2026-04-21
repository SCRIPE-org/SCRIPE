# إدارة الاشتراكات

إدارة كاملة لدورة حياة اشتراكات المستأجرين مع تسعير متعدد العملات، خصومات ترويجية، تحليل تأثير الترقية/التخفيض، فترات تجريبية، معالجة انتهاء الصلاحية، وتصدير تحليلات شامل.

الاشتراكات هي الجسر بين المستأجرين والإصدارات. فهي تحدد الخطة التي يتواجد عليها المستأجر، ومتى تبدأ وتنتهي، وكيف يتصرف النظام عندما تتغير دورة حياة الاشتراك. مع التسعير المدمج متعدد العملات وتتبع الخصومات الترويجية، توفر NEXORA كل ما تحتاجه لتحقيق الدخل.

## دورة حياة الاشتراك

يتبع كل اشتراك آلة حالة محددة جيدًا (state machine). يفرض النظام تلقائيًا الانتقالات الصالحة ويصدر أحداث المجال (domain events) في كل مرحلة لأغراض التدقيق والتكامل.

**Subscription Status Lifecycle**

```mermaid
graph LR
    pending["Pending"]
    active(["Active"])
    trial(["Trial"])
    suspended{{"Suspended"}}
    expired["Expired"]
    cancelled["Cancelled"]
    pending -->|"Activate"| active
    pending -->|"Start trial"| trial
    trial -->|"Convert"| active
    trial -->|"Trial ends"| expired
    active -->|"Suspend"| suspended
    suspended -->|"Reactivate"| active
    active -->|"Expiry date"| expired
    active -->|"Cancel"| cancelled
```

## أنواع الاشتراكات

| النوع | المدة | حالة الاستخدام |
| --- | --- | --- |
| قياسي | فترة ثابتة مع تاريخ انتهاء | الاشتراكات التجارية العادية |
| تجريبي (Trial) | فترة تقييم قصيرة المدى | تجارب مجانية تتحول تلقائيًا أو تنتهي صلاحيتها |
| إضافي (Add-on) | مكمل للاشتراك الرئيسي | حزم ميزات إضافية (مثل مساحة تخزين إضافية) |

## العمليات الرئيسية

### plus-circle تعيين اشتراك

ربط مستأجر بإصدار مع تاريخ البدء والمدة والعملة وكود العرض الاختياري وتكوين التجديد التلقائي.

### arrow-up ترقية الخطة

نقل المستأجر إلى إصدار أعلى. الميزات الجديدة متاحة فورًا ويمكن تعديل فترة الاشتراك.

### arrow-down تخفيض الخطة

الانتقال إلى إصدار أقل. يوفر النظام تحليلًا كاملًا للتأثير يعرض الميزات التي سيتم فقدانها قبل التأكيد.

### alert-triangle تحليل التأثير

قبل أي عملية تخفيض، تُرجع واجهة برمجة التطبيقات تحليلًا تفصيليًا للميزات المتأثرة والاستخدام الحالي — مما يمنع فقدان البيانات المفاجئ.

## سلوك انتهاء الصلاحية

| السياسة | السلوك | حالة الاستخدام |
| --- | --- | --- |
| فترة سماح (Grace Period) | تظل الميزات نشطة لمدة N من الأيام بعد انتهاء الصلاحية | منح العملاء وقتًا للتجديد |
| حظر فوري | يتم تعطيل الميزات في اللحظة التي ينتهي فيها الاشتراك | تطبيق صارم للحصص (الكوتا) |
| إصدار احتياطي (Fallback) | تخفيض تلقائي إلى الإصدار الافتراضي (المجاني) | نماذج Freemium مع ترقيات مدفوعة |

## إدارة الاشتراكات المؤسسية

### file-text مسار تدقيق إيرادات غير قابل للتغيير

تُنشئ التجديدات صفوف اشتراك جديدة بدلاً من الكتابة فوق السجلات القائمة. كل دورة فوترة تحفظ التسعير الثابت لتحليل اتجاهات MRR الدقيق والتدقيق المالي.

### clock انتهاء العروض الترويجية الذكي

تُتتبع العروض الترويجية المحددة بوقت تلقائياً عبر PromotionExpiresAt. عند التجديد، تُزال العروض المنتهية — ويسري التسعير الجديد بسلاسة.

### shield حماية من حالات التسابق

طوابع التزامن التفاؤلي على كل اشتراك تمنع التصادمات بين العمليات المتوازية. سلامة بيانات بمستوى مؤسسي بدون عقوبات أداء.

### check-circle التحقق على مستوى خط الأنابيب

جميع أوامر الاشتراك الثمانية محمية بمدققات FluentValidation مع رسائل خطأ مترجمة بالكامل بالإنجليزية والعربية.

### link التكامل عبر الوحدات مع إدارة المسؤولين

أحداث دورة حياة الاشتراك تُتتابع تلقائياً إلى إدارة الهوية. عند تعليق اشتراك، يتم تعطيل جميع مسؤولي المستأجر بأمان. عند الاستئناف، يُعاد تفعيل المعطلين بسبب التعليق فقط.

## نقاط نهاية واجهة برمجة التطبيقات (API)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/subscriptions` | [List all subscriptions] | Required | `Subscriptions.View` |
| `POST` | `/api/subscriptions/assign` | [Assign subscription to tenant] | Required | `Subscriptions.Create` |
| `PUT` | `/api/subscriptions/{id}/upgrade` | [Upgrade subscription edition] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/downgrade` | [Downgrade subscription edition] | Required | `Subscriptions.Update` |
| `GET` | `/api/subscriptions/{id}/downgrade-impact` | [Analyze downgrade impact] | Required | `Subscriptions.View` |
| `PUT` | `/api/subscriptions/{id}/suspend` | [Suspend subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/reactivate` | [Reactivate subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/cancel` | [Cancel subscription] | Required | `Subscriptions.Update` |

> [!TIP]
> تعتبر واجهة برمجة تطبيقات تحليل تأثير التخفيض أداة قوية للاحتفاظ بالمبيعات. أظهر للعملاء بالضبط ما سيفقدونه قبل تخفيض خطتهم — مما يخلق لحظات احتفاظ طبيعية.

---

## See Also

- [الإصدارات والخطط](../../commercial-docs/19-modules/entitlements)
- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)
- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)

