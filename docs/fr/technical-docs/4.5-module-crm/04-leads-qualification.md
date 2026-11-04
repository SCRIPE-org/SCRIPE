# Acquisition, Qualification & Double Conversion des Prospects

Collecte multicanale des prospects, contrôle des doublons et options de conversion souples.

Les prospects représentent les opportunités initiales provenant de formulaires en ligne ou de prospection directe.

## Validation d'Entrée, Déduplication & Quotas Quotidiens

Vérifications automatiques de collision d'espace, doublons d'adresses et limite de 1 000 prospects par jour.

| Validation Rule | Inspection Logic | Enforcement & Outcome |
| --- | --- | --- |
| Workspace Collision | Normalizes company name to slug and queries existing tenants | Rejects with 'workspace_exists' conflict if duplicate found |
| Email & Company Deduplication | Checks active leads (non-Closed) with exact email and company match | Rejects duplicate submission with 'duplicate_lead' |
| ABM Colleague Linking | Company match found but submitting email is distinct | Preserves lead and links ParentLeadId for Enterprise ABM tracking |
| Daily Ingestion Cap | Counts total leads created by tenant or public IP today | Rejects submission when exceeding 1,000 leads/day ('daily_cap_exceeded') |

## Cycle de Vie du Prospect & Machine à États

Progression déterministe entre les états : Nouveau, En cours, Qualifié, Converti ou Disqualifié.

```mermaid
graph TD
    new["New"]
    %% new: Inbound submission captured from web form or manual entry
    working["Working"]
    %% working: Assigned sales rep initiates contact and discovery outreach
    qualified["Qualified"]
    %% qualified: BANT criteria confirmed; ready for commercial conversion
    converted["Converted"]
    %% converted: Transformed into active Opportunity or provisioned Tenant
    disqualified["Disqualified"]
    %% disqualified: Closed due to budget, fit mismatch, or lack of response
    new -->|"assign & contact"| working
    working -->|"BANT validation"| qualified
    qualified -->|"execute conversion"| converted
    new -->|"spam / invalid"| disqualified
    working -->|"no fit / lost"| disqualified
```

## Parcours de Double Conversion : Nouveau Locataire vs Opportunité CRM

Un prospect qualifié peut générer soit un nouveau locataire complet, soit une opportunité commerciale active.

<!-- src/Modules/CRM/CRM.Application/Leads/Commands/ConvertLeadToOpportunityCommandHandler.cs -->
```csharp
// Pathway B: Commercial Deal Conversion
public async Task<Result<ConvertLeadToOpportunityResult>> Handle(
    ConvertLeadToOpportunityCommand request,
    CancellationToken ct)
{
    var lead = await _leadRepo.GetByIdAsync(request.LeadId, ct);
    if (lead == null || lead.Status == LeadStatus.Converted)
        return Result.Fail("lead_invalid_or_already_converted");

    // 1. Resolve or create Commercial Account in CRM
    var accountId = request.AccountId ?? await ResolveOrCreateAccountAsync(lead, ct);

    // 2. Instantiate new Opportunity with PD-1 validated PartyId
    var opportunity = new CrmOpportunity
    {
        Id = Guid.NewGuid(),
        TenantId = lead.TenantId,
        Title = request.DealTitle ?? $"Deal: {lead.CompanyName ?? lead.ContactName}",
        LeadId = lead.Id,
        AccountId = accountId,
        PartyId = lead.VerifiedPartyId,
        EstimatedAmount = lead.EstimatedValue ?? 0,
        CurrencyCode = lead.Currency ?? "SAR",
        PipelineId = defaultPipeline.Id,
        StageId = initialStage.Id,
        StageKey = initialStage.Key,
        OwnerUserId = request.OwnerUserId ?? lead.OwnerUserId,
        Status = OpportunityStatus.Open
    };

    // 3. Mark Lead Converted
    lead.Status = LeadStatus.Converted;
    lead.ConvertedOpportunityId = opportunity.Id;

    await _unitOfWork.SaveChangesAsync(ct);
    return Result.Ok(new ConvertLeadToOpportunityResult(opportunity.Id, accountId));
}
```

## Points de Terminaison REST Prospects

Comprend les routes publiques de prise de contact et les routes d'administration sécurisées.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| POST | /api/v1/crm/leads | [crm.leads.create] | Admin or sales-rep creation of an inbound commercial prospect lead |
| GET | /api/v1/crm/leads | [crm.leads.read] | List leads with pagination, status filters, and assigned owner scope under D4/B |
| GET | /api/v1/crm/leads/{id} | [crm.leads.read] | Get full lead dossier including discovery notes, team size, and interest metadata |
| PUT | /api/v1/crm/leads/{id}/qualify | [crm.leads.qualify] | Transition lead state to Qualified with captured qualification notes and party verification |
| POST | /api/v1/crm/leads/{id}/convert-opportunity | [crm.leads.convert] | Convert qualified lead into an active CRM Opportunity and linked Commercial Account |
| POST | /api/v1/crm/leads/{id}/convert-tenant | [crm.leads.convert] | Execute atomic TenantProvisioner saga creating operational tenant, admin role, and edition |

---

## See Also

- [CRM Commercial & Moteur de Revenus](../../technical-docs/4.5-module-crm)
- [Cycle de Vie des Opportunités & Vélocité Kanban](../../technical-docs/4.5-module-crm)
- [Comptes Commerciaux 360](../../technical-docs/4.5-module-crm)
- [Multi-locataire (Multi-Tenancy)](../../technical-docs/03-module-identity)

