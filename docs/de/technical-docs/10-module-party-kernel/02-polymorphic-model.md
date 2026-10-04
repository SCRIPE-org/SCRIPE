# Polymorphes Parteimodell & Kontaktverwaltung

Einheitliche Identität für Personen, Organisationen und Lieferanten mit Multichannel-Kontaktverwaltung.

Der Party Kernel bietet ein zentrales Identitätsmodell für Personen und Organisationen im gesamten System.

> [!NOTE]
> **Identitäts- und Rollentrennung**
> 
> Eine einzelne Entität kann gleichzeitig Rollen als Kunde, Trainer und Firmenlieferant innehaben.

## Architektur: Person vs. Organisation

Polymorphe Basisklasse zur Trennung individueller demografischer Daten von eingetragenen Unternehmensstrukturen.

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

## Multichannel-Kontaktpunktverwaltung

Mehrkanal-Kontaktdaten (E-Mail, Telefon, SMS, WhatsApp) mit Standard-Flags und Verifizierungsstatus.

## Parteimodell-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/parties` | Parteien über Personen- und Organisationstypen durchsuchen | Bearer JWT | `parties.view` |
| `POST` | `/api/v1/party-kernel/parties/person` | Individuelles Personenprofil registrieren | Bearer JWT | `parties.create` |

---

## See Also

- [Party-Kernel-Modul](../../technical-docs/10-module-party-kernel)
- [Beziehungsgraph & B2B-Unternehmenskonten](../../technical-docs/10-module-party-kernel)
- [Deduplizierungs- & Bereinigungs-Engine](../../technical-docs/10-module-party-kernel)

