# الموارد القابلة للجدولة والأشجار المركبة

نمذجة الموارد الهرمية، قواعد الحجز المركبة بين الأصل والفرع، وتوزيع السعات.

تمثل الموارد القابلة للجدولة الأصول المادية الذرية والمركبة المتاحة للحجز عبر كافة المنشآت.

> [!TIP]
> **قفل الموارد المركبة**
> 
> حجز مورد أب يحجز تلقائيًا جميع الأصول التابعة له لمنع تعارض المواعيد والازدواجية.

## هندسة الهرمية المركبة

تمثيل مرئي لتفكيك المنشآت الرياضية من المقار الرئيسية وصولاً لأقسام الملاعب الفردية.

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

## نموذج شجرة الموارد القابلة للجدولة

أصول مادية ذرية ومركبة منظمة في أشجار حجز تابعة ومتبوعة.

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

## قائمة جاهزية النشر

التحقق من التسعير وساعات العمل وحدود السعة قبل تنشيط المورد للحجز.

## واجهات برمجة إدارة الموارد

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/schedulable-resources` | قائمة الأصول القابلة للجدولة لمنشأة معينة مع تصفيات السعة | Bearer JWT | `venue.resources.view` |
| `POST` | `/api/v1/venue/schedulable-resources` | تسجيل مورد جديد ذري أو مركب قابل للجدولة | Bearer JWT | `venue.resources.create` |
| `POST` | `/api/v1/venue/schedulable-resources/{id}/publish` | نشر المورد ليصبح متاحًا للحجز العام | Bearer JWT | `venue.resources.publish` |

---

## See Also

- [إدارة المنشآت والمرافق الرياضية](../../technical-docs/05-module-venue)
- [محرك التوفر وأشجار الفترات الزمنية](../../technical-docs/05-module-venue)
- [مساحة عمل الحجز والأقفال المرحلية](../../technical-docs/05-module-venue)

