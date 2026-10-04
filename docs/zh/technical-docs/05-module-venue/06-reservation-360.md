# 预订 360 全景与状态机引擎

全流程预订状态、现场运营调整、入场签到打卡与不可篡改审计履历。

预订 360 全景中心聚合客户画像、支付流水、场次改期记录与出入场闸机凭证。

> [!TIP]
> **严格有限状态机（FSM）**
> 
> 严谨的状态机流转规则管控预订从草稿起步直至完成履约或退款关闭的全过程。

## 预订全状态生命周期

从最初草稿建单到归档审计的完整生命周期可追溯性。

<!-- Reservation Lifecycle Transitions -->
```text
State Transitions:
Draft ──► Held ──► Confirmed ──► CheckedIn ──► Completed
                    │                │
                    ├──► Cancelled   └──► NoShow
                    │
                    └──► Rescheduled
```

## 现场运营调整与加时加料

支持办理延长时间、临时调换场地、租用附加器材并自动重算订单差价。

## 预订 360 API 接口

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/reservations/{id}` | 调阅预订完整档案及不可篡改的变更审计线索 | Bearer JWT | `venue.reservations.view` |
| `POST` | `/api/v1/venue/reservations/{id}/check-in` | 记录参与人员在场馆前台或闸机的实际签到状态 | Bearer JWT | `venue.reservations.update` |
| `POST` | `/api/v1/venue/reservations/{id}/reschedule` | 将已有预订调期至全新的空闲时段 | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [场馆与体育设施运营管理](../../technical-docs/05-module-venue)
- [预订工作台与两阶段并发锁定](../../technical-docs/05-module-venue)

