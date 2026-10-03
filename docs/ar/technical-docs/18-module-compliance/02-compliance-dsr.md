# طلبات موضوع البيانات (DSR)

الوصف

طلبات موضوع البيانات (DSRs) هي طلبات رسمية من الأفراد لممارسة حقوقهم بموجب قوانين حماية البيانات. تقدم وحدة الامتثال سير عمل DSR متكاملًا ومنظمًا: التقديم والتعيين والمراجعة والمعالجة والإغلاق — مع مسار تدقيق كامل للإضافة فقط وتتبع اتفاقية مستوى الخدمة (SLA).

> [!NOTE]
> **سياسة إنفاذ طلبات أصحاب البيانات (DSR)**
> 
> يتم تتبع كل طلب DSR بشكل غير قابل للتعديل مع التحقق المشفر، والمواعيد النهائية لاتفاقيات SLA، والموافقة متعددة المراحل قبل المسح الدائم للبيانات.

## أنواع الطلبات

يدعم النظام خمسة أنواع DSR كما هو محدد في لوائح GDPR وCCPA:

| نوع الطلب | الوصف | مرجع GDPR |
| --- | --- | --- |
| Access | حق الوصول (المادة 15). يطلب صاحب البيانات قائمة بأغراض المعالجة وفئات البيانات الشخصية والمستلمين. | Article 15 |
| Export | حق نقل البيانات (المادة 20). يطلب صاحب البيانات نسخة مقروءة آليًا من بياناته الشخصية. | Article 20 |
| Erasure | الحق في الحذف / الحق في النسيان (المادة 17). يطلب صاحب البيانات حذف بياناته الشخصية نهائيًا أو إخفاء هويتها. | Article 17 |
| Rectification | حق التصحيح (المادة 16). يطلب صاحب البيانات تصحيح البيانات الشخصية غير الدقيقة أو غير المكتملة. | Article 16 |
| Restriction | حق تقييد المعالجة (المادة 18). يطلب صاحب البيانات تعليق معالجة البيانات مع الاحتفاظ بتخزينها. | Article 18 |

## دورة حياة الطلب

تُمثَّل تذاكر DSR كانتقالات بين الحالات مع دورة مراجعة وبوابات تأكيد السلامة لمنع عمليات الحذف العرضية وغير القابلة للتراجع:

```mermaid
graph TD
    submit(["1. تقديم الطلب"])
    %% submit: يقدم صاحب البيانات طلب DSR عبر SubmitDsrCommand. يتم تعيين الحالة إلى معلق وحساب الموعد النهائي لاتفاقية مستوى الخدمة.
    review(["2. مراجعة المسؤول"])
    %% review: يراجع المسؤول الطلب عبر ReviewDsrCommand، وينقل الحالة إلى مقبول أو مرفوض.
    confirm{{"3. تأكيد الحذف"}}
    %% confirm: تتطلب طلبات الحذف تأكيدًا يدويًا عبر ConfirmErasureCommand، مما يحدد القيمة ErasureConfirmed = true.
    executing{{"4. وظيفة تنفيذ DSR"}}
    %% executing: تقوم وظيفة DsrExecutionJob التي تعمل كل 5 دقائق بمعالجة الطلبات المؤكدة/المقبولة في دفعات تصل إلى 50 عضوًا.
    completed(["5. الحالة: مكتمل"])
    %% completed: تم التنفيذ بنجاح عبر جميع الوحدات، وتخزين الطابع الزمني للاكتمال.
    rejected["الحالة: مرفوض"]
    %% rejected: يتم رفض الطلب من قبل المسؤول أثناء المراجعة. يتم حفظ ملاحظات الحل.
    cancelled["الحالة: ملغى"]
    %% cancelled: يمكن إلغاء الطلبات المعلقة أو قيد المراجعة أو المقبولة يدويًا في أي وقت.
    partial["6. مكتمل جزئيًا"]
    %% partial: إذا فشل أي مزود وحدة، ينتقل DSR إلى مكتمل جزئيًا ويزيد RetryCount (الحد الأقصى 3).
    submit -->|"يعين وينقل إلى قيد المراجعة"| review
    review -->|"مطلوب للحذف"| confirm
    review -->|"يرفض الطلب"| rejected
    confirm -->|"يلتقط للمعالجة"| executing
    executing -->|"تنجح جميع الوحدات"| completed
    executing -->|"تفشل أي وحدة"| partial
    partial -->|"يعيد محاولة الوحدات الفاشلة"| executing
    submit -->|"يلغي الطلب"| cancelled
    review -->|"يلغي الطلب"| cancelled
```

## مسار تنفيذ إخفاء هوية DSR

ينفذ محرك الحذف إخفاء هوية البيانات الشخصية بشكل غير متزامن عبر الوحدات من خلال تطبيق موفرين موزعين:

```mermaid
graph TD
    job(["بدء DsrExecutionJob"])
    %% job: يعمل كل 5 دقائق ويسترجع طلبات الحذف المقبولة والجاهزة للتنفيذ.
    check{{"بوابة فحص السلامة"}}
    %% check: يتحقق من أن ErasureConfirmed = true وأن فترة سماح ErasureExecuteAfter قد انتهت.
    token(["توليد رمز إخفاء الهوية"])
    %% token: يولد رمز إخفاء هوية آمنًا باستخدام SHA-256 بناءً على معرف صاحب البيانات.
    fanout(["توزيع الوحدات"])
    %% fanout: يمر عبر جميع مزودي الامتثال المسجلين الذين ينفذون IUserDataAnonymizer.
    exec{{"تنفيذ بدون تخصيص ذاكرة"}}
    %% exec: ينفذ تحديثات قاعدة البيانات عبر ExecuteUpdateAsync لـ EF Core لمسح حقول PII.
    eval["تقييم النتائج"]
    %% eval: يفحص سجلات تنفيذ الوحدات للتأكد من اكتمالها بنجاح.
    comp(["تعيين الحالة: مكتمل"])
    %% comp: يتم وضع علامة مكتمل على تذكرة DSR وتخزين الطابع الزمني لـ CompletedAt.
    part["تعيين الحالة: مكتمل جزئيًا"]
    %% part: يسجل الخطأ، ويزيد RetryCount، ويضع الوحدات الفاشلة في قائمة الانتظار لإعادة المحاولة (الحد الأقصى 3).
    job -->|"يسترجع الدفعة"| check
    check -->|"إذا تم تجاوز بوابات السلامة"| token
    token -->|"يبني الرمز"| fanout
    fanout -->|"يستدعي أدوات إخفاء الهوية"| exec
    exec -->|"يجمع الحالات"| eval
    eval -->|"إذا نجح الجميع"| comp
    eval -->|"إذا فشل أي منها"| part
```

## تتبع اتفاقية مستوى الخدمة وحسابات المواعيد النهائية

تفرض لوائح الامتثال جداول زمنية صارمة للاستجابة. تقوم SCRIPE تلقائيًا بحساب وتتبع مقاييس اتفاقية مستوى الخدمة على لوحة تحكم المسؤول:

> [!WARNING]
> **منطق الموعد النهائي لاتفاقية مستوى الخدمة**
> 
> يتم حساب المواعيد النهائية عند التقديم بقراءة RegulationProfile النشط (GDPR: 30 يومًا، CCPA: 45 يومًا). يُحسب تقدم أندكس اتفاقية مستوى الخدمة ديناميكيًا كنسبة مئوية: (الوقت الحالي - CreatedAt) / (الموعد النهائي - CreatedAt) * 100.

### محرك التصعيد والتنبيهات

تعمل وظيفة DsrEscalationJob يوميًا في الساعة 08:00 UTC لتقييم استهلاك اتفاقية مستوى الخدمة وتصعيد التذاكر المتأخرة:

## معمارية الموفر القابلة للتوسيع

للحفاظ على الاقتران الضعيف، تتصل وحدة الامتثال بالوحدات الأخرى باستخدام تجريدات IUserDataProvider وIUserDataAnonymizer:

> [!NOTE]
> **التكامل مع وحدة الهوية**
> 
> يصدر IdentityUserDataProvider البيانات الوصفية للملف الشخصي، وجلسات تسجيل الدخول النشطة، والارتباطات الخارجية. يستخدم IdentityUserDataAnonymizer تحديثات قاعدة البيانات عالية الأداء وبدون تخصيص ذاكرة لاستبدال الأسماء برمز إخفاء الهوية، وتنسيق البريد الإلكتروني كـ {token}@anonymized.invalid، وتعيين أرقام الهواتف إلى null، وتعليم عناوين IP للجلسات النشطة كـ 'ANONYMIZED'.

> [!NOTE]
> **التكامل مع وحدة الامتثال**
> 
> يصدر ComplianceUserDataProvider سجلات الطلبات ومدخلات سجل الموافقة. يقوم ComplianceUserDataAnonymizer بمسح المعلومات الشخصية من طلبات DSR السابقة (SubjectEmail وRequesterNotes) وسجلات الموافقة (IpAddress وUserAgent).

## مرجع الكيانات

يخزن المجمع الأساسي لطلبات DSR بيانات التعريف الوصفية، والحالة الحالية، ومعرفات صاحب البيانات المؤكدة، وطوابع وقت التنفيذ.

| الحقل | النوع | الوصف |
| --- | --- | --- |
| Id | Guid | معرف فريد لطلب DSR. |
| TenantId | Guid | مفتاح خارجي يشير إلى سياق المستأجر. |
| SubjectEmail | String | عنوان البريد الإلكتروني لصاحب البيانات (يتم إخفاء هويته عند الحذف). |
| RequestType | Enum | نوع طلب DSR (وصول، تصدير، حذف، تصحيح، تقييد). |
| Status | Enum | الحالة الحالية لدورة حياة الطلب. |
| Deadline | DateTime | الموعد النهائي المحسوب للاستجابة لاتفاقية مستوى الخدمة. |
| ErasureConfirmed | Boolean | علامة منطقية لفتح قفل طلبات الحذف لوظائف الخلفية. |
| ErasureExecuteAfter | DateTime? | حد التنفيذ الذي يفرض فترة السماح التكيفية. |
| ExportFileUrl | String | رابط لتنزيل ملف zip للبيانات المصدرة الموزعة. |
| AssignedTo | Guid? | مفتاح خارجي يشير إلى المسؤول المعين. |
| RetryCount | Integer | عدد محاولات إعادة المحاولة الحالية لتنفيذ الوحدات الفاشلة. |
| CompletedAt | DateTime? | طابع زمني يشير إلى وقت اكتمال DSR. |

## معالجات CQRS وأحداث النطاق

تستفيد معالجة DSR من أوامر واستعلامات CQRS، مما يصدر أحداث النطاق عبر حدود الوحدات لتشغيل أدوات إخفاء الهوية المسجلة.

<!-- SubmitDsrCommandHandler.cs -->
```csharp
public class SubmitDsrCommandHandler : ICommandHandler<SubmitDsrCommand, Guid>
{
    public async Task<Result<Guid>> Handle(SubmitDsrCommand request, CancellationToken ct)
    {
        // 1. Calculate SLA deadline based on regulation profile
        var regulation = await _regulationRepo.GetByCodeAsync(request.RegulationCode, ct);
        var deadline = DateTime.UtcNow.AddDays(regulation.ResponseSlaDays);
        
        // 2. Create the entity
        var dsr = new DataSubjectRequest
        {
            TenantId = _tenantContext.TenantId,
            SubjectEmail = request.SubjectEmail,
            RequestType = request.RequestType,
            RegulationCode = request.RegulationCode,
            Status = DsrStatus.Pending,
            Deadline = deadline
        };
        
        await _repository.AddAsync(dsr, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 3. Domain event triggers webhook
        dsr.AddDomainEvent(new DsrSubmittedEvent(dsr.Id));
        
        return Result<Guid>.Success(dsr.Id);
    }
}
```

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | تقديم تذكرة طلب جديدة لصاحب البيانات (وصول، تصحيح، أو محو). | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | سرد طلبات أصحاب البيانات المقدمة مع مؤشرات الحالة واتفاقية الخدمة. | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | استرجاع حالة دورة الحياة وسجلات الاكتشاف ومرفقات تذكرة الطلب. | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | نقل تذكرة طلب صاحب البيانات إلى المراجعة وتسجيل ملاحظات الضابط. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/confirm` | تنفيذ إجراءات الوفاء بالطلب آلياً وتأكيد إغلاق التذكرة. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` | تعيين تذكرة طلب صاحب البيانات إلى مراجع امتثال أو مسؤول حماية البيانات. | AdminOnly | `compliance_dsr.manage` |

## دليل البدء السريعة

### Step 1: تهيئة بروفايلات الامتثال

قم بتشغيل أداة التهيئة لملء ملفات لوائح GDPR وCCPA مع أيام اتفاقية مستوى الخدمة.

### Step 2: تقديم طلب موضوع بيانات

استخدم نقطة نهاية POST لتسجيل طلب جديد. يتحقق النظام من قيود المدخلات ويحسب الموعد النهائي للاستجابة.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: المراجعة والموافقة

يراجع مسؤول الامتثال المعين التذكرة. تؤدي الموافقة على DSR حذف إلى تعيين فترة السماح وانتظار التأكيد النهائي الحرج.

---

## See Also

- [وحدة الامتثال](../../technical-docs/18-module-compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/23-infrastructure)

