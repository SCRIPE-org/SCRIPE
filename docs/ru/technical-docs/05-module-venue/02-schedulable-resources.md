# Бронируемые Ресурсы и Составные Деревья

Иерархическое моделирование ресурсов, правила составного бронирования и распределение емкости.

Бронируемые ресурсы представляют атомарные и составные физические активы, доступные для аренды.

> [!TIP]
> **Блокировка Составных Ресурсов**
> 
> Бронирование родительского ресурса автоматически занимает все дочерние зоны для исключения конфликтов.

## Архитектура Составной Иерархии

Наглядная декомпозиция спортивных комплексов от целых кампусов до отдельных секторов полей.

<!-- Schedulable Resource Composite Hierarchy -->
```text
Facility: Olympic Aquatic & Sports Center
├── Schedulable Resource [Id: res_pool_main] (Full 50m Olympic Pool)
│   ├── Sub-resource [res_lane_1] (Lane 1 - Speed)
│   ├── Sub-resource [res_lane_2] (Lane 2 - Speed)
│   └── Sub-resource [res_lane_3] (Lane 3 - Open Swim)
└── Schedulable Resource [res_arena_indoor] (Multi-purpose Stadium)
    ├── Partition [res_arena_half_a] (Basketball Court Alpha)
    └── Partition [res_arena_half_b] (Basketball Court Beta)
```

## Модель Дерева Ресурсов

Атомарные и составные площадки, объединенные в иерархические деревья бронирования.

<!-- src/Modules/Venue/Venue.Domain/Entities/SchedulableResource.cs -->
```csharp
public sealed class SchedulableResource : TenantAggregateRoot
{
    public Guid FacilityId { get; private set; }
    public Guid? ParentResourceId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string KindCode { get; private set; } = string.Empty;
    public int Capacity { get; private set; }
    public bool IsComposite { get; private set; }
    public PublicationStatus PublicationStatus { get; private set; }
    public TimeZoneInfo FacilityTimeZone { get; private set; } = TimeZoneInfo.Utc;

    public Result Publish(PublicationChecklist checklist)
    {
        if (!checklist.HasOperatingHours || !checklist.HasRateCard)
            return Result.Failure("Cannot publish resource without active hours and pricing.");

        PublicationStatus = PublicationStatus.Published;
        RaiseDomainEvent(new SchedulableResourcePublishedDomainEvent(Id, TenantId, FacilityId));
        return Result.Success();
    }
}
```

## Чек-лист Публикации Ресурса

Контроль тарифов, графика работы и вместимости перед открытием онлайн-записи.

## API Управления Ресурсами

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/schedulable-resources` | Список бронируемых площадок объекта с фильтрацией по вместимости | Bearer JWT | `venue.resources.view` |
| `POST` | `/api/v1/venue/schedulable-resources` | Регистрация нового атомарного или составного ресурса | Bearer JWT | `venue.resources.create` |
| `POST` | `/api/v1/venue/schedulable-resources/{id}/publish` | Опубликовать ресурс для общего бронирования | Bearer JWT | `venue.resources.publish` |

---

## See Also

- [Управление объектами и ресурсами](../../technical-docs/05-module-venue)
- [Движок Доступности и Интервальные Деревья](../../technical-docs/05-module-venue)
- [Рабочее Место Бронирования и 2-Фазные Блокировки](../../technical-docs/05-module-venue)

