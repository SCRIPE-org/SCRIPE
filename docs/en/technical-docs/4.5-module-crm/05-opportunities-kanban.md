# Opportunities Lifecycle & Kanban Velocity

Complete commercial deal lifecycle engine, 5 non-negotiable pipeline invariants (PD-1..PD-5), RowVersion concurrency, FLS financial masking, and WCAG-accessible Kanban.

Opportunities are the core revenue drivers of SCRIPE CRM, representing qualified deals moving through a configurable sales cycle. The engine guarantees strict server-authoritative stage progression, party verification gates, triple-value currency handling, deterministic reopen semantics, and real-time visual Kanban orchestration.

## The 5 Non-Negotiable Pipeline Invariants (PD-1 through PD-5)

Every opportunity mutation is strictly validated by AstraFlow pipeline behaviors against platform invariants: PD-1 Non-Bypassable Party Verification Gate; PD-2 Directed Transition Graph Progression; PD-3 Deterministic Reopen Stage Preservation; PD-4 Segregated Closed Outcomes; PD-5 Triple-Value Multi-Currency FX Engine.

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Directed Transition Graph Progression | Stage transitions must follow configured directed transitions in the active pipeline workflow, obeying stage exit validator gates and forward/backward path rules. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Triple-Value Multi-Currency FX Engine | Deals track Original Amount + Currency, Converted Base Amount, and FxRateSnapshot. Aggregates and kanban headers compute standardized Base Currency rollups. |

## Base64 RowVersion Concurrency & Server-Side FLS Masking

Eliminates lost updates across concurrent sales representatives using 16-byte RowVersion concurrency tokens. For sales reps lacking financial read privileges, monetary figures are masked as null with maskedFieldKeys indicators, rendered on UI as secure dot sequences.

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

## High-Velocity Interactive Kanban Board Architecture

Designed with Vite + TanStack Router and @core/ui/* design system primitives. Features full WCAG 2.1 AA keyboard navigation (Space/Enter pick, arrow key traversal), optimistic UI stage movement, multi-currency header rollups, and instant rollback on server validation failure.

| Kanban Capability | Implementation Pattern | User Experience Impact |
| --- | --- | --- |
| Base Currency Header Rollup | Multi-currency sum formatted with converted base total (e.g. USD 2.7M / SAR 6.1M -> Base USD 4.3M) | Gives commercial directors instant aggregate pipeline visibility across international currencies. |
| Dynamic Board Columns | Columns dynamically map to workflow stages or grouped status categories | Adapts seamlessly whether the pipeline has 3 simple stages or 8 specialized enterprise stages. |
| Optimistic Movement & Rollback | Instant UI position update with automatic revert if server-side validator gate fails | Provides lightning-fast user experience while maintaining absolute server validation integrity. |
| WCAG 2.1 AA Keyboard Traversal | Space/Enter pick, arrow key traversal between columns, Esc cancellation | 100% accessible to assistive technologies without requiring a mouse. |

## Opportunities REST Endpoints & Lifecycle Commands

Comprehensive API surface covering stage advance, close-won/close-lost outcomes, deterministic reopen, Kanban grouped queries, and FLS projection.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List opportunities with pagination, search, status filter, and FLS masking |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create commercial opportunity with currency code and initial stage |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.advance] | Advance or regress stage according to active pipeline transitions and exit validators |
| POST | /api/v1/crm/opportunities/{id}/close | [crm.opportunities.close] | Terminate deal as ClosedWon, ClosedLost, or ClosedDisqualified |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.manage] | Restore closed deal to its exact pre-closure stage stored in LastActiveStageKey |

---

## See Also

- [Commercial CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Tenant Default Pipeline Administration Studio](../../technical-docs/4.5-module-crm)
- [Sovereign 2D Workflow Studio & Dynamic Pipeline Engine](../../technical-docs/4.5-module-crm)
- [CRM Governance, Dual-Tier Settings & Multi-Currency Engine](../../technical-docs/4.5-module-crm)

