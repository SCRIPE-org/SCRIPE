# Hiérarchie des Complexes & Réservations Parallèles

Parcours complet de configuration des infrastructures sportives, ressources réservables, plannings et verrous 2-phases.

Apprenez à structurer des complexes multisites, gérer les ressources réservables, définir les plages de maintenance et traiter les réservations concurrentes.

> [!NOTE]
> **Contrôle de Concurrence**
> 
> Le moteur de réservation en 2 phases de SCRIPE prévient les doubles réservations grâce aux verrous mutex distribués sous Redis.

## Étape 1 : Structuration des Complexes Multisites

Définissez les sites géographiques, bâtiments et zones sportives avec coordonnées GPS et équipements.

<!-- Create Site (POST /api/v1/venue/sites) -->
```json
{
  "name": "Manhattan Sports Complex",
  "address": "450 W 33rd St, New York, NY 10001",
  "timeZone": "America/New_York",
  "latitude": 40.7535,
  "longitude": -73.9995
}
```

## Étape 2 : Création des Ressources Réservables

Configurez terrains, courts et matériels comme actifs atomiques ou composites avec limites de capacité.

<!-- Resource Hierarchy Visual Structure -->
```text
Manhattan Sports Complex (Site)
└── Building A: Indoor Arenas (Facility)
    ├── Basketball Court 1 (Schedulable Resource - Hardwood)
    │   ├── Half Court A (Sub-resource)
    │   └── Half Court B (Sub-resource)
    ├── Tennis Court East (Schedulable Resource - Clay)
    └── Padel Court North (Schedulable Resource - Panoramic Glass)
```

## Étape 3 : Horaires d'Ouverture & Fermetures

Paramétrez les horaires hebdomadaires récurrents, jours fériés et créneaux de maintenance.

## Étape 4 : Moteur de Verrouillage Concurrentiel en 2 Phases

Posez une option de réservation atomique de 15 minutes durant le paiement avec expiration TTL automatique.

## Étape 5 : Planning Opérationnel & Vue Réservation 360

Pilotez le tableau de bord de répartition, suivez les cycles de vie des réservations et traitez les modifications.

<!-- Hold Acquisition (POST /api/v1/venue/booking-holds) -->
```bash
curl -X POST http://localhost:5000/api/v1/venue/booking-holds \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Idempotency-Key: hold_8f93a10c-2374-4b51" \
  -H "Content-Type: application/json" \
  -d '{
    "facilityId": "f781a921-2e55-46aa-bfa7-4f51e0618012",
    "resourceId": "b1836f33-1498-466d-8e68-07d4fa124991",
    "customerReferenceId": "cust_9921",
    "startTimeUtc": "2026-10-10T14:00:00Z",
    "endTimeUtc": "2026-10-10T15:00:00Z",
    "holdDurationMinutes": 10
  }'
```

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Tarification Dynamique & Comptabilité en Partie Double](../../technical-docs/26-tutorials)

