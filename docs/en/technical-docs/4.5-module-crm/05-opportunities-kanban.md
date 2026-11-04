# Opportunities Lifecycle & Kanban Velocity

Complete commercial deal lifecycle engine, 5 non-negotiable pipeline invariants (PD-1..PD-5), RowVersion concurrency, FLS financial masking, and WCAG-accessible Kanban.

Opportunities are the core revenue drivers of SCRIPE CRM, representing qualified deals moving through a structured 5-stage sales cycle. The engine guarantees strict server-authoritative stage progression, party verification gates, currency partitioning, deterministic reopen semantics, and real-time visual Kanban orchestration.

## The 5 Non-Negotiable Pipeline Invariants (PD-1 through PD-5)

Every opportunity mutation is strictly validated by AstraFlow pipeline behaviors against platform invariants: PD-1 Non-Bypassable Party Verification Gate; PD-2 Contiguous 5-Stage Progression; PD-3 Deterministic Reopen Stage Preservation; PD-4 Segregated Closed Outcomes; PD-5 Strict Per-Currency Estimation.

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Contiguous 5-Stage Progression | Standard transitions advance to adjacent forward stage (Discovery -> Qualification -> Proposal -> Negotiation -> Closing). Skipping requires explicit override. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Strict Per-Currency Estimation | Deals and kanban columns are strictly partitioned by currency code (SAR, USD, EUR); cross-currency arithmetic is strictly prohibited in aggregates. |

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
        Status = opp.Status,
        CurrencyCode = opp.CurrencyCode,
        RowVersion = Convert.ToBase64String(opp.RowVersion),
        
        // FLS Projection: Hide amounts from unauthorized roles
        EstimatedAmount = canViewFinancials ? opp.EstimatedAmount : null,
        MaskedFieldKeys = canViewFinancials ? [] : new[] { "estimatedAmount" }
    };
}
```

## High-Velocity Interactive Kanban Board Architecture

Designed with Next.js 16 and @core/ui/* design system primitives. Features full WCAG 2.1 AA keyboard navigation (Space/Enter pick, arrow key traversal), optimistic UI stage movement, and instant rollback on server validation failure.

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

## Opportunities REST Endpoints & Lifecycle Commands

Comprehensive API surface covering stage advance, close-won/close-lost outcomes, deterministic reopen, Kanban grouped queries, and FLS projection.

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

- [Commercial CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Tenant Default Pipeline Administration Studio](../../technical-docs/4.5-module-crm)
- [Commercial Accounts 360](../../technical-docs/4.5-module-crm)
- [Sales Activities Execution Desk & Timeline](../../technical-docs/4.5-module-crm)

