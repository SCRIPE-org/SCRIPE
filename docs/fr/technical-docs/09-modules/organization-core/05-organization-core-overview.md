# Module Organization Core

Définit la hiérarchie physique et juridique des locataires, y compris les unités commerciales, les succursales, les sites et les départements.

Organization Core modélise l'organigramme et la topologie des installations.

> [!NOTE]
> **Principe de Conception**
> 
> La structure de l'organisation est hiérarchique, permettant des relations parent-enfant pour les succursales régionales et les sites.

## Qu'est-ce que Organization Core ?

Il structure le lieu et la manière dont les affaires sont menées.

### Building2 Hiérarchie Organisationnelle

Imbrication flexible d'entités juridiques, de succursales régionales, de sites et de départements.

### Network Références Stables

Les identifiants d'organisation stables sont référencés par les modules de planification, de réservation et d'académie.

## Modèle de Données

Régit des entités telles que BusinessUnit, Branch, Site et Department.

## Autorisations

Administré via organization.view, organization.create, organization.update et organization.delete.

---

## See Also

- [Module HRMS](../../technical-docs/09-modules/hrms)
- [Module Party Kernel](../../technical-docs/09-modules/party-kernel)

