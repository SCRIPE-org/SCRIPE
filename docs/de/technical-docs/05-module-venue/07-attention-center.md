# Attention Center & Ausnahme-Bereinigung

Automatische Erkennung stockender Checkouts, Zahlungsdifferenzen und abgelaufener Sperren.

Das Attention Center alarmiert Betriebsleiter bei Unregelmäßigkeiten, die manuelles Eingreifen erfordern.

> [!WARNING]
> **Proaktive Anomalie-Erkennung**
> 
> Kontinuierliche Hintergrundprüfungen erkennen Störungen, bevor Terminkollisionen entstehen.

## Klassifizierung betrieblicher Ausnahmen

Automatische Einstufung von Vorfällen nach Dringlichkeit und Auswirkung.

## Sperren-Bereinigungsdienst

Hintergrund-Worker gibt verwaiste Redis-Locks frei und bereinigt Altbestände alle 60 Sekunden.

## Attention-Center-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/attention-items` | Details eines Attention-Center-Alarms per ID abrufen | Bearer JWT | `venue.attention.view` |
| `POST` | `/api/v1/venue/attention-items/{id}/resolve` | Prüffall als gelöst markieren mit Audit-Kommentar | Bearer JWT | `venue.attention.manage` |

---

## See Also

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Buchungs-Workspace & 2-Phasen-Sperren](../../technical-docs/05-module-venue)

