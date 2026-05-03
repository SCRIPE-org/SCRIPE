# طلبات موضوع البيانات (DSR)

إدارة طلبات حقوق GDPR/CCPA — تصدير، حذف، تصحيح، وتقييد — مع تتبع دورة الحياة الكاملة.

طلبات موضوع البيانات (DSR) هي طلبات رسمية من الأفراد لممارسة حقوقهم بموجب قوانين حماية البيانات. تقدم وحدة الامتثال سير عمل DSR كاملاً: التقديم والتعيين والمعالجة والإغلاق — مع مسار تدقيق كامل وتتبع معدل الاستجابة.

## دورة حياة الطلب

تمر طلبات DSR عبر مجموعة محددة من الحالات من التقديم حتى الإغلاق:

**[modules.compliance.dsr.lifecycleFlowTitle]**

```mermaid
graph TD
    create(["Submit Request"])
    %% create: Subject requests Export, Erasure, or Rectification
    pending(["Status: Pending"])
    %% pending: Request is logged, SLA deadline calculated
    processing{{"Status: Processing"}}
    %% processing: DsrExecutionJob begins processing modules via ISuspendableModule
    approval["Wait For Admin"]
    %% approval: Nuclear actions (Erasure) require manual admin confirmation
    completed(["Status: Completed"])
    %% completed: Export generated or data erased; SLA fulfilled
    rejected(["Status: Rejected"])
    %% rejected: Request denied by admin with resolution notes
    create -->|"initiates"| pending
    pending -->|"background job picks up"| processing
    processing -->|"if auto-processed (Export)"| completed
    processing -->|"if nuclear (Erasure)"| approval
    approval -->|"admin confirms"| completed
    approval -->|"admin rejects"| rejected
```

## [modules.compliance.dsr.entitiesTitle]

| [modules.compliance.dsr.entityName] | [modules.compliance.dsr.entityDesc] |
| --- | --- |
| DataSubjectRequest | [modules.compliance.dsr.entityDsrDesc] |
| DsrModuleExecution | [modules.compliance.dsr.entityModuleDesc] |
| DsrStatusHistory | [modules.compliance.dsr.entityStatusDesc] |

## [modules.compliance.dsr.codeTitle]

<!-- DataSubjectRequest.cs — Core Fields -->
<!-- highlight lines: 9, 13, 20 -->
```csharp
public class DataSubjectRequest : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    public SubjectType SubjectType { get; set; }
    public Guid SubjectId { get; set; }
    
    public DsrRequestType RequestType { get; set; }
    public DsrStatus Status { get; set; } = DsrStatus.Pending;
    
    // SLA deadline calculated from RegulationProfile
    public DateTime Deadline { get; set; }
    
    // Nuclear action confirmation
    public bool ErasureConfirmed { get; set; }
    
    // Export file signed URL (AES Encrypted)
    [MaxLength(2000)]
    public string? ExportFileUrl { get; set; }
}
```

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)

