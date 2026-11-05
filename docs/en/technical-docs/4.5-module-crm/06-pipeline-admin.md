# Tenant Default Pipeline Administration Studio

Dynamic 1..N pipeline governance, contiguous permutation ordering, exit validator gates, and pre-proposal reachability checks.

The Pipeline Administration Studio gives authorized administrators (crm.pipelines.manage) control over their tenant's commercial sales workflow while enforcing rock-solid system integrity rules that protect active deals from pipeline corruption.

## Dynamic 1..N Pipeline Stage Governance & Architecture

Pipelines in SCRIPE CRM are fully dynamic. Tenants are not locked into rigid stage counts. Commercial teams can start with 2 simple stages (e.g. Discovery -> Converted) or scale up to multi-stage enterprise paths with specialized qualification gates.

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| solution_fit | Solution Fit / ملاءمة الحل | 50% | Technical evaluation & requirements alignment |
| proposal | Proposal / تقديم العرض | 70% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 85% | Contract legal review & procurement negotiations |
| closing | Closing / الإغلاق | 95% | Final signatory execution & fulfillment handoff |

## Permutation Sort Ordering & Pre-Proposal Reachability Gate

Administrators can reorder stages, but the sort order must form a strict contiguous 1..N permutation. Furthermore, the Proposal stage must always be preceded by Discovery, Qualification, or Solution Fit to guarantee deal maturity before formal proposal submission.

<!-- src/Modules/CRM/CRM.Application/Pipelines/Commands/UpdateDefaultPipelineCommandHandler.cs -->
```csharp
// Validation 1: Contiguous Permutation Sort Order (1..N)
var sortOrders = request.Stages.Select(s => s.SortOrder).OrderBy(x => x).ToList();
var expectedContiguous = Enumerable.Range(1, request.Stages.Count).ToList();
if (!sortOrders.SequenceEqual(expectedContiguous))
    return Result.Fail("pipeline_stages_order_must_be_contiguous_permutation");

// Validation 2: Transition Integrity & Reachability
var stageKeySet = request.Stages.Select(s => s.Key).ToHashSet();
foreach (var transition in request.Transitions)
{
    if (!stageKeySet.Contains(transition.FromStageKey) || !stageKeySet.Contains(transition.ToStageKey))
        return Result.Fail("pipeline_transition_references_unknown_stage");
}

// Validation 3: Pre-Proposal Reachability Gate
var proposalStage = request.Stages.FirstOrDefault(s => s.Key == "proposal");
if (proposalStage != null)
{
    var hasPrecedingDiscoveryOrQualification = request.Stages
        .Any(s => s.SortOrder < proposalStage.SortOrder && s.Key is "discovery" or "qualification" or "solution_fit");
    if (!hasPrecedingDiscoveryOrQualification)
        return Result.Fail("pipeline_proposal_must_be_preceded_by_qualification");
}
```

## Pipeline Configuration REST Endpoints

Endpoints for retrieving the default pipeline definition and executing two-phase atomic pipeline updates in PostgreSQL.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's default commercial pipeline definition with all active stages, transitions, and column mappings |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, win probabilities, and exit validators |
| POST | /api/v1/crm/pipelines/validate | [crm.pipelines.manage] | Validate pipeline graph consistency, directed edge connectivity, and gate rules prior to commit |

---

## See Also

- [Commercial CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Sovereign 2D Workflow Studio & Dynamic Pipeline Engine](../../technical-docs/4.5-module-crm)
- [Opportunities Lifecycle & Kanban Velocity](../../technical-docs/4.5-module-crm)
- [CRM Governance, Dual-Tier Settings & Multi-Currency Engine](../../technical-docs/4.5-module-crm)

