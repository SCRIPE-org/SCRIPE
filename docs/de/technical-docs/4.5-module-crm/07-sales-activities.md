# Vertriebs-Execution-Desk & Aktivitätschronik

Unveränderliches Interaktionsprotokoll und Aufgabendelegation an WorkManagement ohne Fremdschlüsselzwang.

Integrierte Arbeitsumgebung für Vertriebsmitarbeiter zur Erfassung von Anrufen, Meetings, Notizen und Aufgaben.

## Chronik-Eigentümerschaft & Invariante D5/B

CRM besitzt die Chronik; Folgeaufgaben werden in WorkManagement über logische GUIDs angelegt.

| Activity Kind | Business Purpose | WorkManagement Task Delegation |
| --- | --- | --- |
| Call | Outbound or inbound phone touchpoint with decision makers | Creates follow-up call task with due date |
| Meeting | Product demonstration, pitch meeting, or contract negotiation | Creates preparation task or proposal transmittal milestone |
| Email | Direct correspondence, RFP submissions, or quote follow-ups | Generates reminder to track client confirmation |
| Task | Internal commercial operational action items | Directly synchronized to assignee's task backlog |
| Note | Unstructured qualitative context and account observations | Informational audit trail; does not require task creation |

## Execution-Desk-Layout & Geteilte Ansicht

Zweigeteilte Benutzeroberfläche mit Kundenkontext auf der einen und Aktivitätenverlauf auf der anderen Seite.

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

## WorkManagement-Aufgabendelegations-Workflow

Wandelt Vereinbarungen aus Terminen in nachverfolgbare Aufgaben mit Fälligkeiten und Zuständigkeiten um.

## Aktivitäten REST-Endpunkte

Endpunkte zur Abfrage von Verläufen, Protokollierung von Kontakten und Planung von Nachfassaktionen.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

---

## See Also

- [Kommerzielles CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Kommerzielle Accounts 360](../../technical-docs/4.5-module-crm)
- [Opportunity-Lebenszyklus & Kanban-Geschwindigkeit](../../technical-docs/4.5-module-crm)
- [Arbeitsaufgaben & dynamische Feldschemata](../../technical-docs/16-module-work-management)

