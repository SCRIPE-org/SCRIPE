# Движок Доступности и Интервальные Деревья

Мгновенный расчет свободных слотов, технические окна, перерывы и графики работы.

Движок рассчитывает свободные слоты путем пересечения рабочих часов, существующих броней и технических окон.

> [!NOTE]
> **Интервальная Математика в Памяти**
> 
> Алгоритмы обхода интервальных деревьев в RAM выдают свободные слоты с задержкой менее миллисекунды.

## Расчет Слотов через Дерево Интервалов

Мгновенная обработка пересекающихся интервалов в оперативной памяти.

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

## Окна Регламентных Работ и Турниров

Оперативное снятие площадок с аренды для проведения внепланового ремонта.

## API Расчета Доступности

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/availability` | Расчет свободных слотов для ресурса в диапазоне дат | Bearer JWT | `venue.availability.view` |
| `POST` | `/api/v1/venue/blackouts` | Создать интервал технического перерыва | Bearer JWT | `venue.blackouts.manage` |

---

## See Also

- [Управление объектами и ресурсами](../../technical-docs/05-module-venue)
- [Бронируемые Ресурсы и Составные Деревья](../../technical-docs/05-module-venue)
- [Рабочее Место Бронирования и 2-Фазные Блокировки](../../technical-docs/05-module-venue)

