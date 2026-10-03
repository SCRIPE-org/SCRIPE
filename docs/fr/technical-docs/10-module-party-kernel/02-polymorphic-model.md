# Modèle de partie polymorphe & gestion des contacts

Identité unifiée pour personnes, structures morales et prestataires avec gestion multicanale des coordonnées.

Le Party Kernel fournit un référentiel d identité unifié pour individus et entités dans l ensemble du système.

> [!NOTE]
> **Séparation de l identité et des rôles**
> 
> Une même entité peut cumuler simultanément les statuts de client, d intervenant technique et de fournisseur.

## Architecture Personne physique vs Morale

Classe de base polymorphe distinguant l état civil individuel des inscriptions sociétaires déclarées.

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

## Gestion omnicanale des points de contact

Coordonnées multicanales (email, téléphone, SMS, WhatsApp) avec indicateurs principaux et états de vérification.

## APIs du modèle de parties

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/parties` | Rechercher des parties parmi les types Personne et Entreprise | Bearer JWT | `parties.view` |
| `POST` | `/api/v1/party-kernel/parties/person` | Enregistrer le profil individuel d une personne | Bearer JWT | `parties.create` |

---

## See Also

- [Module Party Kernel](../../technical-docs/10-module-party-kernel)
- [Graphe relationnel & comptes d entreprise B2B](../../technical-docs/10-module-party-kernel)
- [Moteur de déduplication & fusion sécurisée](../../technical-docs/10-module-party-kernel)

