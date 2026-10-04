# 可用性引擎与区间树算法

空闲时段快速计算、维护停运时段、场地封锁与营业时间约束求解。

可用性计算引擎通过取营业时间、已有预订与维护关停周期的交集，高效求解可预订时段。

> [!NOTE]
> **超高速内存区间树算法**
> 
> 基于内存区间树的高效搜索，确保在亚毫秒级时间内返回时段空闲状态。

## 基于区间树的时段求解

高性能内存计算，为用户提供毫无延迟的预约时段展示。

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

## 设施维护与赛事场地封控

应对紧急设施抢修或大型赛事的即时性闭馆锁定。

## 可用性查询 API 接口

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/availability` | 评估指定资源在目标时间范围内的可用场次 | Bearer JWT | `venue.availability.view` |
| `POST` | `/api/v1/venue/blackouts` | 创建临时性场地维保停运窗口 | Bearer JWT | `venue.blackouts.manage` |

---

## See Also

- [场馆与体育设施运营管理](../../technical-docs/05-module-venue)
- [可调度资源与复合层级树](../../technical-docs/05-module-venue)
- [预订工作台与两阶段并发锁定](../../technical-docs/05-module-venue)

