# Contexte des Contacts & Parties Prenantes

Gestion des parties prenantes reliant les personnes de PartyKernel aux comptes commerciaux.

Permet aux équipes commerciales d'associer décideurs et interlocuteurs clés aux comptes clients.

## Références Canoniques de Personnes & Communication

L'identité de la personne reste unifiée dans PartyKernel tandis que son rôle commercial est propre au locataire.

| Role Category | Description | Commercial Authority |
| --- | --- | --- |
| Primary Commercial Contact | Default liaison for quotes, scheduling, and notifications | Operational / Day-to-Day |
| Economic Decision Maker | Authorized to approve contracts, pricing, and capital outlays | Executive / Budget Authority |
| Technical / Athletic Evaluator | Reviews facility specifications, pitch surfaces, and academy schedules | Operational Evaluator |
| Procurement / Billing Liaison | Coordinates purchase orders, tax receipts, and payment settlements | Financial / Administrative |

## Entité CrmContactPartyRef & Règles d'Association

Exige un contact principal unique par compte et vérifie l'existence de la personne dans PartyKernel.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmContactPartyRef.cs -->
```csharp
public class CrmContactPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Person).
    /// </summary>
    public Guid PartyId { get; set; }
    
    /// <summary>
    /// Optional parent Commercial Account.
    /// </summary>
    public Guid? AccountId { get; set; }
    
    public string ContactNameSnapshot { get; set; } = null!;
    public string? JobTitle { get; set; }
    public string? Department { get; set; }
    public bool IsPrimaryContact { get; set; }
    
    public string? DirectEmail { get; set; }
    public string? DirectPhone { get; set; }
}
```

## Points de Terminaison REST Contacts

Gestion complète pour la création, la liaison de comptes et l'accès aux canaux de communication.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/contacts | [crm.contacts.read] | List contacts with account, job title, and keyword filtering under D4/B visibility |
| GET | /api/v1/crm/contacts/{id} | [crm.contacts.read] | Retrieve contact details, account associations, and recent interaction timeline |
| POST | /api/v1/crm/contacts | [crm.contacts.create] | Create and link a contact profile referencing a verified PartyKernel Person party |
| PUT | /api/v1/crm/contacts/{id} | [crm.contacts.update] | Update job title, primary commercial contact flag, or communication channels |

---

## See Also

- [CRM Commercial & Moteur de Revenus](../../technical-docs/4.5-module-crm)
- [Comptes Commerciaux 360](../../technical-docs/4.5-module-crm)
- [Module Party Kernel](../../technical-docs/10-module-party-kernel)

