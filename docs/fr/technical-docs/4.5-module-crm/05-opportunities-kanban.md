# Cycle de Vie des Opportunités & Vélocité Kanban

Moteur complet de gestion des ventes, 5 invariantes obligatoires (PD-1 à PD-5) et Kanban accessible.

Les opportunités constituent le cœur des ventes de SCRIPE CRM, progressant à travers 5 étapes structurées.

## Les 5 Invariantes Strictes du Pipeline (PD-1 à PD-5)

PD-1 Vérification de partie ; PD-2 Étapes contiguës ; PD-3 Conservation d'état à la réouverture ; PD-4 Résultats de clôture isolés ; PD-5 Cloisonnement par devise.

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Contiguous 5-Stage Progression | Standard transitions advance to adjacent forward stage (Discovery -> Qualification -> Proposal -> Negotiation -> Closing). Skipping requires explicit override. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Strict Per-Currency Estimation | Deals and kanban columns are strictly partitioned by currency code (SAR, USD, EUR); cross-currency arithmetic is strictly prohibited in aggregates. |

## Concurrence RowVersion Base64 & Masquage FLS Côté Serveur

Évite les écrasements concurrents et masque les montants confidentiels aux profils non autorisés.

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

## Architecture du Tableau Kanban Interactif

Développé avec Next.js 16 et @core/ui/* avec accessibilité clavier intégrale selon WCAG 2.1 AA.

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

## Points de Terminaison REST Opportunités

Commandes de changement d'étape, clôtures gagnées/perdues, réouverture et requêtes groupées pour Kanban.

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

- [CRM Commercial & Moteur de Revenus](../../technical-docs/4.5-module-crm)
- [Studio d'Administration du Pipeline par Défaut](../../technical-docs/4.5-module-crm)
- [Comptes Commerciaux 360](../../technical-docs/4.5-module-crm)
- [Desk d'Exécution Commerciale & Historique des Activités](../../technical-docs/4.5-module-crm)

