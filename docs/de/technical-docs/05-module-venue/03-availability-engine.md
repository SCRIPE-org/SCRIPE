# Verfügbarkeits-Engine & Intervallbäume

Schnelle Schlitzberechnung, Wartungsfenster, Sperrzeiten und Betriebszeitregeln.

Die Verfügbarkeits-Engine ermittelt freie Schlitze durch Schnittmengenbildung von Öffnungszeiten, Buchungen und Sperren.

> [!NOTE]
> **Hochgeschwindigkeits-Intervallmathematik**
> 
> In-Memory-Intervallbaumsuchen lösen Verfügbarkeiten in Submillisekunden auf.

## Intervallbaum-Berechnung

Effiziente Schlitzberechnung im Hauptspeicher mit minimaler Latenz.

<!-- src/Modules/Venue/Venue.Application/Services/AvailabilityService.cs -->
```csharp
public async Task<IReadOnlyList<TimeSlot>> CalculateAvailableSlotsAsync(
    Guid resourceId,
    DateOnly targetDate,
    CancellationToken ct = default)
{
    var operatingHours = await _hoursRepo.GetByResourceAsync(resourceId, targetDate.DayOfWeek, ct);
    var confirmedReservations = await _resRepo.GetActiveByDateAsync(resourceId, targetDate, ct);
    var activeHolds = await _holdsRepo.GetActiveHoldsAsync(resourceId, targetDate, ct);
    var blackouts = await _blackoutsRepo.GetOverlappingAsync(resourceId, targetDate, ct);

    return IntervalTreeCalculator.ComputeFreeIntervals(
        operatingHours.OpenTimeUtc,
        operatingHours.CloseTimeUtc,
        confirmedReservations.Concat(activeHolds).Concat(blackouts),
        granularityMinutes: 30
    );
}
```

## Wartungs- und Turniersperren

Sofortige Sperrung von Plätzen bei unvorhergesehenen Wartungen.

## Verfügbarkeits-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/availability` | Freie Schlitze für Ressource und Zeitraum auswerten | Bearer JWT | `venue.availability.view` |
| `POST` | `/api/v1/venue/blackouts` | Wartungssperre im System anlegen | Bearer JWT | `venue.blackouts.manage` |

---

## See Also

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Buchbare Ressourcen & Verbundbäume](../../technical-docs/05-module-venue)
- [Buchungs-Workspace & 2-Phasen-Sperren](../../technical-docs/05-module-venue)

