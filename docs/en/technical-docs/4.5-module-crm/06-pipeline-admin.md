# Tenant Default Pipeline Administration Studio

Single tenant default pipeline governance, canonical 5-stage immutability, contiguous 1..5 permutation ordering, and pre-proposal reachability gates.

The Pipeline Administration Studio gives authorized administrators (crm.pipelines.manage) control over their tenant's commercial sales workflow while enforcing rock-solid system integrity rules that protect active deals from pipeline corruption.

## The Single Default Pipeline & Canonical Immutability Law

Every tenant operates exactly one active default pipeline (key = 'default'). The 5 canonical active stage keys (discovery, qualification, proposal, negotiation, closing) are immutable and cannot be deleted or re-keyed, ensuring consistent cross-tenant reporting.

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| proposal | Proposal / تقديم العرض | 60% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 80% | Contract legal review & procurement |
| closing | Closing / الإغلاق | 90% | Final signatory execution |

## Permutation Sort Ordering & Pre-Proposal Reachability Gate

Administrators can reorder stages, but the sort order must form a strict contiguous 1..5 permutation. Furthermore, the Proposal stage must always be preceded by Discovery, Qualification, or Solution Fit to guarantee deal maturity before formal proposal submission.

<!-- src/Modules/CRM/CRM.Application/Pipelines/Commands/UpdateDefaultPipelineCommandHandler.cs -->
```csharp
// Validation 1: Canonical 5-Stage Set Immutability
var expectedKeys = new HashSet<string> { "discovery", "qualification", "proposal", "negotiation", "closing" };
var incomingKeys = request.Stages.Select(s => s.Key).ToHashSet();
if (!expectedKeys.SetEquals(incomingKeys))
    return Result.Fail("pipeline_stages_canonical_set_immutable");

// Validation 2: Contiguous 1..5 Permutation Sort Order
var sortOrders = request.Stages.Select(s => s.SortOrder).OrderBy(x => x).ToList();
if (!sortOrders.SequenceEqual(new[] { 1, 2, 3, 4, 5 }))
    return Result.Fail("pipeline_stages_order_must_be_contiguous_permutation");

// Validation 3: Pre-Proposal Reachability Gate
var proposalOrder = request.Stages.First(s => s.Key == "proposal").SortOrder;
var precedingStages = request.Stages.Where(s => s.SortOrder < proposalOrder).Select(s => s.Key);
if (!precedingStages.Any(k => k is "discovery" or "qualification"))
    return Result.Fail("pipeline_proposal_must_be_preceded_by_qualification");
```

## Pipeline Configuration REST Endpoints

Endpoints for retrieving the default pipeline definition and executing two-phase atomic pipeline updates in PostgreSQL.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's single default commercial pipeline definition with all 5 active stages |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, and win probabilities in PostgreSQL |

---

## See Also

- [Commercial CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Opportunities Lifecycle & Kanban Velocity](../../technical-docs/4.5-module-crm)

