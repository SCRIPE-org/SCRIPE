# Políticas de Retención de Datos

Definir periodos de retención de datos y acciones automatizadas de expiración para el cumplimiento del Artículo 5(1)(e) del GDPR.

Las Políticas de Retención de Datos definen cuánto tiempo se deben conservar las categorías de datos. SCRIPE hace cumplir estas políticas automáticamente a través de trabajos en segundo plano.

> [!WARNING]
> **Aviso: Operación Irreversible**
> 
> La ejecución de reglas de custodia elimina o anonimiza datos definitivamente. Revise las políticas antes de activarlas en modo automático.

## Flujo de Evaluación de Custodia

El motor automatizado inspecciona las tablas periódicamente cotejando la antigüedad con los límites fijados.

```mermaid
graph TD
    trigger(["Disparador Cron"])
    %% trigger: Trabajo programado en segundo plano que evalúa las políticas de retención.
    fetch(["Obtención de Políticas"])
    %% fetch: Consulta las políticas de retención activas y los perfiles legales del arrendatario.
    loop{{"Iterador por Lotes"}}
    %% loop: Itera sobre entidades expiradas en lotes transaccionales controlados.
    execution(["Ejecución de Retención"])
    %% execution: Pista de auditoría de la acción de destrucción
    anonymizers(["Motor de Anonimización"])
    %% anonymizers: Aplica enmascaramiento criptográfico o seudonimización a datos sensibles.
    destruct(["Ejecutor de Destrucción"])
    %% destruct: Aplica eliminación física en cascada a los registros que superan la retención máxima.
    complete(["Finalización del Ciclo"])
    %% complete: Cierra el estado de ejecución, actualiza métricas y libera bloqueos.
    audit(["Registro de Auditoría"])
    %% audit: Agrega comprobante de ejecución inmutable al historial de cumplimiento.
    trigger -->|"Disparador a Obtención de Políticas"| fetch
    fetch -->|"Políticas a Iterador por Lotes"| loop
    loop -->|"Lote a Ejecución"| execution
    execution -->|"Ejecución a Anonimización"| anonymizers
    anonymizers -->|"Anonimización a Destrucción"| destruct
    destruct -->|"Destrucción a Finalización"| complete
    complete -->|"Finalización a Auditoría"| audit
```

## Acciones de Expiración

Al expirar, SCRIPE aplica una de dos acciones:

| Tipo de Acción | Descripción | Casos de Uso Principales |
| --- | --- | --- |
| Hard Delete | Elimina de forma permanente y física los registros coincidentes y dependencias. | Supresión obligatoria por ley, archivos temporales de caché, sesiones caducadas. |
| Soft Delete | Marca registros como inactivos y los excluye de consultas conservando historial. | Entidades comerciales sujetas a retención legal o desactivación de cuentas. |
| Anonymize | Reemplaza datos personales por tokens conservando agregados estadísticos. | Transacciones financieras, analítica, historial de compras, libros de facturación. |

## Registro del Servicio de Retención

Definición de evaluadores personalizados y programación periódica de tareas con Hangfire.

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

## Modelo de Datos de Retención

Reglas configurables con entidades de destino, plazos en días y acción de descarte (anonimizar o purgar).

| Nombre del Campo | Tipo de Datos | Definir periodos de retención de datos y acciones automatizadas de expiración para el cumplimiento del Artículo 5(1)(e) del GDPR. |
| --- | --- | --- |
| TenantId | Guid | Espacio de trabajo del arrendatario al que pertenece esta política de retención. |
| RegulationProfileId | Guid | Perfil regulatorio jurisdiccional que rige esta política de retención. |
| Name | String | Nombre descriptivo de la política de retención. |
| Description | String? | Justificación operativa detallada y ámbito de la política de retención. |
| Category | Enum | Categoría de datos regulada por este calendario de retención. |
| RetentionDays | Int32 | Duración predeterminada del periodo de retención en días antes de actuar. |
| MinRetentionDays | Int32 | Periodo mínimo de conservación legal antes de permitir la eliminación. |
| MaxRetentionDays | Int32 | Plazo máximo admisible conforme al principio de limitación del plazo de conservación. |
| ExpiryAction | String | Acción automática al vencer (Eliminación dura, baja lógica o anonimización). |
| NextEvaluationAt | DateTime | Marca de tiempo programada para la próxima evaluación automática. |
| IsActive | Boolean | Indica si la política de retención está activa y se ejecuta en segundo plano. |

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | Listar todas las políticas y calendarios de retención configurados para el arrendatario. | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | Actualizar plazos de retención, acciones de vencimiento o estado activo. | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | Consultar registros históricos de ejecución de retención y volumen purgado. | AdminOnly | `compliance_retention.view` |

---

## See Also

- [Módulo de Cumplimiento](../../technical-docs/18-module-compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)

