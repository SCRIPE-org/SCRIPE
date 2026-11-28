# Sales Activities Execution Desk & Timeline

Append-only commercial interaction logging, Sales Execution Desk, and WorkManagement task delegation without cross-module physical constraints.

The Sales Activities subsystem gives commercial reps an integrated workspace to record customer touchpoints, log calls, schedule meetings, capture notes, and assign actionable follow-up tasks to teammates in the WorkManagement module.

## Append-Only Timeline Ownership & Invariant D5/B

CRM maintains authoritative ownership of the append-only interaction audit timeline (crm.crm_sales_activities). When an activity generates a follow-up action item, the task is created in WorkManagement via logical GUID references without cross-module foreign key constraints.

| Activity Kind | Business Purpose | WorkManagement Task Delegation |
| --- | --- | --- |
| Call | Outbound or inbound phone touchpoint with decision makers | Creates follow-up call task with due date |
| Meeting | Product demonstration, pitch meeting, or contract negotiation | Creates preparation task or proposal transmittal milestone |
| Email | Direct correspondence, RFP submissions, or quote follow-ups | Generates reminder to track client confirmation |
| Task | Internal commercial operational action items | Directly synchronized to assignee's task backlog |
| Note | Unstructured qualitative context and account observations | Informational audit trail; does not require task creation |

## Sales Execution Desk Layout & Split-View UX

Built using 100% @core/ui/* primitives and Nexus design tokens. Provides a responsive split-view interface with customer context on the left and chronological activity feed on the right, backed by bilingual English/Arabic RTL parity.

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

## WorkManagement Follow-Up Task Delegation Workflow

Seamlessly converts meeting action items into trackable operational work items with assigned assignees, due dates, and bidirectional logical status references.

## Activities REST Endpoints & Activity Logging

Provides endpoints for querying entity timelines, logging completed interactions, and scheduling delegated follow-up tasks.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

---

## See Also

- [Commercial CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Commercial Accounts 360](../../technical-docs/4.5-module-crm)
- [Opportunities Lifecycle & Kanban Velocity](../../technical-docs/4.5-module-crm)
- [Work Items & Custom Field Schemas](../../technical-docs/16-module-work-management)

