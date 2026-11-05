# Kommerzielle Accounts 360

Einheitliche 360-Grad-Kundenansicht, PartyKernel-Organisationsanbindung und Finanzkennzahlen.

Accounts repräsentieren juristische Geschäftspartner, Sponsoren und Vereine ohne redundante Datenhaltung.

## PartyKernel-Integration & Universelle Parteiarchitektur

PartyKernel fungiert als führendes System für Identitäten, während CRM die kommerzielle Beziehungsebene verwaltet.

| Attribute / Concept | System of Record | CRM Role & Responsibility |
| --- | --- | --- |
| Party Identity (PartyId) | PartyKernel (Party) | Logical GUID reference; immutable organization identity. |
| Legal Name & Registration | PartyKernel (PartyOrganization) | PartyKernel owns company registration, legal names, and tax identifiers. |
| Account Classification | CRM (CrmAccountPartyRef) | Enterprise, Mid-Market, SME, Federation, or Partner Club. |
| Commercial Ownership | CRM (OwnerUserId, OwnerTeamId) | D4/B record ownership and assignment for sales representatives. |
| Pipeline Value Rollup | CRM (Computed Aggregate) | Sum of estimated amount for open vs won opportunities. |
| Interaction History | CRM (CrmSalesActivity) | Chronological timeline of touchpoints with this legal entity. |

## CrmAccountPartyRef-Entität & 360-Projektionen

Verknüpft logische Parteireferenzen mit Metadaten, Lifetime-Value-Berechnungen und Besitzrechten.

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

## D4/B-Zeilensicherheit & FLS-Finanzmaskierung

Vertriebsmitarbeiter sehen nur zugewiesene Accounts; Finanzwerte werden ohne Berechtigung maskiert.

## Accounts REST-Endpunkte & Verträge

Ermöglicht paginierte Suche, 360-Grad-Details, Accounterstellung und Eigentümerverwaltung.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/accounts | [crm.accounts.read] | List commercial accounts with search, sector, and ownership filtering under D4/B visibility |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Get full 360-degree commercial profile including active deals, contacts, and FLS figures |
| POST | /api/v1/crm/accounts | [crm.accounts.create] | Register a new commercial account referencing an existing PartyKernel organization |
| PUT | /api/v1/crm/accounts/{id} | [crm.accounts.update] | Update commercial classification, tier, or ownership assignment |

---

## See Also

- [Kommerzielles CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Kontaktkontext & Stakeholder](../../technical-docs/4.5-module-crm)
- [Opportunity-Lebenszyklus & Kanban-Geschwindigkeit](../../technical-docs/4.5-module-crm)
- [Party-Kernel-Modul](../../technical-docs/10-module-party-kernel)

