# Políticas de Retención de Datos

Definir periodos de retención de datos y acciones automatizadas de expiración para el cumplimiento del Artículo 5(1)(e) del GDPR.

Las Políticas de Retención de Datos definen cuánto tiempo se deben conservar las categorías de datos. NEXORA hace cumplir estas políticas automáticamente a través de trabajos en segundo plano.

> [!WARNING]
> **[modules.compliance.retention.warningTitle]**
> 
> [modules.compliance.retention.warningContent]

## [modules.compliance.retention.flowTitle]

[modules.compliance.retention.flowIntro]

```mermaid
graph TD
    policy(["Política de Retención"])
    %% policy: Define el tipo de entidad, límite de edad y estrategia
    enforcement(["Tarea de Aplicación de Retención"])
    %% enforcement: Tarea semanal para evaluar políticas
    execution{{"Ejecución de Retención"}}
    %% execution: Pista de auditoría de la acción de destrucción
    action(["Destrucción de Datos"])
    %% action: Eliminación forzada o Anonimización
    policy -->|"escaneado por"| enforcement
    enforcement -->|"desencadena"| action
    action -->|"registra"| execution
```

## Acciones de Expiración

Al expirar, NEXORA aplica una de dos acciones:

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

| [modules.compliance.retention.field] | [modules.compliance.retention.type] | Definir periodos de retención de datos y acciones automatizadas de expiración para el cumplimiento del Artículo 5(1)(e) del GDPR. |
| --- | --- | --- |
| EntityName | String | [modules.compliance.retention.fEntityName] |
| RetentionDays | Int32 | [modules.compliance.retention.fRetentionDays] |
| ActionType | Enum | [modules.compliance.retention.fActionType] |
| IsActive | Boolean | [modules.compliance.retention.fIsActive] |
| LastExecutedAt | DateTime? | [modules.compliance.retention.fLastExecutedAt] |

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | [modules.compliance.retention.epList] | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | [modules.compliance.retention.epUpdate] | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | [modules.compliance.retention.epExecutions] | AdminOnly | `compliance_retention.view` |

---

## See Also

- [Módulo de Cumplimiento](../../technical-docs/09-modules/compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)

