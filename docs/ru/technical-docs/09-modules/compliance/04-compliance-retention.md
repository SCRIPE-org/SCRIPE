# Политики хранения данных

Определите периоды хранения данных и автоматические действия по истечении срока (Удаление или Анонимизация) для соблюдения статьи 5(1)(e) GDPR.

Политики хранения данных определяют, как долго должны храниться определенные категории данных и что происходит по истечении срока. NEXORA применяет эти политики автоматически с помощью фоновых заданий, устраняя ручное управление.

> [!WARNING]
> **[modules.compliance.retention.warningTitle]**
> 
> [modules.compliance.retention.warningContent]

## [modules.compliance.retention.flowTitle]

[modules.compliance.retention.flowIntro]

```mermaid
graph TD
    policy(["Политика хранения"])
    %% policy: Определяет тип сущности, срок хранения и стратегию уничтожения
    enforcement(["Задание по хранению"])
    %% enforcement: Еженедельное задание для оценки политик
    execution{{"Выполнение хранения"}}
    %% execution: Журнал аудита действия по уничтожению
    action(["Уничтожение данных"])
    %% action: Жесткое удаление или анонимизация через ISuspendableModule
    policy -->|"сканируется"| enforcement
    enforcement -->|"запускает"| action
    action -->|"логирует"| execution
```

## Действия по истечении

По истечении периода хранения NEXORA применяет одно из двух действий:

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

| [modules.compliance.retention.field] | [modules.compliance.retention.type] | Определите периоды хранения данных и автоматические действия по истечении срока (Удаление или Анонимизация) для соблюдения статьи 5(1)(e) GDPR. |
| --- | --- | --- |
| EntityName | String | [modules.compliance.retention.fEntityName] |
| RetentionDays | Int32 | [modules.compliance.retention.fRetentionDays] |
| ActionType | Enum | [modules.compliance.retention.fActionType] |
| IsActive | Boolean | [modules.compliance.retention.fIsActive] |
| LastExecutedAt | DateTime? | [modules.compliance.retention.fLastExecutedAt] |

## API Endpoint

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | [modules.compliance.retention.epList] | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | [modules.compliance.retention.epUpdate] | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | [modules.compliance.retention.epExecutions] | AdminOnly | `compliance_retention.view` |

---

## See Also

- [Модуль соответствия (Compliance)](../../technical-docs/09-modules/compliance)
- [Фоновые задачи (Background Jobs)](../../technical-docs/07-infrastructure)

