# Commercial Accounts 360

Unified 360-degree commercial customer view, PartyKernel universal organization linkage, pipeline value aggregation, and financial metrics.

Commercial Accounts represent legal business entities, corporate sponsors, federations, and partner clubs doing business with the tenant. Instead of duplicating organizational metadata, CRM maintains a logical reference (CrmAccountPartyRef) to PartyKernel Organization entities, layering commercial relationship parameters, account owner assignments, active opportunities, and historical financial value onto the canonical identity.

## PartyKernel Integration & Universal Party Architecture

In alignment with Invariant D5/B, CRM never duplicates legal names, tax identifiers, or corporate registration numbers. PartyKernel serves as the sole system of record for party identity, while CRM manages the commercial relationship layer, pipeline value rollups, and sales engagement.

| Attribute / Concept | System of Record | CRM Role & Responsibility |
| --- | --- | --- |
| Party Identity (PartyId) | PartyKernel (Party) | Logical GUID reference; immutable organization identity. |
| Legal Name & Registration | PartyKernel (PartyOrganization) | PartyKernel owns company registration, legal names, and tax identifiers. |
| Account Classification | CRM (CrmAccountPartyRef) | Enterprise, Mid-Market, SME, Federation, or Partner Club. |
| Commercial Ownership | CRM (OwnerUserId, OwnerTeamId) | D4/B record ownership and assignment for sales representatives. |
| Pipeline Value Rollup | CRM (Computed Aggregate) | Sum of estimated amount for open vs won opportunities. |
| Interaction History | CRM (CrmSalesActivity) | Chronological timeline of touchpoints with this legal entity. |

## CrmAccountPartyRef Entity & 360 DTO Projections

The account aggregate root combines logical party references with commercial metadata, lifetime value calculations, and row-level ownership grants.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmAccountPartyRef.cs -->
```csharp
public class CrmAccountPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Organization).
    /// </summary>
    public Guid PartyId { get; set; }
    
    public string AccountNameSnapshot { get; set; } = null!;
    public string? CommercialSector { get; set; }
    public string? AccountTier { get; set; } // Tier 1, Strategic, Enterprise, Standard
    
    public Guid? OwnerUserId { get; set; }
    public Guid? OwnerTeamId { get; set; }
    
    public decimal TotalWonRevenue { get; set; }
    public int ActiveOpportunitiesCount { get; set; }
}
```

## D4/B Row-Level Security & Financial FLS Masking

Sales reps only see accounts assigned to their user ID or team, while managers access records via explicit CrmRecordManagerGrant permissions. When a user lacks financial view entitlements, estimated deal values and pipeline metrics are masked on both the API and presentation layers.

## Accounts REST Endpoints & Contracts

Provides paginated catalog search, 360-degree detail retrieval, commercial account creation, and ownership management.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/accounts | [crm.accounts.read] | List commercial accounts with search, sector, and ownership filtering under D4/B visibility |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Get full 360-degree commercial profile including active deals, contacts, and FLS figures |
| POST | /api/v1/crm/accounts | [crm.accounts.create] | Register a new commercial account referencing an existing PartyKernel organization |
| PUT | /api/v1/crm/accounts/{id} | [crm.accounts.update] | Update commercial classification, tier, or ownership assignment |

---

## See Also

- [Commercial CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Contacts Context & Stakeholders](../../technical-docs/4.5-module-crm)
- [Opportunities Lifecycle & Kanban Velocity](../../technical-docs/4.5-module-crm)
- [Party Kernel & Polymorphic Directory](../../technical-docs/10-module-party-kernel)

