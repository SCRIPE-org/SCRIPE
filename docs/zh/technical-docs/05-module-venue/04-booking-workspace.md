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

## 安全重试与预订回执

重试同一预订意图时请始终使用相同的幂等键。系统只有在重新校验调用方当前租户及场馆操作权限后，才会返回已保存的成功结果；不会再次确认预订，也不会重复扣减配额。若同一键用于不同预订、报价、资源、时间段或取消/未到场原因，系统将返回冲突。在 Booking 360 中，未更改请求的重试会保留原键；编辑取消或未到场原因会创建新意图并使用新键。更新后的报价也会创建新的确认意图。缺少请求指纹的旧回执仍可读取，但其请求比较保证范围较窄。Venue 变更请求会在请求正文和 `Idempotency-Key` 标头中发送同一密钥；Axios 在网络/超时错误或 HTTP 500、502、503、504 响应时最多重试三次，并在每次请求中刷新防重放 nonce。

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
- [场馆预约旅程](../../technical-docs/27-tutorials/tut-user-journeys)

