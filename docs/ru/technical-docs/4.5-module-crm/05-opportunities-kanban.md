# Жизненный цикл сделок и скорость канбана

Полный движок сделок с 5 обязательными инвариантами (PD-1..PD-5) и доступным канбаном.

Сделки являются основным источником доходов в SCRIPE CRM и проходят через настраиваемые этапы.

## 5 обязательных инвариантов воронки (PD-1..PD-5)

PD-1 Проверка стороны; PD-2 Продвижение по направленному графу; PD-3 Сохранение стадии при открытии; PD-4 Раздельные финальные статусы; PD-5 Трехзначный мультивалютный движок.

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Directed Transition Graph Progression | Stage transitions must follow configured directed transitions in the active pipeline workflow, obeying stage exit validator gates and forward/backward path rules. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Triple-Value Multi-Currency FX Engine | Deals track Original Amount + Currency, Converted Base Amount, and FxRateSnapshot. Aggregates and kanban headers compute standardized Base Currency rollups. |

## Конкурентность RowVersion Base64 и маскирование FLS

Исключает потери данных при параллельной работе и защищает конфиденциальные суммы.

<!-- src/Modules/CRM/CRM.Application/Opportunities/Services/OpportunityFlsProjector.cs -->
```csharp
// Server-Side Field-Level Security (FLS) Financial Projection
public static OpportunityDto ProjectWithFls(CrmOpportunity opp, bool canViewFinancials)
{
    return new OpportunityDto
    {
        Id = opp.Id,
        Title = opp.Title,
        StageKey = opp.StageKey,
        EstimatedAmount = canViewFinancials ? opp.EstimatedAmount : null,
        BaseEstimatedAmount = canViewFinancials ? opp.BaseEstimatedAmount : null,
        CurrencyCode = opp.CurrencyCode,
        CanViewFinancials = canViewFinancials,
        MaskedFieldKeys = canViewFinancials ? [] : ["EstimatedAmount", "BaseEstimatedAmount"],
        RowVersion = Convert.ToBase64String(opp.RowVersion)
    };
}
```

## Архитектура интерактивной канбан-доски

Создана на Vite + TanStack Router и @core/ui/* с навигацией по клавиатуре по WCAG 2.1 AA и суммами в валютах.

| Kanban Capability | Implementation Pattern | User Experience Impact |
| --- | --- | --- |
| Base Currency Header Rollup | Multi-currency sum formatted with converted base total (e.g. USD 2.7M / SAR 6.1M -> Base USD 4.3M) | Gives commercial directors instant aggregate pipeline visibility across international currencies. |
| Dynamic Board Columns | Columns dynamically map to workflow stages or grouped status categories | Adapts seamlessly whether the pipeline has 3 simple stages or 8 specialized enterprise stages. |
| Optimistic Movement & Rollback | Instant UI position update with automatic revert if server-side validator gate fails | Provides lightning-fast user experience while maintaining absolute server validation integrity. |
| WCAG 2.1 AA Keyboard Traversal | Space/Enter pick, arrow key traversal between columns, Esc cancellation | 100% accessible to assistive technologies without requiring a mouse. |

## Эндпоинты REST для сделок

Команды перемещения по стадиям, закрытия сделок, повторного открытия и запросы для канбана.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List opportunities with pagination, search, status filter, and FLS masking |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create commercial opportunity with currency code and initial stage |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.advance] | Advance or regress stage according to active pipeline transitions and exit validators |
| POST | /api/v1/crm/opportunities/{id}/close | [crm.opportunities.close] | Terminate deal as ClosedWon, ClosedLost, or ClosedDisqualified |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.manage] | Restore closed deal to its exact pre-closure stage stored in LastActiveStageKey |

---

## See Also

- [Коммерческая CRM и Движок Доходов](../../technical-docs/4.5-module-crm)
- [Студия администрирования воронки по умолчанию](../../technical-docs/4.5-module-crm)
- [Суверенная 2D-студия рабочих процессов и динамический движок](../../technical-docs/4.5-module-crm)
- [Управление CRM, двухуровневые настройки и движок FX](../../technical-docs/4.5-module-crm)

