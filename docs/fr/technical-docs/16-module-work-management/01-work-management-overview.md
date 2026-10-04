# Gestion des Tâches et Projets

Tableaux Kanban, suivi des sprints, comptabilisation des heures et franchissement des étapes opérationnelles.

Le module de Gestion du Travail structure les tâches d'exploitation, l'entretien des équipements et les projets d'équipe au cœur de l'application.

> [!NOTE]
> **Flux Opérationnels Liés**
> 
> Associez directement les tâches aux terrains de sport, aux dossiers d'adhérents ou aux avis de maintenance.

## Qu'est-ce que le Module de Gestion du Travail ?

Un moteur transversal et polymorphique pour affecter, cadencer et superviser les tâches opérationnelles de tous les modules.

### layers Rattachement Universel aux Entités

Liez des missions à n'importe quel dossier (adhérent, terrain, facture) sans devoir créer de tables supplémentaires.

### shield Cloisonné par Locataire (Tenant-Scoped)

Chaque élément de travail appartient à un locataire et est isolé par le filtre global du module ; la création associe automatiquement le locataire actif.

### git Statut du Cycle de Vie

Les tâches progressent via Todo → InProgress → Blocked jusqu'aux statuts terminaux Done ou Cancelled, qui horodatent la complétion.

### users Affectation d'Acteur

Une tâche peut être assignée à un acteur d'Identité par référence d'identifiant (sans contrainte de clé étrangère), ou rester non assignée.

## Structure des Dossiers de Travail

Conserve le type d'entité liée, l'objet, la description, les priorités et le journal complet des interventions.

## Cloisonnement des Missions

Toutes les interventions et leurs suivis restent strictement confinés au sein de l'organisation détentrice.

## Contrôle des Permissions Tâches

Droits modulables pour la création, l'affectation, la révision et la clôture des interventions.

---

## See Also

- [Module des Champs Personnalisés](../../technical-docs/15-module-custom-fields)
- [Collaboration Inter-Modules Approfondie](../../architecture/cross-module-collaboration)

