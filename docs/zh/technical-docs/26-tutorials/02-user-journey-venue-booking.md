# 场馆层级架构与高并发预订

端到端旅程：配置实体体育设施、可调度资源、营业时间表以及两阶段并发锁定机制。

学习如何配置多园区场馆、管理可预约资产、定义维护封锁期并处理高并发预订流程。

> [!NOTE]
> **高并发锁控机制**
> 
> SCRIPE 两阶段持有引擎通过 Redis 分布式互斥锁，彻底杜绝超卖与重复预订。

## 步骤 1：构建多校区与园区场馆

定义实体园区、建筑与运动分区，并标注地理坐标与配套服务设施标签。

<!-- Create Site (POST /api/v1/venue/sites) -->
```json
{
  "name": "Manhattan Sports Complex",
  "address": "450 W 33rd St, New York, NY 10001",
  "timeZone": "America/New_York",
  "latitude": 40.7535,
  "longitude": -73.9995
}
```

## 步骤 2：创建可调度资源与层级结构

将球场、赛道与器材配置为原子或复合可调度资产，并设定最大容纳人数。

<!-- Resource Hierarchy Visual Structure -->
```text
Manhattan Sports Complex (Site)
└── Building A: Indoor Arenas (Facility)
    ├── Basketball Court 1 (Schedulable Resource - Hardwood)
    │   ├── Half Court A (Sub-resource)
    │   └── Half Court B (Sub-resource)
    ├── Tennis Court East (Schedulable Resource - Clay)
    └── Padel Court North (Schedulable Resource - Panoramic Glass)
```

## 步骤 3：配置营业时间与维护关停窗口

设定每周营业周期、法定节假日例外安排以及设施定期维护停运时段。

## 步骤 4：两阶段并发锁定引擎

在结账结算期间获取 15 分钟临时独占锁，保障即时锁定并在超时后自动释放。

## 步骤 5：运营调度日历与预订 360 全景

管理可视化调度大屏，审计预订全生命周期并处理现场变更与调配。

<!-- Hold Acquisition (POST /api/v1/venue/booking-holds) -->
```bash
curl -X POST http://localhost:5000/api/v1/venue/booking-holds \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Idempotency-Key: hold_8f93a10c-2374-4b51" \
  -H "Content-Type: application/json" \
  -d '{
    "facilityId": "f781a921-2e55-46aa-bfa7-4f51e0618012",
    "resourceId": "b1836f33-1498-466d-8e68-07d4fa124991",
    "customerReferenceId": "cust_9921",
    "startTimeUtc": "2026-10-10T14:00:00Z",
    "endTimeUtc": "2026-10-10T15:00:00Z",
    "holdDurationMinutes": 10
  }'
```

---

## See Also

- [场馆与体育设施运营管理](../../technical-docs/05-module-venue)
- [动态定价算法与复式记账总账](../../technical-docs/26-tutorials)

