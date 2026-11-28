# Studio d'Administration du Pipeline par Défaut

Gouvernance des étapes dynamiques (1..N), permutation contiguë et contrôles d'accessibilité.

Permet aux administrateurs de configurer leur cycle de vente tout en préservant l'intégrité des données.

## Gouvernance & Architecture des Étapes Dynamiques (1..N)

Les pipelines sont totalement dynamiques. Les locataires peuvent démarrer avec 2 étapes simples ou bâtir des processus d'entreprise complexes.

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| solution_fit | Solution Fit / ملاءمة الحل | 50% | Technical evaluation & requirements alignment |
| proposal | Proposal / تقديم العرض | 70% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 85% | Contract legal review & procurement negotiations |
| closing | Closing / الإغلاق | 95% | Final signatory execution & fulfillment handoff |

## Ordre de Permutation & Contrôle Préalable à la Proposition

Impose une suite continue de 1 à N et exige une phase d'évaluation avant la soumission de la proposition.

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

## Points de Terminaison REST Configuration Pipeline

Routages pour consulter et mettre à jour le pipeline de façon atomique en deux phases sous PostgreSQL.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's default commercial pipeline definition with all active stages, transitions, and column mappings |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, win probabilities, and exit validators |
| POST | /api/v1/crm/pipelines/validate | [crm.pipelines.manage] | Validate pipeline graph consistency, directed edge connectivity, and gate rules prior to commit |

---

## See Also

- [CRM Commercial & Moteur de Revenus](../../technical-docs/4.5-module-crm)
- [Studio de Workflow 2D Souverain & Moteur Dynamique](../../technical-docs/4.5-module-crm)
- [Cycle de Vie des Opportunités & Vélocité Kanban](../../technical-docs/4.5-module-crm)
- [Gouvernance CRM, Configuration Double Niveau & Moteur FX](../../technical-docs/4.5-module-crm)

