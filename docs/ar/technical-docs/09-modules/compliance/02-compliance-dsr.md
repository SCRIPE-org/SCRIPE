# طلبات موضوع البيانات (DSR)

إدارة طلبات حقوق GDPR/CCPA — تصدير، حذف، تصحيح، وتقييد — مع تتبع دورة الحياة الكاملة.

طلبات موضوع البيانات (DSR) هي طلبات رسمية من الأفراد لممارسة حقوقهم بموجب قوانين حماية البيانات. تقدم وحدة الامتثال سير عمل DSR كاملاً: التقديم والتعيين والمعالجة والإغلاق — مع مسار تدقيق كامل وتتبع معدل الاستجابة.

> [!NOTE]
> **[modules.compliance.dsr.infoTitle]**
> 
> [modules.compliance.dsr.infoContent]

## أنواع الطلبات

يدعم النظام أربعة أنواع DSR كما هو محدد في المادة 17 من GDPR وCCPA:

| [modules.compliance.dsr.typesType] | [modules.compliance.dsr.typesDesc] | [modules.compliance.dsr.typesGdpr] |
| --- | --- | --- |
| Access | [modules.compliance.dsr.typesAccessDesc] | Article 15 |
| Export | [modules.compliance.dsr.typesExportDesc] | Article 20 |
| Erasure | [modules.compliance.dsr.typesErasureDesc] | Article 17 |
| Rectification | [modules.compliance.dsr.typesRectificationDesc] | Article 16 |
| Restriction | [modules.compliance.dsr.typesRestrictionDesc] | Article 18 |

## دورة حياة الطلب

تمر طلبات DSR عبر مجموعة محددة من الحالات من التقديم حتى الإغلاق:

```mermaid
graph TD
    create(["تقديم الطلب"])
    %% create: يطلب الموضوع التصدير أو الحذف أو التصحيح
    pending(["الحالة: معلق"])
    %% pending: يتم تسجيل الطلب، ويتم حساب الموعد النهائي لاتفاقية مستوى الخدمة
    processing{{"الحالة: قيد المعالجة"}}
    %% processing: تبدأ مهمة تنفيذ طلب موضوع البيانات بمعالجة الوحدات عبر الوحدة القابلة للتعليق
    approval["في انتظار المسؤول"]
    %% approval: تتطلب الإجراءات الجذرية (الحذف) تأكيدًا يدويًا من المسؤول
    completed(["الحالة: مكتمل"])
    %% completed: تم إنشاء التصدير أو مسح البيانات؛ تم استيفاء اتفاقية مستوى الخدمة
    rejected["الحالة: مرفوض"]
    %% rejected: تم رفض الطلب من قبل المسؤول مع ملاحظات الحل
    create -->|"يبدأ"| pending
    pending -->|"تلتقط مهمة الخلفية"| processing
    processing -->|"إذا تمت المعالجة تلقائيًا (تصدير)"| completed
    processing -->|"إذا كان جذريًا (حذف)"| approval
    approval -->|"يؤكد المسؤول"| completed
    approval -->|"يرفض المسؤول"| rejected
```

## [modules.compliance.dsr.slaTitle]

[modules.compliance.dsr.slaIntro]

> [!WARNING]
> **[modules.compliance.dsr.slaWarningTitle]**
> 
> [modules.compliance.dsr.slaWarningContent]

## الكيانات

[modules.compliance.dsr.entitiesIntro]

| [modules.compliance.dsr.field] | [modules.compliance.dsr.type] | إدارة طلبات حقوق GDPR/CCPA — تصدير، حذف، تصحيح، وتقييد — مع تتبع دورة الحياة الكاملة. |
| --- | --- | --- |
| Id | Guid | [modules.compliance.dsr.fId] |
| TenantId | Guid | [modules.compliance.dsr.fTenantId] |
| SubjectEmail | String | [modules.compliance.dsr.fSubjectEmail] |
| RequestType | Enum | [modules.compliance.dsr.fRequestType] |
| Status | Enum | [modules.compliance.dsr.fStatus] |
| Deadline | DateTime | [modules.compliance.dsr.fDeadline] |
| ErasureConfirmed | Boolean | [modules.compliance.dsr.fErasureConfirmed] |
| ExportFileUrl | String | [modules.compliance.dsr.fExportFileUrl] |
| AssignedTo | Guid? | [modules.compliance.dsr.fAssignedTo] |

## [modules.compliance.dsr.handlersTitle]

[modules.compliance.dsr.handlersIntro]

<!-- SubmitDsrCommandHandler.cs -->
<!-- highlight lines: 9, 13, 20 -->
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

## [modules.compliance.dsr.webhooksTitle]

[modules.compliance.dsr.webhooksIntro]

> [!TIP]
> **[modules.compliance.dsr.webhooksSuccessTitle]**
> 
> [modules.compliance.dsr.webhooksSuccessContent]

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | [modules.compliance.dsr.epSubmit] | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | [modules.compliance.dsr.epList] | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | [modules.compliance.dsr.epGet] | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | [modules.compliance.dsr.epReview] | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` | [modules.compliance.dsr.epAssign] | AdminOnly | `compliance_dsr.manage` |

## [modules.compliance.dsr.quickStartTitle]

### Step 1: [modules.compliance.dsr.step1Title]

[modules.compliance.dsr.step1Content]

### Step 2: [modules.compliance.dsr.step2Title]

[modules.compliance.dsr.step2Content]

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: [modules.compliance.dsr.step3Title]

[modules.compliance.dsr.step3Content]

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)

