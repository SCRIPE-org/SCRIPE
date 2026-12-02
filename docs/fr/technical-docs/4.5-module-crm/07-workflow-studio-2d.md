# Studio de Workflow 2D Souverain & Moteur Dynamique

Canevas interactif de workflow 2D, géométrie d'étape à 8 ports, arêtes SVG orthogonales et découplage des colonnes Kanban.

Le Studio de Workflow 2D Souverain permet de concevoir des graphes personnalisés de vente. Les équipes définissent librement des étapes (1..N), des chemins d'avancement et de révision, des règles de validation et un mappage modulaire des colonnes.

## Architecture Graphique 2D & Géométrie à 8 Ports

Conçu sur un canevas vectoriel haute performance, chaque nœud dispose de 8 ports de connexion évitant les collisions de lignes.

| Canvas Feature | Implementation Mechanism | Architectural Advantage |
| --- | --- | --- |
| 8-Port Connection Geometry | 2 connection ports per side (t1/t2, r1/r2, b1/b2, l1/l2) on every stage node | Enables clean multi-edge fan-out and fan-in without line collision or overlapping connectors. |
| Orthogonal SVG Routing | Computed 90-degree bend paths with directed arrowheads and interactive labels | Provides clear visual pathways for forward progressions and backward revision loops. |
| Dynamic 1..N Stages | Zero fixed stages; support for empty start, arbitrary stage addition, deletion, and re-ordering | Tenants configure specialized commercial workflows (e.g., Simple 2-stage or Enterprise 10-stage). |
| Bidirectional Transitions | Explicit Forward and Backward transition types with distinct visual styles and rules | Prevents unintended state skipping while allowing controlled regression to preceding stages. |

## Portes de Validation de Sortie & Champs Personnalisés

Avant tout changement d'étape, le moteur évalue des règles strictes : valeur positive, date de clôture, identification du décideur et conformité des champs personnalisés.

| Validator Rule | Inspection Logic | Enforcement & Gate Purpose |
| --- | --- | --- |
| Commercial Value Required | Estimated commercial value > 0 | Guarantees opportunity is priced before advancing to formal commercial stages. |
| Target Close Date | Target close date is populated and in the future | Ensures sales velocity and accurate quarterly revenue forecasting. |
| Party & Contact Verification | Valid PartyId and primary contact assigned | Enforces Invariant PD-1: formal proposals require verified legal counterparty identity. |
| Decision Maker Identified | At least one linked contact designated with Decision Maker authority | Prevents premature progression before identifying economic buyers. |
| Tenant Custom Field Binding | Dynamically bound to custom attributes (e.g. Tender Reference, Legal Clearance) | Enables sports federations and venues to enforce tenant-specific governance checklists. |

## Découplage entre Graphe de Flux et Colonnes du Tableau Kanban

Le graphe orienté sous-jacent est totalement découplé de la disposition visuelle des colonnes du tableau Kanban.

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

## Points de Terminaison REST du Studio de Workflow

Points de terminaison pour enregistrer la géométrie, valider la connectivité et sauvegarder les colonnes de tableau.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve the active pipeline graph including stages, transitions, validators, and board column mappings. |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update pipeline definition: saves 2D node coordinates, transitions, stage exit validators, and board columns. |
| POST | /api/v1/crm/pipelines/validate | [crm.pipelines.manage] | Dry-run graph validation to check reachability, cycle detection, orphan nodes, and validator completeness. |

---

## See Also

- [CRM Commercial & Moteur de Revenus](../../technical-docs/4.5-module-crm)
- [Studio d'Administration du Pipeline par Défaut](../../technical-docs/4.5-module-crm)
- [Cycle de Vie des Opportunités & Vélocité Kanban](../../technical-docs/4.5-module-crm)

