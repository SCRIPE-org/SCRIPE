# Graphe relationnel & comptes d entreprise B2B

Liens hiérarchiques, comptes B2B mère-fille et autorisations de tutelle parentale.

Le graphe relie les parties par des liaisons orientées : employeur/salarié, parent/enfant, sponsor/club.

> [!TIP]
> **Topologie de comptes fondée sur les graphes**
> 
> Les relations bidirectionnelles structurent la facturation groupée d entreprise et les comptes familiaux.

## Architecture relationnelle orientée

Liaisons typées dotées de périodes de validité, droits attachés et délégations de paiement.

## Comptes B2B & facturation mensuelle groupée

Rattachement de sportifs et salariés aux comptes employeurs pour émission de factures globales mensuelles.

## APIs du graphe de relations

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/relationships` | Consulter les relations actives pour une partie donnée | Bearer JWT | `parties.relationships.view` |
| `POST` | `/api/v1/party-kernel/relationships` | Établir une nouvelle relation entre deux parties | Bearer JWT | `parties.relationships.manage` |

---

## See Also

- [Module Party Kernel](../../technical-docs/10-module-party-kernel)
- [Modèle de partie polymorphe & gestion des contacts](../../technical-docs/10-module-party-kernel)

