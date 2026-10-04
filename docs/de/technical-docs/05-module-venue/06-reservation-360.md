# Reservierung 360 & Status-Engine

Vollständige Reservierungszustände, operative Anpassungen, Teilnehmer-Check-in und Audit-Historie.

Reservierung 360 bündelt alle Kundendaten, Belege, Umbuchungen und Zutrittsberechtigungen.

> [!TIP]
> **Endlicher Zustandsautomat**
> 
> Strikte Zustandsübergänge steuern Buchungen von Entwurf bis Abschluss oder Stornierung.

## Vollständiger Reservierungs-Lebenszyklus

Lückenlose Historie von der ersten Anfrage bis zur Archivierung.

<!-- Reservation Lifecycle Transitions -->
```text
State Transitions:
Draft ──► Held ──► Confirmed ──► CheckedIn ──► Completed
                    │                │
                    ├──► Cancelled   └──► NoShow
                    │
                    └──► Rescheduled
```

## Operative Anpassungen & Upgrades

Verlängerungen, Platzwechsel und Mietausrüstung mit automatischer Neuberechnung bearbeiten.

## Reservierung-360-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/reservations/{id}` | Vollständige Buchungsdetails und Audit-Historie abrufen | Bearer JWT | `venue.reservations.view` |
| `POST` | `/api/v1/venue/reservations/{id}/check-in` | Physisches Erscheinen des Teilnehmers vor Ort erfassen | Bearer JWT | `venue.reservations.update` |
| `POST` | `/api/v1/venue/reservations/{id}/reschedule` | Reservierung auf einen neuen Zeitschlitz verlegen | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Buchungs-Workspace & 2-Phasen-Sperren](../../technical-docs/05-module-venue)

