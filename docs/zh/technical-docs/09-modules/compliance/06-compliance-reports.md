# 合规报告

生成异步的支持审计的合规报告（GDPR概览、DSR摘要、同意审计、保留分析、数据清单导出）。

合规报告是异步生成的文档，可提供合规状态的审计就绪摘要。报告在后台生成，准备好后即存储供下载，支持监管检查、内部审计和高管汇报。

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

## 异步生成

报告是异步生成的，以避免阻塞大型数据集的HTTP请求。当您请求一份报告时，系统立即创建IsReady=false的ComplianceReport记录并对生成作业进行排队。轮询报告列表以检查IsReady何时变为true。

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
public class GenerateReportCommandHandler : ICommandHandler<GenerateReportCommand, Guid>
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

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` | [modules.compliance.reports.epGenerate] | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` | [modules.compliance.reports.epList] | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` | [modules.compliance.reports.epGet] | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | [modules.compliance.reports.epDownload] | AdminOnly | `compliance_reports.view` |

---

## See Also

- [合规模块](../../technical-docs/09-modules/compliance)

