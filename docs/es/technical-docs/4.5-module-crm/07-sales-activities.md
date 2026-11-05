# Mesa de Ejecución Comercial y Cronología de Actividades

Registro cronológico inmutable de interacciones y delegación de tareas a WorkManagement sin claves foráneas.

Espacio integrado para comerciales para registrar llamadas, reuniones, notas y tareas de seguimiento.

## Propiedad de la Cronología e Invariante D5/B

CRM posee el registro cronológico; las tareas de seguimiento se crean en WorkManagement mediante GUIDs lógicos.

| Activity Kind | Business Purpose | WorkManagement Task Delegation |
| --- | --- | --- |
| Call | Outbound or inbound phone touchpoint with decision makers | Creates follow-up call task with due date |
| Meeting | Product demonstration, pitch meeting, or contract negotiation | Creates preparation task or proposal transmittal milestone |
| Email | Direct correspondence, RFP submissions, or quote follow-ups | Generates reminder to track client confirmation |
| Task | Internal commercial operational action items | Directly synchronized to assignee's task backlog |
| Note | Unstructured qualitative context and account observations | Informational audit trail; does not require task creation |

## Diseño de la Mesa de Ventas y Vista Dividida

Interfaz en dos paneles que muestra el contexto del cliente a la izquierda y el historial cronológico a la derecha.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmSalesActivity.cs -->
```csharp
public class CrmSalesActivity : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    public SalesActivityKind Kind { get; set; }
    public string Subject { get; set; } = null!;
    public string? Description { get; set; }
    public DateTime ActivityDateUtc { get; set; }
    
    // Associations
    public Guid? OpportunityId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? ContactId { get; set; }
    
    // Invariant D5/B: Logical reference to WorkManagement Task
    public Guid? FollowUpTaskId { get; set; }
    
    public Guid LoggedByUserId { get; set; }
    public int? DurationMinutes { get; set; }
    public string? OutcomeNotes { get; set; }
}
```

## Flujo de Delegación de Tareas a WorkManagement

Convierte compromisos de reuniones en tareas operativas con fechas de vencimiento y responsables.

## Puntos Finales REST de Actividades

Permite consultar historiales, registrar interacciones completadas y programar tareas de seguimiento.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

---

## See Also

- [CRM Comercial y Motor de Ingresos](../../technical-docs/4.5-module-crm)
- [Cuentas Comerciales 360](../../technical-docs/4.5-module-crm)
- [Ciclo de Vida de Oportunidades y Velocidad Kanban](../../technical-docs/4.5-module-crm)
- [Elementos de trabajo y esquemas de campos dinámicos](../../technical-docs/16-module-work-management)

