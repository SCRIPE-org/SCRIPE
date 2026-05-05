# 数据保留政策

定义数据保留期和自动过期操作（删除或匿名化），以遵守GDPR第5(1)(e)条。

数据保留政策定义必须将特定类别的数据保留多长时间，以及保留期满后会发生什么。NEXORA通过后台作业自动执行这些政策，消除了管理数据生命周期的手动开销。

> [!WARNING]
> **[modules.compliance.retention.warningTitle]**
> 
> [modules.compliance.retention.warningContent]

## [modules.compliance.retention.flowTitle]

[modules.compliance.retention.flowIntro]

```mermaid
graph TD
    policy(["保留政策"])
    %% policy: 定义实体类型、寿命限制和销毁策略
    enforcement(["保留执行作业"])
    %% enforcement: 每周作业以评估政策
    execution{{"保留执行"}}
    %% execution: 销毁操作的审计跟踪
    action(["数据销毁"])
    %% action: 通过ISuspendableModule硬删除或匿名化
    policy -->|"扫描者"| enforcement
    enforcement -->|"触发"| action
    action -->|"记录"| execution
```

## 过期操作

当保留期满时，NEXORA应用两种操作之一：

| [modules.compliance.retention.actionType] | [modules.compliance.retention.actionDesc] | [modules.compliance.retention.actionUseCases] |
| --- | --- | --- |
| Hard Delete | [modules.compliance.retention.actionDeleteDesc] | [modules.compliance.retention.actionDeleteUses] |
| Soft Delete | [modules.compliance.retention.actionSoftDesc] | [modules.compliance.retention.actionSoftUses] |
| Anonymize | [modules.compliance.retention.actionAnonDesc] | [modules.compliance.retention.actionAnonUses] |

## [modules.compliance.retention.codeTitle]

[modules.compliance.retention.codeIntro]

<!-- RetentionEnforcementJob.cs -->
```csharp
public class RetentionEnforcementJob : IAutoRegisteredJob
{
    public string JobId => "compliance-retention-enforcement";
    public string CronExpression => "0 2 * * *"; // Run daily at 2 AM

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var policies = await _dbContext.RetentionPolicies
            .Where(p => p.IsActive)
            .ToListAsync(ct);
            
        foreach (var policy in policies)
        {
            var execution = new RetentionExecution { PolicyId = policy.Id };
            try
            {
                var affectedCount = await _retentionExecutor.ExecutePolicyAsync(policy, ct);
                execution.Status = ExecutionStatus.Completed;
                execution.RecordsAffected = affectedCount;
            }
            catch (Exception ex)
            {
                execution.Status = ExecutionStatus.Failed;
                execution.ErrorMessage = ex.Message;
            }
            await _dbContext.RetentionExecutions.AddAsync(execution, ct);
        }
        await _dbContext.SaveChangesAsync(ct);
    }
}
```

## [modules.compliance.retention.entitiesTitle]

[modules.compliance.retention.entitiesIntro]

| [modules.compliance.retention.field] | [modules.compliance.retention.type] | 定义数据保留期和自动过期操作（删除或匿名化），以遵守GDPR第5(1)(e)条。 |
| --- | --- | --- |
| EntityName | String | [modules.compliance.retention.fEntityName] |
| RetentionDays | Int32 | [modules.compliance.retention.fRetentionDays] |
| ActionType | Enum | [modules.compliance.retention.fActionType] |
| IsActive | Boolean | [modules.compliance.retention.fIsActive] |
| LastExecutedAt | DateTime? | [modules.compliance.retention.fLastExecutedAt] |

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | [modules.compliance.retention.epList] | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | [modules.compliance.retention.epUpdate] | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | [modules.compliance.retention.epExecutions] | AdminOnly | `compliance_retention.view` |

---

## See Also

- [合规模块](../../technical-docs/09-modules/compliance)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)

