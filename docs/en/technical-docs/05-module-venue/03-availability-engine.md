# Availability Engine & Interval Trees

High-speed slot calculation, blackout windows, maintenance blocks, and operating hour constraints.

The availability engine calculates bookable slots across time horizons by intersecting operating hours, reservations, and blackout intervals.

> [!NOTE]
> **High-Speed Interval Math**
> 
> In-memory interval tree searches resolve slot availability in sub-millisecond response times.

## Interval Tree Slot Calculation

High-speed interval math calculating available slots in sub-millisecond response times.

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

## Maintenance & Blackout Windows

Impose immediate resource closures for unexpected maintenance or tournament takeovers.

## Availability Resolution APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/availability` | Evaluate open slots for resource and date range | Bearer JWT | `venue.availability.view` |
| `POST` | `/api/v1/venue/blackouts` | Create maintenance blackout window | Bearer JWT | `venue.blackouts.manage` |

---

## See Also

- [Venue & Facilities Operations](../../technical-docs/05-module-venue)
- [Schedulable Resources & Composite Trees](../../technical-docs/05-module-venue)
- [Booking Workspace & 2-Phase Holds](../../technical-docs/05-module-venue)

