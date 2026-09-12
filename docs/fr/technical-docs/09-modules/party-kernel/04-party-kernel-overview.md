# Module Party Kernel

L'annuaire commercial central gérant les personnes, les organisations, les points de contact, les relations et les candidats à la fusion de données.

Le module Party Kernel est le registre principal pour les entités commerciales. Il suit les personnes et les organisations, leurs coordonnées et leurs relations.

> [!NOTE]
> **Principe de Conception**
> 
> Party Kernel utilise un schéma neutre représentant tous les acteurs commerciaux (Clients, Tuteurs, Personnel) sous forme de Parties génériques.

## Qu'est-ce que Party Kernel ?

Il forme la base du CRM et de la facturation.

### Users2 Parties Génériques

Représentation uniforme des individus et des entités juridiques.

### GitMerge Dédoublonnage des Données

Identifie les enregistrements en double et facilite leur fusion propre.

## Modèle de Données

Régit des entités telles que Party, PartyPerson, PartyOrganization, PartyRole, PartyRelationship et ContactPoint.

## Autorisations

Protégé par party.view, party.create, party.update et party.delete.

---

## See Also

- [Module HRMS](../../technical-docs/09-modules/hrms)
- [Module Organization Core](../../technical-docs/09-modules/organization-core)

