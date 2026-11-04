# Estudio de Administración del Pipeline Predeterminado

Gobernanza del pipeline del inquilino, inmutabilidad de fases y reglas de alcance.

Permite a los administradores personalizar su flujo comercial garantizando la integridad de los datos.

## Ley de Pipeline Único e Inmutabilidad de Fases Canónicas

Exactamente un pipeline activo por inquilino; las 5 claves canónicas no se pueden eliminar ni renombrar.

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| proposal | Proposal / تقديم العرض | 60% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 80% | Contract legal review & procurement |
| closing | Closing / الإغلاق | 90% | Final signatory execution |

## Orden de Permutación y Puerta de Alcance Previo a la Propuesta

Requiere una permutación continua del 1 al 5 y exige fases de descubrimiento previas a la propuesta formal.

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

## Puntos de Entrada REST de Configuración del Pipeline

Rutas para consultar y actualizar atómicamente el pipeline en PostgreSQL en dos fases.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's single default commercial pipeline definition with all 5 active stages |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, and win probabilities in PostgreSQL |

---

## See Also

- [CRM Comercial y Motor de Ingresos](../../technical-docs/4.5-module-crm)
- [Ciclo de Vida de Oportunidades y Velocidad Kanban](../../technical-docs/4.5-module-crm)

