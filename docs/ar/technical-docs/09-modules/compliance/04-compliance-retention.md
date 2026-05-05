# سياسات الاحتفاظ بالبيانات

تحديد فترات الاحتفاظ بالبيانات وإجراءات انتهاء الصلاحية الآلية (حذف أو إخفاء هوية) للامتثال للمادة 5(1)(ه) من GDPR.

تحدد سياسات الاحتفاظ بالبيانات المدة التي يجب فيها الاحتفاظ بفئات محددة من البيانات وما يحدث عند انتهاء فترة الاحتفاظ. تطبق NEXORA هذه السياسات تلقائياً عبر مهام الخلفية.

> [!WARNING]
> **[modules.compliance.retention.warningTitle]**
> 
> [modules.compliance.retention.warningContent]

## [modules.compliance.retention.flowTitle]

[modules.compliance.retention.flowIntro]

```mermaid
graph TD
    policy(["سياسة الاحتفاظ"])
    %% policy: تحدد نوع الكيان، والحد العمري، واستراتيجية الإتلاف
    enforcement(["مهمة تنفيذ الاحتفاظ"])
    %% enforcement: مهمة أسبوعية لتقييم السياسات
    execution{{"تنفيذ الاحتفاظ"}}
    %% execution: مسار تدقيق لإجراء الإتلاف
    action(["إتلاف البيانات"])
    %% action: حذف نهائي أو إخفاء الهوية عبر الوحدة القابلة للتعليق
    policy -->|"فُحصت بواسطة"| enforcement
    enforcement -->|"يثير"| action
    action -->|"سجلات"| execution
```

## إجراءات انتهاء الصلاحية

عند انتهاء فترة الاحتفاظ، تطبق NEXORA أحد إجراءين:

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

| [modules.compliance.retention.field] | [modules.compliance.retention.type] | تحديد فترات الاحتفاظ بالبيانات وإجراءات انتهاء الصلاحية الآلية (حذف أو إخفاء هوية) للامتثال للمادة 5(1)(ه) من GDPR. |
| --- | --- | --- |
| EntityName | String | [modules.compliance.retention.fEntityName] |
| RetentionDays | Int32 | [modules.compliance.retention.fRetentionDays] |
| ActionType | Enum | [modules.compliance.retention.fActionType] |
| IsActive | Boolean | [modules.compliance.retention.fIsActive] |
| LastExecutedAt | DateTime? | [modules.compliance.retention.fLastExecutedAt] |

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | [modules.compliance.retention.epList] | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | [modules.compliance.retention.epUpdate] | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | [modules.compliance.retention.epExecutions] | AdminOnly | `compliance_retention.view` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)

