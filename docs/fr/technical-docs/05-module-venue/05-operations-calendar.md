# Planning Opérationnel & Grille de Dispatching

Chronogrammes Gantt temps réel, cartes thermiques, détection visuelle de conflits et ajustements.

Le planning opérationnel offre aux gestionnaires une visibilité complète sur l'état des terrains et des matchs.

> [!NOTE]
> **Rendu Temps Réel à 60 FPS**
> 
> Le canevas virtualisé anime des milliers d'événements quotidiens avec une fluidité totale.

## Grille de Dispatching Multi-Terrains

Interface visuelle glisser-déposer pour réassigner des créneaux avec détection immédiate de chevauchements.

## Chronogramme Gantt Temps Réel

Espace de travail performant visualisant l'ensemble des réservations du site.

## APIs de Planning & Dispatching

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/operations-calendar` | Consulter les blocs du calendrier opérationnel d'un site | Bearer JWT | `venue.calendar.view` |

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Espace de Réservation & Verrous 2-Phases](../../technical-docs/05-module-venue)

