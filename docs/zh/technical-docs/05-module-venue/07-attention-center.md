# 异常关注中心与工单巡检清理

自动排查停滞订单、支付金额不符、超期占位锁定与异常并发碰撞。

异常关注中心主动捕获运营偏差并推送预警，协助管理团队第一时间进行人工介入处理。

> [!WARNING]
> **前瞻性业务异常探测**
> 
> 后台巡检守护进程在冲突恶化或造成营收损失之前，前置捕获并上报异常。

## 运营业务异常分级分类

依据影响程度自动将异常归类为严重碰撞、网络超时或临时等待。

## 超时过期占位清理引擎

常驻后台巡检进程，每 60 秒自动清理 Redis 悬空占位并回收孤立临时记录。

## 异常关注中心 API 接口

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/attention-items` | 按唯一标识调阅关注中心告警事件详情 | Bearer JWT | `venue.attention.view` |
| `POST` | `/api/v1/venue/attention-items/{id}/resolve` | 将异常工单标记为已解决并录入审计批注 | Bearer JWT | `venue.attention.manage` |

---

## See Also

- [场馆与体育设施运营管理](../../technical-docs/05-module-venue)
- [预订工作台与两阶段并发锁定](../../technical-docs/05-module-venue)

