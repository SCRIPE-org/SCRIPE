# Veranstaltungsort-Buchungsreise

Umfassender Durchgang zur Einrichtung von Sportanlagen, Echtzeit-Verfügbarkeits-Slotsperren und Buchungslebenszyklus-Workflows.

Erkunden Sie den kompletten Betriebsworkflow von Sportanlagen von der Platzerstellung bis zum Reservierungs-Check-in und automatisierten Benachrichtigungen.

> [!NOTE]
> **Parallelitätsschutz**
> 
> Verteiltes Redis-Locking verhindert Doppelbuchungen bei gleichzeitigen Kundenreservierungsversuchen.

## Schritt 1: Campus- & Anlagenkonfiguration

Definieren Sie Sportanlagen, Hallen, Außenplätze, Oberflächentypen und Betriebszeiten.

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

## Schritt 2: Echtzeit-Verfügbarkeit & Slotsperre

Fragen Sie dynamische Platzpläne ab und erwerben Sie vorübergehende verteilte Sperren für ausgewählte Reservierungsfenster.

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

## Schritt 3: Kundenreservierung & Checkout-Ablauf

Senden Sie Buchungsdetails, berechnen Sie dynamische Preise und ändern Sie den Status von Ausstehend auf Reserviert.

## Schritt 4: Ausrüstungs- & Trainer-Zusatzpaketzuweisung

Fügen Sie Mietausrüstung, Flutlichtpakete und zertifizierte Trainingseinheiten zu aktiven Platzreservierungen hinzu.

## Schritt 5: QR-Code-Check-in & Zugangskontrolle

Generieren Sie verschlüsselte, zeitlich begrenzte QR-Pässe für die Hardware-Verifikation am Drehkreuz und den Einlass.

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

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Preisgestaltung & Finanzen Reise](../../technical-docs/27-tutorials/tut-user-journeys)

