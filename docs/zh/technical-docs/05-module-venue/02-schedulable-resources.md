# 可调度资源与复合层级树

分层资源建模、父子复合预订规则与最大容量分配控制。

可调度资源代表跨园区可供预约的原子与复合实体场地及配套资产。

> [!TIP]
> **复合资源互斥锁定**
> 
> 预订父级复合资源会自动独占锁定其所有子级资产，杜绝排期冲突与重复预订。

## 复合层级架构模型

体育设施从实体园区逐步下钻至独立球场分区的可视化结构分解。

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

## 可调度资源层级树模型

基于父子关系构建的原子与复合实体资产预约层级树。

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

## 资源开放上线核对清单

在正式对外开放预订前核验计费方案、营业时间与承载人数。

## 资源管理 API 接口

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/schedulable-resources` | 按容量条件检索场馆内的可调度资源清单 | Bearer JWT | `venue.resources.view` |
| `POST` | `/api/v1/venue/schedulable-resources` | 创建登记新的原子或复合可调度资源 | Bearer JWT | `venue.resources.create` |
| `POST` | `/api/v1/venue/schedulable-resources/{id}/publish` | 正式发布资源以供公众线上预约 | Bearer JWT | `venue.resources.publish` |

---

## See Also

- [场馆与体育设施运营管理](../../technical-docs/05-module-venue)
- [可用性引擎与区间树算法](../../technical-docs/05-module-venue)
- [预订工作台与两阶段并发锁定](../../technical-docs/05-module-venue)

