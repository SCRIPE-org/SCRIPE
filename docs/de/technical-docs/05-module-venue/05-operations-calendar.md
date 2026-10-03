# Betriebskalender & Dispositionsraster

Echtzeit-Gantt-Diagramme, Belegungs-Heatmaps, Konfliktdarstellung und manuelle Übersteuerungen.

Der Betriebskalender verschafft Managern vollständige Übersicht über Platzbelegungen und Spielpläne.

> [!NOTE]
> **Echtzeit-Timeline-Rendering**
> 
> Virtualisierte Timeline verarbeitet tausende tägliche Buchungsblöcke flüssig bei 60 FPS.

## Mehrplatz-Dispositionsraster

Visuelle Benutzeroberfläche zur Umplanung per Drag-and-Drop mit sofortiger Konflikterkennung.

## Echtzeit-Gantt-Zeitleiste

Performante Arbeitsfläche zur gleichzeitigen Anzeige hunderter Platzbuchungen.

## Dispositions- und Kalender-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/operations-calendar` | Betriebskalenderblöcke einer Anlage abfragen | Bearer JWT | `venue.calendar.view` |

---

## See Also

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Buchungs-Workspace & 2-Phasen-Sperren](../../technical-docs/05-module-venue)

