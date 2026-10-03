# Sportstätten-Hierarchie & Buchungssperren

Umfassender Leitfaden zur Konfiguration physischer Anlagen, buchbarer Ressourcen, Betriebszeiten und 2-Phasen-Sperren.

Erfahren Sie, wie Sie Sportanlagen standortübergreifend einrichten, Ressourcen verwalten und hochparallele Buchungen abwickeln.

> [!NOTE]
> **Parallelitätskontrolle**
> 
> SCRIPEs 2-Phasen-Sperre verhindert Doppelbuchungen zuverlässig über verteilte Redis-Mutex-Sperren.

## Schritt 1: Strukturierung von Multi-Campus-Anlagen

Definieren Sie Standorte, Gebäude und Sportzonen mit Geo-Koordinaten und Ausstattungsmerkmalen.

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

## Schritt 2: Buchbare Ressourcen & Hierarchien

Konfigurieren Sie Plätze, Hallen und Ausrüstung als atomare oder zusammengesetzte Einheiten mit Kapazitätsgrenzen.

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

## Schritt 3: Betriebszeiten & Wartungsfenster

Definieren Sie Wochenpläne, Feiertagsausnahmen und zeitweilige Schließungsintervalle.

## Schritt 4: 2-Phasen-Parallelitätssperren

Sichern Sie 15-Minuten-Reservierungen beim Checkout mit automatischem TTL-Ablauf.

## Schritt 5: Belegungsplan & Reservierung 360

Verwalten Sie den Belegungskalender, überwachen Sie Lebenszyklen und bearbeiten Sie Buchungsänderungen.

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

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Dynamische Preisgestaltung & Doppelte Buchführung](../../technical-docs/26-tutorials)

