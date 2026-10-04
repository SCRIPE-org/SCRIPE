# 预订工作台与两阶段并发锁定

分布式互斥锁、乐观并发控制与结账期间 15 分钟临时占位锁定。

预订工作台负责实时处理预约流程，通过获取原子独占锁彻底消除并发超卖风险。

> [!TIP]
> **两阶段锁协议（2PL）**
> 
> 第一阶段在 Redis 中获取 15 分钟临时排他锁；第二阶段在收到支付 Webhook 后正式持久化预订。

## 两阶段锁全生命周期

支付环节 15 分钟临时锁定，防止多方并发抢单造成数据混乱。

<!-- Hold Expiration State Transitions -->
```text
[User Selects Slot]
        │
        ▼ (POST /api/v1/venue/booking-holds)
[Hold Active (10-minute Lock Acquired)] ──(No payment after 10m)──► [Expired / Slot Released]
        │
        ▼ (User Submits Sealed Price Quote & Payment)
[Hold Committed -> Reservation Confirmed]
        │
        ▼ (Customer Arrives)
[Checked-In] ────► [Completed]
```

## 客户端状态合并 Reducer

预测性界面渲染，保证各用户窗口场次可用状态始终保持一致。

<!-- src/modules/venue/booking/src/presentation/viewmodels/bookingWorkspaceState.ts -->
```typescript
export function reduceBookingWorkspace(
  state: BookingWorkspaceState,
  action: BookingWorkspaceAction
): BookingWorkspaceState {
  switch (action.type) {
    case "SET_CRITERIA":
      return { ...state, criteria: action.payload, candidates: [] };
    case "SET_HOLD_ACQUIRED":
      return {
        ...state,
        activeHold: action.payload,
        holdExpiryUtc: action.payload.expiryUtc,
        stage: "held",
      };
    case "SET_CONFIRMED":
      return { ...state, reservation: action.payload, stage: "confirmed" };
    default:
      return state;
  }
}
```

## 预订锁定 API 接口

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/venue/booking-holds` | 获取指定场次资源的 15 分钟原子临时独占锁 | Bearer JWT | `venue.holds.create` |
| `POST` | `/api/v1/venue/reservations/{id}/confirm` | 在支付网关握手成功后确认预订生效 | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [场馆与体育设施运营管理](../../technical-docs/05-module-venue)
- [可用性引擎与区间树算法](../../technical-docs/05-module-venue)
- [场馆层级架构与高并发预订](../../technical-docs/26-tutorials)

