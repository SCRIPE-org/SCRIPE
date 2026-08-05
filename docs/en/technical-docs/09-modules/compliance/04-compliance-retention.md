# Data Retention Policies

Define data retention periods and automated expiry actions (Delete or Anonymize) for GDPR Article 5(1)(e) compliance.

Data Retention Policies define how long specific categories of data must be kept and what happens when the retention period expires. SCRIPE enforces these policies automatically via background jobs, removing the manual overhead of managing data lifecycles.

> [!WARNING]
> **[modules.compliance.retention.warningTitle]**
> 
> [modules.compliance.retention.warningContent]

## [modules.compliance.retention.flowTitle]

[modules.compliance.retention.flowIntro]

```mermaid
graph TD
    trigger(["[modules.compliance.retention.nodeTrigger]"])
    %% trigger: [modules.compliance.retention.descTrigger]
    fetch(["[modules.compliance.retention.nodeFetch]"])
    %% fetch: [modules.compliance.retention.descFetch]
    loop{{"[modules.compliance.retention.nodeLoop]"}}
    %% loop: [modules.compliance.retention.descLoop]
    execution(["Retention Execution"])
    %% execution: Audit trail of the destruction action
    anonymizers(["[modules.compliance.retention.nodeAnonymizers]"])
    %% anonymizers: [modules.compliance.retention.descAnonymizers]
    destruct(["[modules.compliance.retention.nodeDestruct]"])
    %% destruct: [modules.compliance.retention.descDestruct]
    complete(["[modules.compliance.retention.nodeComplete]"])
    %% complete: [modules.compliance.retention.descComplete]
    audit(["[modules.compliance.retention.nodeAudit]"])
    %% audit: [modules.compliance.retention.descAudit]
    trigger -->|"[modules.compliance.retention.connTriggerFetch]"| fetch
    fetch -->|"[modules.compliance.retention.connFetchLoop]"| loop
    loop -->|"[modules.compliance.retention.connLoopExec]"| execution
    execution -->|"[modules.compliance.retention.connExecAnon]"| anonymizers
    anonymizers -->|"[modules.compliance.retention.connAnonDestruct]"| destruct
    destruct -->|"[modules.compliance.retention.connDestructComplete]"| complete
    complete -->|"[modules.compliance.retention.connCompleteAudit]"| audit
```

## Expiry Actions

When a retention period expires, SCRIPE applies one of two actions:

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

| [modules.compliance.retention.field] | [modules.compliance.retention.type] | Define data retention periods and automated expiry actions (Delete or Anonymize) for GDPR Article 5(1)(e) compliance. |
| --- | --- | --- |
| TenantId | Guid | [modules.compliance.retention.fTenantId] |
| RegulationProfileId | Guid | [modules.compliance.retention.fRegulationProfileId] |
| Name | String | [modules.compliance.retention.fName] |
| Description | String? | [modules.compliance.retention.fDescription] |
| Category | Enum | [modules.compliance.retention.fCategory] |
| RetentionDays | Int32 | [modules.compliance.retention.fRetentionDays] |
| MinRetentionDays | Int32 | [modules.compliance.retention.fMinRetentionDays] |
| MaxRetentionDays | Int32 | [modules.compliance.retention.fMaxRetentionDays] |
| ExpiryAction | String | [modules.compliance.retention.fExpiryAction] |
| NextEvaluationAt | DateTime | [modules.compliance.retention.fNextEvaluationAt] |
| IsActive | Boolean | [modules.compliance.retention.fIsActive] |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | [modules.compliance.retention.epList] | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | [modules.compliance.retention.epUpdate] | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | [modules.compliance.retention.epExecutions] | AdminOnly | `compliance_retention.view` |

---

## See Also

- [Compliance Module](../../technical-docs/09-modules/compliance)
- [Background Jobs](../../technical-docs/07-infrastructure)

