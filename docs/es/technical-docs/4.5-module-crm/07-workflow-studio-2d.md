# Estudio de Flujo 2D Soberano y Motor Dinámico

Lienzo interactivo de flujo 2D, geometría de 8 puertos, aristas ortogonales SVG y columnas Kanban desacopladas.

Permite diseñar grafos personalizados de progresión de acuerdos con etapas arbitrarias (1..N), rutas bidireccionales y puertas de validación.

## Arquitectura Gráfica 2D y Geometría de Conexión de 8 Puertos

Lienzo vectorial con 8 puntos de anclaje por nodo que permite trazados ortogonales limpios sin cruces de líneas.

| Canvas Feature | Implementation Mechanism | Architectural Advantage |
| --- | --- | --- |
| 8-Port Connection Geometry | 2 connection ports per side (t1/t2, r1/r2, b1/b2, l1/l2) on every stage node | Enables clean multi-edge fan-out and fan-in without line collision or overlapping connectors. |
| Orthogonal SVG Routing | Computed 90-degree bend paths with directed arrowheads and interactive labels | Provides clear visual pathways for forward progressions and backward revision loops. |
| Dynamic 1..N Stages | Zero fixed stages; support for empty start, arbitrary stage addition, deletion, and re-ordering | Tenants configure specialized commercial workflows (e.g., Simple 2-stage or Enterprise 10-stage). |
| Bidirectional Transitions | Explicit Forward and Backward transition types with distinct visual styles and rules | Prevents unintended state skipping while allowing controlled regression to preceding stages. |

## Puertas de Validación de Salida y Campos Personalizados

Antes de cambiar de etapa se verifican reglas estrictas: importe positivo, fecha límite, verificación de parte, decisor y campos a medida.

| Validator Rule | Inspection Logic | Enforcement & Gate Purpose |
| --- | --- | --- |
| Commercial Value Required | Estimated commercial value > 0 | Guarantees opportunity is priced before advancing to formal commercial stages. |
| Target Close Date | Target close date is populated and in the future | Ensures sales velocity and accurate quarterly revenue forecasting. |
| Party & Contact Verification | Valid PartyId and primary contact assigned | Enforces Invariant PD-1: formal proposals require verified legal counterparty identity. |
| Decision Maker Identified | At least one linked contact designated with Decision Maker authority | Prevents premature progression before identifying economic buyers. |
| Tenant Custom Field Binding | Dynamically bound to custom attributes (e.g. Tender Reference, Legal Clearance) | Enables sports federations and venues to enforce tenant-specific governance checklists. |

## Desacoplamiento entre Grafo de Flujo y Columnas del Tablero Kanban

El grafo de transición dirigido está totalmente separado de la disposición visual de las columnas del tablero Kanban.

<!-- CRM Pipeline Workflow & Board Column Mapping Contract -->
```json
{
  "pipelineId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Enterprise Sports Sponsorship Pipeline",
  "stages": [
    { "key": "discovery", "nameEn": "Discovery", "nameAr": "الاستكشاف", "winProbability": 10, "order": 1, "category": "Open" },
    { "key": "qualification", "nameEn": "Qualification", "nameAr": "التأهيل", "winProbability": 30, "order": 2, "category": "InProgress" },
    { "key": "solution_fit", "nameEn": "Solution Fit", "nameAr": "ملاءمة الحل", "winProbability": 50, "order": 3, "category": "InProgress" },
    { "key": "proposal", "nameEn": "Proposal", "nameAr": "تقديم العرض", "winProbability": 70, "order": 4, "category": "InProgress", "requiredValidators": ["party_verified", "estimated_amount_gt_zero"] },
    { "key": "closing", "nameEn": "Closing", "nameAr": "الإغلاق", "winProbability": 90, "order": 5, "category": "InProgress" }
  ],
  "transitions": [
    { "from": "discovery", "to": "qualification", "name": "Qualify Deal", "direction": "Forward" },
    { "from": "qualification", "to": "discovery", "name": "Return to Discovery", "direction": "Backward" },
    { "from": "qualification", "to": "solution_fit", "name": "Confirm Fit", "direction": "Forward" },
    { "from": "solution_fit", "to": "proposal", "name": "Submit Proposal", "direction": "Forward" },
    { "from": "proposal", "to": "solution_fit", "name": "Revise Scope", "direction": "Backward" },
    { "from": "proposal", "to": "closing", "name": "Execute Contract", "direction": "Forward" }
  ],
  "boardColumns": [
    { "id": "col-1", "name": "Intake", "mappedStageKeys": ["discovery"] },
    { "id": "col-2", "name": "Assessment", "mappedStageKeys": ["qualification", "solution_fit"] },
    { "id": "col-3", "name": "Contracting", "mappedStageKeys": ["proposal", "closing"] }
  ]
}
```

## Puntos Finales REST del Estudio de Flujo

Rutas para guardar coordenadas de nodos, validar conectividad y asignar columnas del tablero.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve the active pipeline graph including stages, transitions, validators, and board column mappings. |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update pipeline definition: saves 2D node coordinates, transitions, stage exit validators, and board columns. |
| POST | /api/v1/crm/pipelines/validate | [crm.pipelines.manage] | Dry-run graph validation to check reachability, cycle detection, orphan nodes, and validator completeness. |

---

## See Also

- [CRM Comercial y Motor de Ingresos](../../technical-docs/4.5-module-crm)
- [Estudio de Administración del Pipeline Predeterminado](../../technical-docs/4.5-module-crm)
- [Ciclo de Vida de Oportunidades y Velocidad Kanban](../../technical-docs/4.5-module-crm)

