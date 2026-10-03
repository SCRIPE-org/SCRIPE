# Motor de Disponibilidad y Árboles de Intervalos

Cálculo rápido de turnos libres, ventanas de mantenimiento, cierres y restricciones horarias.

El motor de disponibilidad calcula los turnos libres cruzando horarios de apertura, reservas activas e intervalos de cierre.

> [!NOTE]
> **Cálculo de Intervalos de Alta Velocidad**
> 
> Búsquedas en memoria mediante árboles de intervalos resuelven la disponibilidad en fracciones de milisegundo.

## Cálculo por Árbol de Intervalos

Matemática de intervalos en memoria que garantiza respuestas inmediatas.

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

## Ventanas de Cierre y Mantenimiento

Cancelación operativa inmediata de turnos para reparaciones imprevistas.

## APIs de Resolución de Disponibilidad

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/availability` | Evaluar turnos libres para un recurso y rango de fechas | Bearer JWT | `venue.availability.view` |
| `POST` | `/api/v1/venue/blackouts` | Crear periodo de cierre por mantenimiento | Bearer JWT | `venue.blackouts.manage` |

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Recursos Programables y Árboles Compuestos](../../technical-docs/05-module-venue)
- [Espacio de Reserva y Bloqueos en 2 Fases](../../technical-docs/05-module-venue)

