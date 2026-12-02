# إدارة الموافقة

الوصف

توفر إدارة الموافقة سجلاً غير قابل للتغيير لحالات موافقة المستخدم. لدعم عمليات البحث عالية الأداء إلى جانب مسار تدقيق قابل للدفاع عنه قانونيًا، تستخدم SCRIPE بنية جدول ثنائية مقسمة بين سجل معاملات للإضافة فقط وعرض لقطة مخزن مؤقتًا.

> [!NOTE]
> **حوكمة وإدارة الموافقات**
> 
> يتم تسجيل منح وسحب الموافقات كلقطات إلحاقية مع بصمة العميل، ومعرفات الأغراض، والتحكم في إصدارات السياسة.

## مسار تسجيل والتحقق من الموافقة

تنسق دورة حياة الموافقة الموافقة الصريحة المسبقة، وتغييرات السياسة، وتتالي عمليات السحب الآلي عبر الأنظمة المتصلة.

```mermaid
graph TD
    submit(["تقديم الموافقة"])
    %% submit: يقوم المستخدم بتحديث تفضيلاته أو تقديم نموذج موافقة.
    validate{{"تحقق FluentValidation"}}
    %% validate: يتحقق من قيود اللائحة وصيغة مفتاح الغرض.
    ledger(["إضافة سجل المعاملات"])
    %% ledger: يكتب معاملة ConsentRecord غير قابلة للتغيير تحتوي على عنوان IP ووكيل المستخدم والنسخة والإجراء.
    upsert(["تحديث لقطة الحالة"])
    %% upsert: يخزن الحالة الحالية في ذاكرة التخزين المؤقت ConsentSnapshot لفحص الأذونات عالي الأداء.
    events["أحداث النطاق"]
    %% events: ينشر أحداث ConsentGrantedEvent أو ConsentWithdrawnEvent عبر AstraFlow.
    expiry["وظيفة انتهاء الموافقة"]
    %% expiry: تفحص وظيفة الخلفية الأسبوعية عدم تطابق النسخ وتعلم السجلات القديمة لإعادة الموافقة.
    submit -->|"يقدم التفاصيل إلى"| validate
    validate -->|"يضيف المعاملة إذا كانت صالحة"| ledger
    ledger -->|"يحدث حالة التخزين المؤقت الحالية من"| upsert
    upsert -->|"يوزع الأحداث عند النجاح"| events
    expiry -->|"يعلم RequiresReConsent = true في"| upsert
```

## أغراض وإعدادات الموافقة

يتم تنظيم تتبع الموافقة بواسطة بروفايلات عالمية وأغراض موافقة هيكلية تمت تهيئتها عند بدء التطبيق:

| مفتاح الغرض | الأساس القانوني | إلزامي | ترتيب الفرز | نشط |
| --- | --- | --- | --- | --- |
| essential | عقد | True | 1 | True |
| marketing | موافقة | False | 2 | True |
| analytics | موافقة | False | 3 | True |

<!-- AddConsentPurposeCommandValidator.cs -->
```csharp
RuleFor(x => x.RegulationProfileId).NotEmpty().WithMessage("Regulation profile ID is required.");
RuleFor(x => x.Key)
    .NotEmpty().WithMessage("Purpose key is required.")
    .MaximumLength(100).WithMessage("Purpose key must not exceed 100 characters.")
    .Matches(@"^[a-z0-9_\.\-]+$").WithMessage("Purpose key must use lowercase letters, digits, underscores, dots or hyphens.");
RuleFor(x => x.Name)
    .NotEmpty().WithMessage("Purpose name is required.")
    .MaximumLength(200).WithMessage("Purpose name must not exceed 200 characters.");
RuleFor(x => x.LegalBasis)
    .NotEmpty().WithMessage("Legal basis is required.")
    .MaximumLength(100).WithMessage("Legal basis must not exceed 100 characters.");
RuleFor(x => x.SortOrder)
    .GreaterThanOrEqualTo(0).WithMessage("Sort order cannot be negative.");
```

## معمارية قاعدة البيانات ثنائية الجداول

لضمان أداء قاعدة البيانات وسلامة تدقيق الامتثال، يفصل تتبع الموافقة بين المعاملات الكثيرة الكتابة وفحوصات الأذونات الكثيرة القراءة:

<!-- ConsentSnapshotRepository.cs -->
```csharp
public async Task UpsertAsync(ConsentSnapshot snapshot, CancellationToken ct = default)
{
    var existing = await context.Set<ConsentSnapshot>()
        .FirstOrDefaultAsync(s => s.SubjectId == snapshot.SubjectId
                               && s.PurposeId == snapshot.PurposeId
                               && s.TenantId == snapshot.TenantId, ct);
    if (existing is null)
        await context.Set<ConsentSnapshot>().AddAsync(snapshot, ct);
    else
    {
        existing.CurrentAction = snapshot.CurrentAction;
        existing.ConsentVersion = snapshot.ConsentVersion;
        existing.RequiresReConsent = snapshot.RequiresReConsent;
        existing.LastUpdatedAt = snapshot.LastUpdatedAt;
    }
}
```

## مرجع الكيانات

تحدد الجداول التالية خصائص المخطط لكل من سجل الإضافة فقط ولقطات التخزين المؤقت للحالة الحالية:

### ConsentRecord (سجل المعاملات للإضافة فقط)

| الحقل | النوع | الوصف |
| --- | --- | --- |
| Id | Guid | معرف فريد للسجل. |
| TenantId | Guid | مفتاح خارجي يشير إلى سياق المستأجر. |
| SubjectId | Guid | مفتاح خارجي يشير إلى صاحب البيانات (المستخدم). |
| PurposeId | Guid | مفتاح خارجي يشير إلى تكوين ConsentPurpose. |
| Action | Enum (Granted/Withdrawn) | إجراء الموافقة المسجل (ممنوح أو مسحوب). |
| RecordedAt | DateTime | طابع زمني يمثل وقت حدوث معاملة سجل المعاملات. |
| ConsentVersion | String | نسخة وثيقة سياسة الموافقة النشطة أثناء التقديم. |
| IpAddress | String | عنوان IP للعميل الذي تم التقاطه وقت التسجيل. |
| UserAgent | String | وكيل متصفح العميل الذي تم التقاطه وقت التسجيل. |
| RegulationBasis | String | السياق التنظيمي (GDPR, CCPA) النشط أثناء التقديم. |
| CollectionMethod | String | الطريقة المستخدمة لجمع الموافقة (نموذج ويب، تطبيق جوال، API). |

### ConsentSnapshot (عرض لقطة مخزن مؤقتًا)

| الحقل | النوع | الوصف |
| --- | --- | --- |
| Id | Guid | معرف فريد للسجل. |
| TenantId | Guid | مفتاح خارجي يشير إلى سياق المستأجر. |
| SubjectId | Guid | مفتاح خارجي يشير إلى صاحب البيانات (المستخدم). |
| PurposeId | Guid | مفتاح خارجي يشير إلى تكوين ConsentPurpose. |
| CurrentAction | Enum (Granted/Withdrawn) | أحدث حالة موافقة مخزنة مؤقتًا للموضوع والغرض. |
| LastUpdatedAt | DateTime | طابع زمني يمثل آخر تعديل للقطة. |
| RequiresReConsent | Boolean | علامة تشير إلى وجوب إعادة موافقة المستخدم بسبب تحديث نسخة السياسة. |
| ConsentVersion | String | نسخة وثيقة سياسة الموافقة النشطة أثناء التقديم. |

## أفضل الممارسات

| الممارسات الموصى بها | ممارسات يجب تجنبها |
| --- | --- |
| ✅ التحقق من أن مفتاح الغرض يطابق قيود التعبير النمطي للأحرف الصغيرة والأرقام. | ❌ تجنب تعديل صفوف ConsentRecord مباشرة لتفادي كسر سلامة السجل غير القابل للتغيير. |
| ✅ تشغيل وظيفة ConsentExpiryJob الأسبوعية دائماً لفرض إعادة الموافقة عند تحديثات النسخ. | ❌ تجنب تشغيل استعلامات قاعدة بيانات مباشرة على ConsentRecord لفحص أذونات الواجهة الأمامية؛ اقرأ دائماً ConsentSnapshot. |
| ✅ استهلاك أحداث ConsentWithdrawnEvents لـ AstraFlow لتقييد معالجة البيانات اللاحقة. | ❌ تجنب كشف نقاط نهاية تسجيل موافقة خام وغير مصادق عليها. |

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | تسجيل حدث موافقة صريحة أو رفض مع الطابع الزمني وإثبات عنوان IP. | AdminOrUser | `compliance_consent.manage` |
| `POST` | `/api/v1/compliance/consent/withdraw` | سحب موافقة ممنوحة سابقاً | AdminOrUser | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/me` | استرجاع خيارات الموافقة النشطة للمستخدم المصادق عبر جميع الأغراض. | UserOnly | `compliance_consent.view_self` |
| `GET` | `/api/v1/compliance/consent` | سرد سجلات معاملات موافقة المستأجر مع تصفية حسب الغرض والموضوع. | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | استرجاع إحصائيات تبني الموافقة ومعدلات الاشتراك وتوزيع الأغراض. | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/18-module-compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/23-infrastructure)

