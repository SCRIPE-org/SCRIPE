# Kontaktkontext & Stakeholder

Stakeholder-Management zur Zuordnung von PartyKernel-Personen zu kommerziellen Accounts.

Ermöglicht Vertriebsteams die Abbildung von Entscheidungsträgern und Ansprechpartnern auf Unternehmensebene.

## Kanonische Personenreferenzen & Kommunikation

Trennung der universellen Personenidentität in PartyKernel vom mandantenspezifischen geschäftlichen Kontext.

| Role Category | Description | Commercial Authority |
| --- | --- | --- |
| Primary Commercial Contact | Default liaison for quotes, scheduling, and notifications | Operational / Day-to-Day |
| Economic Decision Maker | Authorized to approve contracts, pricing, and capital outlays | Executive / Budget Authority |
| Technical / Athletic Evaluator | Reviews facility specifications, pitch surfaces, and academy schedules | Operational Evaluator |
| Procurement / Billing Liaison | Coordinates purchase orders, tax receipts, and payment settlements | Financial / Administrative |

## CrmContactPartyRef-Entität & Zuordnungsregeln

Erzwingt genau einen primären Kontakt pro Account und validiert Identitäten vor der Verknüpfung.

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

## Kontakte REST-Endpunkte & Abfragefläche

Vollständige CRUD-Schnittstelle für Kontakterstellung, Kontoverknüpfung und Kommunikationskanäle.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/contacts | [crm.contacts.read] | List contacts with account, job title, and keyword filtering under D4/B visibility |
| GET | /api/v1/crm/contacts/{id} | [crm.contacts.read] | Retrieve contact details, account associations, and recent interaction timeline |
| POST | /api/v1/crm/contacts | [crm.contacts.create] | Create and link a contact profile referencing a verified PartyKernel Person party |
| PUT | /api/v1/crm/contacts/{id} | [crm.contacts.update] | Update job title, primary commercial contact flag, or communication channels |

---

## See Also

- [Kommerzielles CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Kommerzielle Accounts 360](../../technical-docs/4.5-module-crm)
- [Party-Kernel-Modul](../../technical-docs/10-module-party-kernel)

