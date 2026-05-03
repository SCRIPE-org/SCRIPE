# تقارير الامتثال

إنشاء تقارير امتثال غير متزامنة جاهزة للتدقيق (نظرة عامة على GDPR، ملخص DSR، تدقيق الموافقة، تحليل الاحتفاظ، تصدير جرد البيانات).

تقارير الامتثال هي مستندات تُنشأ بشكل غير متزامن وتوفر ملخصات جاهزة للتدقيق لوضع الامتثال لديك. تُنشأ التقارير في الخلفية وتُخزَّن للتنزيل عند الجاهزية.

> [!TIP]
> **[modules.compliance.reports.infoTitle]**
> 
> [modules.compliance.reports.infoContent]

## [modules.compliance.reports.generationTitle]

[modules.compliance.reports.generationIntro]

| [modules.compliance.reports.reportType] | [modules.compliance.reports.reportDesc] | [modules.compliance.reports.reportAudience] |
| --- | --- | --- |
| GDPR Overview | [modules.compliance.reports.gdprDesc] | [modules.compliance.reports.gdprAudience] |
| DSR Summary | [modules.compliance.reports.dsrDesc] | [modules.compliance.reports.dsrAudience] |
| Consent Audit | [modules.compliance.reports.consentAuditDesc] | [modules.compliance.reports.consentAudience] |
| Retention Log | [modules.compliance.reports.retentionLogDesc] | [modules.compliance.reports.retentionAudience] |
| Data Inventory | [modules.compliance.reports.inventoryDesc] | [modules.compliance.reports.inventoryAudience] |

## الإنشاء غير المتزامن

تُنشأ التقارير بشكل غير متزامن لتجنب حجب طلبات HTTP لمجموعات البيانات الكبيرة. عند طلب تقرير، ينشئ النظام فوراً سجل ComplianceReport بقيمة IsReady=false ويضع مهمة الإنشاء في قائمة الانتظار. تحقق من قائمة التقارير لمراقبة متى تصبح IsReady صحيحة.

> [!NOTE]
> **[modules.compliance.reports.formatsTitle]**
> 
> [modules.compliance.reports.formatsContent]

```mermaid
graph LR
    queue(["[modules.compliance.reports.nodeQueue]"])
    job{{"[modules.compliance.reports.nodeJob]"}}
    ready(["[modules.compliance.reports.nodeReady]"])
    download(["[modules.compliance.reports.nodeDownload]"])
    queue --> job
    job --> ready
    ready --> download
```

## [modules.compliance.reports.codeTitle]

[modules.compliance.reports.codeIntro]

<!-- GenerateReportCommand.cs -->
```csharp
public class GenerateReportCommandHandler : IRequestHandler<GenerateReportCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(GenerateReportCommand request, CancellationToken ct)
    {
        // 1. Create pending report record
        var report = new ComplianceReport
        {
            TenantId = _tenantContext.TenantId,
            ReportType = request.ReportType,
            Title = $"Compliance Report - {request.ReportType}",
            Status = ReportStatus.Pending
        };
        
        await _repository.AddAsync(report, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 2. Queue background job
        BackgroundJob.Enqueue<IReportGeneratorJob>(x => x.GenerateAsync(report.Id, ct));
        
        return Result<Guid>.Success(report.Id);
    }
}
```

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` | [modules.compliance.reports.epGenerate] | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` | [modules.compliance.reports.epList] | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` | [modules.compliance.reports.epGet] | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | [modules.compliance.reports.epDownload] | AdminOnly | `compliance_reports.view` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)

