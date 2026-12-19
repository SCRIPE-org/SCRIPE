# Ciclo de Vida de Oportunidades y Velocidad Kanban

Motor integral de acuerdos comerciales con 5 invariantes obligatorias (PD-1 a PD-5) y Kanban accesible.

Las oportunidades son el motor de ingresos de SCRIPE CRM y avanzan a través de fases configurables.

## Las 5 Invariantes Obligatorias del Pipeline (PD-1 a PD-5)

PD-1 Verificación de parte; PD-2 Progresión por grafo dirigido; PD-3 Preservación de estado al reabrir; PD-4 Resultados de cierre segregados; PD-5 Motor FX multidivisa de triple valor.

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Directed Transition Graph Progression | Stage transitions must follow configured directed transitions in the active pipeline workflow, obeying stage exit validator gates and forward/backward path rules. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Triple-Value Multi-Currency FX Engine | Deals track Original Amount + Currency, Converted Base Amount, and FxRateSnapshot. Aggregates and kanban headers compute standardized Base Currency rollups. |

## Concurrencia RowVersion en Base64 y Enmascaramiento FLS

Evita pérdidas de datos por concurrencia y oculta importes financieros a usuarios sin privilegios.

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

## Arquitectura del Tablero Kanban Interactivo

Desarrollado con Vite + TanStack Router y @core/ui/* con accesibilidad por teclado WCAG 2.1 AA y totales en cabecera.

| Kanban Capability | Implementation Pattern | User Experience Impact |
| --- | --- | --- |
| Base Currency Header Rollup | Multi-currency sum formatted with converted base total (e.g. USD 2.7M / SAR 6.1M -> Base USD 4.3M) | Gives commercial directors instant aggregate pipeline visibility across international currencies. |
| Dynamic Board Columns | Columns dynamically map to workflow stages or grouped status categories | Adapts seamlessly whether the pipeline has 3 simple stages or 8 specialized enterprise stages. |
| Optimistic Movement & Rollback | Instant UI position update with automatic revert if server-side validator gate fails | Provides lightning-fast user experience while maintaining absolute server validation integrity. |
| WCAG 2.1 AA Keyboard Traversal | Space/Enter pick, arrow key traversal between columns, Esc cancellation | 100% accessible to assistive technologies without requiring a mouse. |

## Puntos Finales REST de Oportunidades

Comandos de avance de etapa, cierres ganados/perdidos, reapertura y consultas agrupadas para Kanban.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List opportunities with pagination, search, status filter, and FLS masking |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create commercial opportunity with currency code and initial stage |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.advance] | Advance or regress stage according to active pipeline transitions and exit validators |
| POST | /api/v1/crm/opportunities/{id}/close | [crm.opportunities.close] | Terminate deal as ClosedWon, ClosedLost, or ClosedDisqualified |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.manage] | Restore closed deal to its exact pre-closure stage stored in LastActiveStageKey |

---

## See Also

- [CRM Comercial y Motor de Ingresos](../../technical-docs/4.5-module-crm)
- [Estudio de Administración del Pipeline Predeterminado](../../technical-docs/4.5-module-crm)
- [Estudio de Flujo 2D Soberano y Motor Dinámico](../../technical-docs/4.5-module-crm)
- [Gobernanza de CRM, Ajustes de Dos Niveles y Motor FX](../../technical-docs/4.5-module-crm)

