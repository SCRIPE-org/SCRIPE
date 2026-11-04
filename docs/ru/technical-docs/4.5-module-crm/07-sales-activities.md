# Рабочее место продаж и хронология активностей

Неизменяемый журнал взаимодействий и делегирование задач в WorkManagement.

Интегрированное рабочее пространство для фиксации звонков, встреч, заметок и контроля поручений.

## Владение хронологией и инвариант D5/B

CRM владеет хронологической лентой событий; задачи создаются в WorkManagement через логические GUID.

| Activity Kind | Business Purpose | WorkManagement Task Delegation |
| --- | --- | --- |
| Call | Outbound or inbound phone touchpoint with decision makers | Creates follow-up call task with due date |
| Meeting | Product demonstration, pitch meeting, or contract negotiation | Creates preparation task or proposal transmittal milestone |
| Email | Direct correspondence, RFP submissions, or quote follow-ups | Generates reminder to track client confirmation |
| Task | Internal commercial operational action items | Directly synchronized to assignee's task backlog |
| Note | Unstructured qualitative context and account observations | Informational audit trail; does not require task creation |

## Макет рабочего места продаж и разделенный вид

Современный интерфейс с карточкой клиента слева и хронологической лентой событий справа.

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

## Сценарий делегирования задач в WorkManagement

Преобразует договоренности со встреч в контролируемые рабочие задачи со сроками и исполнителями.

## REST эндпоинты активностей

Маршруты для чтения хронологии, сохранения взаимодействий и планирования поручений.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

---

## See Also

- [Коммерческая CRM и двигатель выручки](../../technical-docs/4.5-module-crm)
- [Коммерческие клиенты 360](../../technical-docs/4.5-module-crm)
- [Жизненный цикл сделок и скорость Канбан](../../technical-docs/4.5-module-crm)
- [Рабочие задачи и схемы динамических полей](../../technical-docs/16-module-work-management)

