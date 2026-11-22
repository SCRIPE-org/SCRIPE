# Parcours Réservation de Terrains

Visite complète de la configuration des complexes sportifs, du verrouillage de créneaux en temps réel et du cycle de vie des réservations.

Découvrez l'ensemble des opérations d'installations sportives de la création des terrains à l'enregistrement des joueurs.

> [!NOTE]
> **Garde de concurrence**
> 
> Le verrouillage distribué Redis empêche les doubles réservations lors de tentatives simultanées de clients.

## Étape 1 : Configuration du campus et des installations

Définissez campus sportifs, gymnases couverts, terrains extérieurs, types de surfaces et horaires d'ouverture.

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

## Étape 2 : Disponibilité en temps réel et verrouillage de créneaux

Consultez les plannings dynamiques des terrains et appliquez des verrous temporaires sur les créneaux sélectionnés.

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

## Étape 3 : Réservation client et flux de paiement

Soumettez les informations de réservation, calculez la tarification dynamique et passez du statut En attente à Réservé.

## Étape 4 : Attribution d'équipements et d'entraîneurs

Ajoutez matériel de location, éclairage et séances de coaching certifié aux réservations de terrains actives.

## Étape 5 : Enregistrement par code QR et contrôle d'accès

Générez des laissez-passer QR chiffrés et temporaires pour la validation matérielle des tourniquets et l'accès des usagers.

<!-- Create Draft (POST /api/v1/Reservations) -->
```bash
curl -X POST http://localhost:5000/api/v1/Reservations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "resourceId": "<encrypted-resource-id>",
    "customerPartyId": "<encrypted-party-id>",
    "requestedStartUtc": "2026-10-20T09:00:00Z",
    "requestedEndUtc": "2026-10-20T10:00:00Z",
    "quantity": 1,
    "idempotencyKey": "draft_intent_8f93a10c-2374-4b51"
  }'
```

<!-- Hold Acquisition (POST /api/v1/BookingHolds) -->
```bash
curl -X POST http://localhost:5000/api/v1/BookingHolds \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reservationId": "<encrypted-reservation-id>",
    "idempotencyKey": "hold_intent_45ae79e1-65d1-447e"
  }'
```

<!-- Calculate Price Quote (reuse the same body and key on retry) -->
```bash
curl -X POST http://localhost:5000/api/v1/catalog-pricing/price-quotes/calculate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "offeringId": "<encrypted-offering-id>",
    "schedulableResourceId": "<encrypted-resource-id>",
    "partyId": "<encrypted-party-id>",
    "quantity": 1,
    "requestedStartUtc": "2026-10-20T09:00:00Z",
    "requestedEndUtc": "2026-10-20T10:00:00Z",
    "currencyCode": "EGP",
    "expiresAtUtc": "2026-10-20T09:30:00Z",
    "idempotencyKey": "quote_intent_6198e7f8-52b2-4e73"
  }'
```

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Parcours Tarification & Finances](../../technical-docs/27-tutorials/tut-user-journeys)

