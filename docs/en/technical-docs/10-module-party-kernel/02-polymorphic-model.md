# Polymorphic Party Model

Person and Organization abstractions, unified address book, and contact point management.

The Party Kernel provides a unified polymorphic foundation representing all individuals and corporate entities.

> [!NOTE]
> **Decoupled Entity Modeling**
> 
> A single party entity can simultaneously hold roles as a customer, a staff coach, and a corporate vendor.

## Person vs. Organization Architecture

Polymorphic base class separating individual demographic data from registered corporate structures.

<!-- src/Modules/PartyKernel/PartyKernel.Domain/Entities/Party.cs -->
```csharp
public abstract class Party : TenantAggregateRoot
{
    public PartyType Type { get; protected set; }
    public string DisplayName { get; protected set; } = string.Empty;
    public List<ContactPoint> ContactPoints { get; } = new();
    public List<PartyRole> Roles { get; } = new();

    public void AddContactPoint(ContactPointType type, string value, bool isPrimary = false)
    {
        if (isPrimary) ContactPoints.ForEach(cp => cp.ClearPrimary());
        ContactPoints.Add(new ContactPoint(Id, type, value, isPrimary));
    }
}

public sealed class PartyPerson : Party
{
    public string FirstName { get; private set; } = string.Empty;
    public string LastName { get; private set; } = string.Empty;
    public DateOnly? BirthDate { get; private set; }
}

public sealed class PartyOrganization : Party
{
    public string LegalName { get; private set; } = string.Empty;
    public string TaxRegistrationNumber { get; private set; } = string.Empty;
}
```

## Contact Point Management

Multi-channel contact details (email, phone, SMS, WhatsApp) with primary flags and verification statuses.

## Party Model APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/parties` | Search parties across Person and Organization types | Bearer JWT | `parties.view` |
| `POST` | `/api/v1/party-kernel/parties/person` | Register an individual person profile | Bearer JWT | `parties.create` |

---

## See Also

- [Party Kernel & Polymorphic Directory](../../technical-docs/10-module-party-kernel)
- [Party Relationship Graph](../../technical-docs/10-module-party-kernel)
- [Party Deduplication & Merge Engine](../../technical-docs/10-module-party-kernel)

