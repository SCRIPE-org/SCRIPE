# Жизненный цикл сделок и скорость Канбан

Комплексное управление продажами, 5 обязательных инвариантов (PD-1—PD-5) и Канбан-доска.

Сделки — ключевой инструмент продаж в SCRIPE CRM, проходящий через 5 структурированных стадий воронки.

## 5 обязательных инвариантов воронки (PD-1—PD-5)

PD-1 Проверка контрагента; PD-2 Непрерывность стадий; PD-3 Сохранение стадии при переоткрытии; PD-4 Раздельные исходы; PD-5 Строгая изоляция валют.

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Contiguous 5-Stage Progression | Standard transitions advance to adjacent forward stage (Discovery -> Qualification -> Proposal -> Negotiation -> Closing). Skipping requires explicit override. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Strict Per-Currency Estimation | Deals and kanban columns are strictly partitioned by currency code (SAR, USD, EUR); cross-currency arithmetic is strictly prohibited in aggregates. |

## Параллелизм RowVersion Base64 и серверное маскирование FLS

Исключает перезапись данных при одновременной работе и скрывает суммы от пользователей без прав.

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
        Status = opp.Status,
        CurrencyCode = opp.CurrencyCode,
        RowVersion = Convert.ToBase64String(opp.RowVersion),
        
        // FLS Projection: Hide amounts from unauthorized roles
        EstimatedAmount = canViewFinancials ? opp.EstimatedAmount : null,
        MaskedFieldKeys = canViewFinancials ? [] : new[] { "estimatedAmount" }
    };
}
```

## Архитектура интерактивной Канбан-доски

Создана на Next.js 16 и @core/ui/* с полной поддержкой клавиатурной навигации по WCAG 2.1 AA.

```mermaid
graph LR
    s1["1. Discovery"]
    %% s1: Initial stakeholder discovery & scope qualification
    s2["2. Qualification"]
    %% s2: BANT confirmation & technical evaluation
    s3["3. Proposal"]
    %% s3: Commercial terms transmittal (PD-1 Party Verified)
    s4["4. Negotiation"]
    %% s4: Contract pricing review & legal drafting
    s5["5. Closing"]
    %% s5: Final signature authorization (Won or Lost outcome)
    s1 -->|"Advance"| s2
    s2 -->|"Advance (PD-1 Gate)"| s3
    s3 -->|"Advance"| s4
    s4 -->|"Advance"| s5
```

## REST эндпоинты сделок

Команды смены стадий, закрытия выиграно/проиграно, переоткрытия и группированные запросы для Канбан.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List opportunities with pagination, search, status, and stage filtering under D4/B |
| GET | /api/v1/crm/opportunities/kanban | [crm.opportunities.read] | Get currency-partitioned Kanban board view with per-stage deal groupings and aggregate totals |
| GET | /api/v1/crm/opportunities/{id} | [crm.opportunities.read] | Get detailed opportunity record including stage history, PartyKernel party profile, and FLS figures |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create an opportunity validating party verification, pipeline currency, and initial stage |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.stage] | Advance or transition opportunity stage verifying contiguous order (PD-2) and RowVersion |
| POST | /api/v1/crm/opportunities/{id}/close-won | [crm.opportunities.close] | Mark deal ClosedWon enforcing PD-1 Party Verification and recording win timestamp |
| POST | /api/v1/crm/opportunities/{id}/close-lost | [crm.opportunities.close] | Mark deal ClosedLost capturing mandatory loss reason code and optional competitor name |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.reopen] | Reopen terminal deal restoring its exact pre-closure LastActiveStageKey (PD-3) |

---

## See Also

- [Коммерческая CRM и двигатель выручки](../../technical-docs/4.5-module-crm)
- [Студия администрирования базовой воронки](../../technical-docs/4.5-module-crm)
- [Коммерческие клиенты 360](../../technical-docs/4.5-module-crm)
- [Рабочее место продаж и хронология активностей](../../technical-docs/4.5-module-crm)

