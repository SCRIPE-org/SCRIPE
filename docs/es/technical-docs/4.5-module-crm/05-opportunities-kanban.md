# Ciclo de Vida de Oportunidades y Velocidad Kanban

Gestión integral de acuerdos comerciales, 5 invariantes obligatorias (PD-1 a PD-5) y Kanban accesible.

Las oportunidades son el motor de ventas de SCRIPE CRM para gestionar acuerdos a través de 5 fases estructuradas.

## Las 5 Invariantes No Negociables del Pipeline (PD-1 a PD-5)

PD-1 Verificación de parte obligatoria; PD-2 Fases contiguas; PD-3 Preservación de fase al reabrir; PD-4 Cierres separados; PD-5 Partición estricta por moneda.

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Contiguous 5-Stage Progression | Standard transitions advance to adjacent forward stage (Discovery -> Qualification -> Proposal -> Negotiation -> Closing). Skipping requires explicit override. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Strict Per-Currency Estimation | Deals and kanban columns are strictly partitioned by currency code (SAR, USD, EUR); cross-currency arithmetic is strictly prohibited in aggregates. |

## Concurrencia RowVersion en Base64 y Enmascaramiento FLS

Evita pérdidas de actualización simultáneas y oculta cifras financieras a usuarios sin permisos.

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

## Arquitectura del Tablero Kanban Interactivo

Construido con Next.js 16 y @core/ui/* con accesibilidad total por teclado según WCAG 2.1 AA.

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

## Puntos de Entrada REST de Oportunidades

Comandos de avance de fase, cierre ganado/perdido, reapertura y consultas agrupadas para Kanban.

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

- [CRM Comercial y Motor de Ingresos](../../technical-docs/4.5-module-crm)
- [Estudio de Administración del Pipeline Predeterminado](../../technical-docs/4.5-module-crm)
- [Cuentas Comerciales 360](../../technical-docs/4.5-module-crm)
- [Mesa de Ejecución de Ventas y Línea de Tiempo](../../technical-docs/4.5-module-crm)

