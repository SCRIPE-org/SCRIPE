# Éléments de travail & schémas dynamiques de champs

Décomposition hiérarchique, assignation de tâches, liaison de champs personnalisés et dépendances.

Work Management structure opérations de terrain, ordres de maintenance et tickets support en tâches auditables.

> [!TIP]
> **Schémas polymorphes d éléments de travail**
> 
> Les éléments s adaptent selon leur catégorie, chargeant les champs requis et contrôles de validité appropriés.

## Structure de découpage du travail (WBS)

Arborescence à plusieurs niveaux gérant initiatives, chantiers, tâches, sous-tâches et listes de contrôle.

## Intégration de groupes de champs personnalisés

Ajout direct d attributs propres au locataire : numéros de série, coûts d intervention ou niveau d urgence.

## APIs des éléments de travail

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/work-management/work-items` | Lister les tâches avec filtres multicritères | Bearer JWT | `work.items.view` |
| `POST` | `/api/v1/work-management/work-items` | Créer un nouvel élément de travail avec ses champs personnalisés | Bearer JWT | `work.items.manage` |

---

## See Also

- [Gestion des Tâches et Projets](../../modules/work-management/work-management-overview)
- [Tableaux Kanban & automates d états](../../technical-docs/16-module-work-management)
- [Politiques SLA & escalade automatisée](../../technical-docs/16-module-work-management)

