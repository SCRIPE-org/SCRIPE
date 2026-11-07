# Contacts Context & Stakeholders

Stakeholder management linking PartyKernel Person identities to commercial accounts with communication roles and influence hierarchy.

Contacts Context enables commercial teams to map individuals, decision-makers, athletic directors, and procurement officers to Commercial Accounts. Each contact record (CrmContactPartyRef) references a canonical PartyKernel Person identity while maintaining tenant-specific job titles, decision authority designations, primary contact flags, and communication preferences.

## Canonical Person References & Communication Context

By separating person identity in PartyKernel from commercial role context in CRM, contacts retain unified personal identities across multiple accounts, tenancies, or contractual engagements without data synchronization drift.

| Role Category | Description | Commercial Authority |
| --- | --- | --- |
| Primary Commercial Contact | Default liaison for quotes, scheduling, and notifications | Operational / Day-to-Day |
| Economic Decision Maker | Authorized to approve contracts, pricing, and capital outlays | Executive / Budget Authority |
| Technical / Athletic Evaluator | Reviews facility specifications, pitch surfaces, and academy schedules | Operational Evaluator |
| Procurement / Billing Liaison | Coordinates purchase orders, tax receipts, and payment settlements | Financial / Administrative |

## CrmContactPartyRef Entity & Association Rules

Enforces one primary commercial contact per account, valid email/phone format checks, and logical party verification prior to association.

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

## Contacts REST Endpoints & Query Surface

Full CRUD surface for contact creation, account linkage, primary designation toggles, and contextual contact point retrieval.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/contacts | [crm.contacts.read] | List contacts with account, job title, and keyword filtering under D4/B visibility |
| GET | /api/v1/crm/contacts/{id} | [crm.contacts.read] | Retrieve contact details, account associations, and recent interaction timeline |
| POST | /api/v1/crm/contacts | [crm.contacts.create] | Create and link a contact profile referencing a verified PartyKernel Person party |
| PUT | /api/v1/crm/contacts/{id} | [crm.contacts.update] | Update job title, primary commercial contact flag, or communication channels |

---

## See Also

- [Commercial CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Commercial Accounts 360](../../technical-docs/4.5-module-crm)
- [Party Kernel & Polymorphic Directory](../../technical-docs/10-module-party-kernel)

