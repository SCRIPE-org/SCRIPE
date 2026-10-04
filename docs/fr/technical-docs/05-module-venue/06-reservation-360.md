# Réservation 360 & Moteur d'États

Cycle de vie complet, modifications en cours de contrat, pointage des présences et audit.

Réservation 360 regroupe données clients, preuves de paiement, avenants horaires et droits d'accès.

> [!TIP]
> **Automate à États Finis**
> 
> Des transitions strictes encadrent la réservation de l'état Brouillon jusqu'à Clôturée ou Annulée.

## Cycle de Vie des États de Réservation

Traçabilité intégrale de l'initiation du dossier jusqu'à son archivage.

<!-- Reservation Lifecycle Transitions -->
```text
State Transitions:
Draft ──► Held ──► Confirmed ──► CheckedIn ──► Completed
                    │                │
                    ├──► Cancelled   └──► NoShow
                    │
                    └──► Rescheduled
```

## Avenants Opérationnels & Surclassements

Prolongations de durée, permutation de terrains et options matérielles avec recalcul automatique.

## APIs Réservation 360

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/reservations/{id}` | Consulter le dossier intégral et l'historique d'audit | Bearer JWT | `venue.reservations.view` |
| `POST` | `/api/v1/venue/reservations/{id}/check-in` | Pointer la présence physique des participants sur le site | Bearer JWT | `venue.reservations.update` |
| `POST` | `/api/v1/venue/reservations/{id}/reschedule` | Reprogrammer une réservation sur un nouveau créneau | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Espace de Réservation & Verrous 2-Phases](../../technical-docs/05-module-venue)

