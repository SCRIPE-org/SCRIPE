# Estudio de Administración del Pipeline Predeterminado

Gobernanza de etapas dinámicas (1..N), orden de permutación contigua y pruebas de alcance.

Permite a los administradores configurar su flujo de ventas protegiendo las oportunidades activas contra corrupción.

## Gobernanza y Arquitectura de Etapas Dinámicas (1..N)

Pipelines completamente dinámicos: los inquilinos pueden iniciar con 2 etapas simples o escalar a flujos empresariales complejos.

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| solution_fit | Solution Fit / ملاءمة الحل | 50% | Technical evaluation & requirements alignment |
| proposal | Proposal / تقديم العرض | 70% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 85% | Contract legal review & procurement negotiations |
| closing | Closing / الإغلاق | 95% | Final signatory execution & fulfillment handoff |

## Orden de Permutación y Puerta Previa a la Propuesta

Exige una secuencia continua de 1 a N y obliga a que exista una fase de evaluación previa a la propuesta formal.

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

## Puntos Finales REST de Configuración de Pipeline

Rutas para consultar y actualizar el pipeline de forma atómica en dos fases en PostgreSQL.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's default commercial pipeline definition with all active stages, transitions, and column mappings |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, win probabilities, and exit validators |
| POST | /api/v1/crm/pipelines/validate | [crm.pipelines.manage] | Validate pipeline graph consistency, directed edge connectivity, and gate rules prior to commit |

---

## See Also

- [CRM Comercial y Motor de Ingresos](../../technical-docs/4.5-module-crm)
- [Estudio de Flujo 2D Soberano y Motor Dinámico](../../technical-docs/4.5-module-crm)
- [Ciclo de Vida de Oportunidades y Velocidad Kanban](../../technical-docs/4.5-module-crm)
- [Gobernanza de CRM, Ajustes de Dos Niveles y Motor FX](../../technical-docs/4.5-module-crm)

