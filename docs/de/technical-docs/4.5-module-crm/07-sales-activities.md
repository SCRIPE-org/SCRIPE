# Vertriebs-Desk & Aktivitäten-Timeline

Chronologische Interaktionserfassung und Aufgabenübertragung an WorkManagement.

Integrierter Arbeitsbereich für Kundenkontaktpunkte, Protokollierung und Nachfassaufgaben.

## Timeline-Eigentum & Invariante D5/B

CRM besitzt die unveränderliche Zeitleiste; Aufgaben werden über logische GUIDs an WorkManagement delegiert.

| Activity Kind | Business Purpose | WorkManagement Task Delegation |
| --- | --- | --- |
| Call | Outbound or inbound phone touchpoint with decision makers | Creates follow-up call task with due date |
| Meeting | Product demonstration, pitch meeting, or contract negotiation | Creates preparation task or proposal transmittal milestone |
| Email | Direct correspondence, RFP submissions, or quote follow-ups | Generates reminder to track client confirmation |
| Task | Internal commercial operational action items | Directly synchronized to assignee's task backlog |
| Note | Unstructured qualitative context and account observations | Informational audit trail; does not require task creation |

## Sales Execution Desk Layout & Split-View

Moderne geteilte Ansicht mit Kundenkontext und chronologischem Feed.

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

## WorkManagement-Aufgabenübertragungs-Workflow

Wandelt Gesprächsnotizen in verbindliche Aufgaben mit Fälligkeiten und Verantwortlichen um.

## Aktivitäten REST-Endpunkte

Endpunkte für Zeitleistenabfragen, Interaktionsprotokolle und Aufgabenplanung.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

---

## See Also

- [Kommerzielles CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Kommerzielle Accounts 360](../../technical-docs/4.5-module-crm)
- [Opportunities-Lebenszyklus & Kanban-Geschwindigkeit](../../technical-docs/4.5-module-crm)
- [Arbeitsaufgaben & dynamische Feldschemata](../../technical-docs/16-module-work-management)

