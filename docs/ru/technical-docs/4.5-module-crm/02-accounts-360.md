# Коммерческие счета 360

Единый 360-градусный обзор клиента, интеграция организаций PartyKernel и финансовые метрики.

Счета представляют юридические лица, спонсоров и клубы-партнеры без дублирования метаданных.

## Интеграция с PartyKernel и универсальная архитектура сторон

PartyKernel служит единственным источником истины для идентификаторов, тогда как CRM управляет связями.

| Attribute / Concept | System of Record | CRM Role & Responsibility |
| --- | --- | --- |
| Party Identity (PartyId) | PartyKernel (Party) | Logical GUID reference; immutable organization identity. |
| Legal Name & Registration | PartyKernel (PartyOrganization) | PartyKernel owns company registration, legal names, and tax identifiers. |
| Account Classification | CRM (CrmAccountPartyRef) | Enterprise, Mid-Market, SME, Federation, or Partner Club. |
| Commercial Ownership | CRM (OwnerUserId, OwnerTeamId) | D4/B record ownership and assignment for sales representatives. |
| Pipeline Value Rollup | CRM (Computed Aggregate) | Sum of estimated amount for open vs won opportunities. |
| Interaction History | CRM (CrmSalesActivity) | Chronological timeline of touchpoints with this legal entity. |

## Сущность CrmAccountPartyRef и 360-проекции

Связывает логические ссылки на стороны с коммерческими данными, оценкой LTV и правами владения.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmAccountPartyRef.cs -->
```csharp
public class CrmAccountPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Organization).
    /// </summary>
    public Guid PartyId { get; set; }
    
    public string AccountNameSnapshot { get; set; } = null!;
    public string? CommercialSector { get; set; }
    public string? AccountTier { get; set; } // Tier 1, Strategic, Enterprise, Standard
    
    public Guid? OwnerUserId { get; set; }
    public Guid? OwnerTeamId { get; set; }
    
    public decimal TotalWonRevenue { get; set; }
    public int ActiveOpportunitiesCount { get; set; }
}
```

## Безопасность D4/B и финансовое маскирование FLS

Менеджеры видят только назначенные им счета; финансовые данные маскируются без специальных прав.

## Эндпоинты REST для счетов и контрактов

Обеспечивает постраничный поиск, получение деталей 360, создание счетов и управление владельцами.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/accounts | [crm.accounts.read] | List commercial accounts with search, sector, and ownership filtering under D4/B visibility |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Get full 360-degree commercial profile including active deals, contacts, and FLS figures |
| POST | /api/v1/crm/accounts | [crm.accounts.create] | Register a new commercial account referencing an existing PartyKernel organization |
| PUT | /api/v1/crm/accounts/{id} | [crm.accounts.update] | Update commercial classification, tier, or ownership assignment |

---

## See Also

- [Коммерческая CRM и Движок Доходов](../../technical-docs/4.5-module-crm)
- [Контекст контактов и стейкхолдеров](../../technical-docs/4.5-module-crm)
- [Жизненный цикл сделок и скорость канбана](../../technical-docs/4.5-module-crm)
- [Модуль Party Kernel](../../technical-docs/10-module-party-kernel)

