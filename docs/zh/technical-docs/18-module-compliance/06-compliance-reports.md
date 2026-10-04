# 合规报告

生成异步的支持审计的合规报告（GDPR概览、DSR摘要、同意审计、保留分析、数据清单导出）。

合规报告是异步生成的文档，可提供合规状态的审计就绪摘要。报告在后台生成，准备好后即存储供下载，支持监管检查、内部审计和高管汇报。

> [!TIP]
> **合规审计就绪的权威综合报告**
> 
> 一键生成具备密码学校验有效性的全景合规报告，全面涵盖 DSR 履约台账、知情同意轨迹、留存清理及 RoPA 资料。

## 权威报告离线渲染生成引擎

后台离线任务调度管道从全量合规子系统中高速抽取审计证据，并封装为国际标准数据交付格式。

| 合规报告类别 | 覆盖范围与内容摘要 | 目标呈报受众 |
| --- | --- | --- |
| GDPR Overview | 全面涵盖同意记录、数据权利请求总量及资产清单的综合审计快照。 | 企业数据保护官（DPO）、行业监管机构、外部独立审计专员。 |
| DSR Summary | 针对数据主体已提交、已履约和逾期请求的多维度统计透视分析。 | 隐私合规主管、常年法律顾问、用户运营体验总监。 |
| Consent Audit | 用户知情同意与主动撤回行为全生命周期的完整时间序列审计凭据。 | 国家隐私监管部门、内部风险控制委员会、首席信息安全官。 |
| Retention Log | 详述已销毁记录、字段脱敏动作及执行时间戳的存留处置审计凭证。 | 基础设施系统管理员、数据库合规审计人员、核心数据控制者。 |
| Data Inventory | 全面编目所有映射个人信息的 GDPR 第30条处理活动记录正式文件。 | 行业监管部门、企业风控合规委员会、外部法务审查团队。 |

## 异步生成

报告是异步生成的，以避免阻塞大型数据集的HTTP请求。当您请求一份报告时，系统立即创建IsReady=false的ComplianceReport记录并对生成作业进行排队。轮询报告列表以检查IsReady何时变为true。

> [!NOTE]
> **多类型导出交付格式矩阵**
> 
> 支持导出结构化 JSON、表格化 CSV、排版级 PDF 以及附带数字签名的防伪归档包，满足监管当面核验要求。

```mermaid
graph LR
    queue(["任务已入队"])
    job{{"后台编译执行"}}
    ready(["报告生成完毕"])
    download(["安全授权下载"])
    queue --> job
    job --> ready
    ready --> download
```

## 合规报告生成统一调度指令

分发报告生成作业，支持自定义时间范围跨度、法律法规档案过滤器及输出媒介规格参数。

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
| `POST` | `/api/v1/compliance/reports/generate` | 向系统任务队列投递一个新的合规审计报告异步生成作业。 | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` | 查询当前租户已成功编译的历史合规报告及正在进行的导出任务。 | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` | 检索指定合规报告的编译进度元数据、执行状态与下载授权凭据。 | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | 通过端到端加密通道安全调取并下载已生成完备的合规归档报告。 | AdminOnly | `compliance_reports.view` |

---

## See Also

- [合规模块](../../technical-docs/18-module-compliance)

