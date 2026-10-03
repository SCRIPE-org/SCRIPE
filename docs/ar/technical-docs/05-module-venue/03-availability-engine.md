# محرك التوفر وأشجار الفترات الزمنية

حساب سريع للفترات الشاغرة، فترات الصيانة والإغلاق، وقيود ساعات التشغيل.

يحسب محرك التوفر الفترات القابلة للحجز عبر تقاطع ساعات العمل، الحجوزات القائمة، وفترات التوقف.

> [!NOTE]
> **رياضيات الفترات الزمنية فائقة السرعة**
> 
> تعتمد خوارزمية البحث في أشجار الفترات الزمنية في الذاكرة لتحديد التوفر في أجزاء من الثانية.

## حساب الفترات عبر شجرة الفواصل الزمنية

عمليات حسابية متقدمة في الذاكرة تتيح استجابة في أجزاء من المللي ثانية.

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

## نوافذ الصيانة والإغلاقات الطارئة

فرض إغلاقات فورية على الموارد للصيانة المفاجئة أو استضافة البطولات.

## واجهات برمجة استعلام التوفر

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/availability` | تقييم الفترات المتاحة لمورد معين ونطاق زمني | Bearer JWT | `venue.availability.view` |
| `POST` | `/api/v1/venue/blackouts` | إنشاء فترة إغلاق صيانة مؤقتة | Bearer JWT | `venue.blackouts.manage` |

---

## See Also

- [إدارة المنشآت والمرافق الرياضية](../../technical-docs/05-module-venue)
- [الموارد القابلة للجدولة والأشجار المركبة](../../technical-docs/05-module-venue)
- [مساحة عمل الحجز والأقفال المرحلية](../../technical-docs/05-module-venue)

