# Data Retention Policies

Define data retention periods and automated expiry actions (Delete or Anonymize) for GDPR Article 5(1)(e) compliance.

Data Retention Policies define how long specific categories of data must be kept and what happens when the retention period expires. SCRIPE enforces these policies automatically via background jobs, removing the manual overhead of managing data lifecycles.

> [!WARNING]
> **Irreversible Action Warning**
> 
> Retention policy executions permanently delete or anonymize expired records. Policies must be reviewed thoroughly before enabling automated execution.

## Retention Policy Evaluation Flow

The automated retention engine scans database tables periodically, evaluating record age against configured retention thresholds.

```mermaid
graph TD
    trigger(["Cron Trigger"])
    %% trigger: Recurring background job triggers retention policy evaluation.
    fetch(["Policy Fetch"])
    %% fetch: Queries active retention policies and jurisdiction profiles for tenant.
    loop{{"Batch Iterator"}}
    %% loop: Iterates through candidate expired entities in manageable transactional batches.
    execution(["Retention Execution"])
    %% execution: Audit trail of the destruction action
    anonymizers(["Anonymization Engine"])
    %% anonymizers: Applies cryptographic masking or pseudorandom hashing to sensitive PII.
    destruct(["Destruction Worker"])
    %% destruct: Executes cascading hard deletion of records past maximum retention.
    complete(["Cycle Completion"])
    %% complete: Finalizes execution state, updates metrics, and releases locks.
    audit(["Immutable Audit Log"])
    %% audit: Appends tamper-evident execution receipt to compliance audit trail.
    trigger -->|"Trigger to Policy Fetch"| fetch
    fetch -->|"Policies to Batch Iterator"| loop
    loop -->|"Batch to Execution"| execution
    execution -->|"Execution to Anonymization"| anonymizers
    anonymizers -->|"Anonymization to Destruction"| destruct
    destruct -->|"Destruction to Cycle Finalization"| complete
    complete -->|"Finalization to Audit Trail"| audit
```

## Expiry Actions

When a retention period expires, SCRIPE applies one of two actions:

| Action Type | Description | Primary Use Cases |
| --- | --- | --- |
| Hard Delete | Permanently purges matching records and dependencies from physical storage. | Statutory mandatory deletion, temporary cache files, transient sessions. |
| Soft Delete | Marks records as inactive and excluded from operational queries while preserving history. | Standard business entities requiring legal hold or graceful user deactivation. |
| Anonymize | Replaces PII with pseudonymized tokens while retaining aggregated reporting metrics. | Financial transactions, analytics events, order histories, billing ledgers. |

## Retention Policy Service Registration

Registering custom retention evaluators and scheduling Hangfire recurring execution jobs.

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

## Retention Data Model

Configurable retention rules specifying target entities, retention periods in days, and disposal actions (Anonymize or Purge).

| Field Name | Data Type | Define data retention periods and automated expiry actions (Delete or Anonymize) for GDPR Article 5(1)(e) compliance. |
| --- | --- | --- |
| TenantId | Guid | Tenant workspace owning this retention policy rule. |
| RegulationProfileId | Guid | Jurisdiction regulation profile governing this retention policy. |
| Name | String | Descriptive name of the retention policy. |
| Description | String? | Detailed business justification and scope of the retention policy. |
| Category | Enum | Target data category governed by this retention schedule. |
| RetentionDays | Int32 | Default retention period duration in days before action is executed. |
| MinRetentionDays | Int32 | Minimum statutory holding period before deletion is legally permissible. |
| MaxRetentionDays | Int32 | Maximum allowable storage duration under GDPR storage limitation principle. |
| ExpiryAction | String | Automated action executed upon expiry (Delete, SoftDelete, or Anonymize). |
| NextEvaluationAt | DateTime | Timestamp scheduled for the next automated policy evaluation run. |
| IsActive | Boolean | Whether the retention policy is active and enforced by background workers. |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | List all configured retention policies and schedules for the tenant. | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | Update retention threshold days, expiry actions, or active status. | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | Retrieve historical retention execution logs and purged record counts. | AdminOnly | `compliance_retention.view` |

---

## See Also

- [Compliance Module](../../technical-docs/18-module-compliance)
- [Background Jobs](../../technical-docs/23-infrastructure)

