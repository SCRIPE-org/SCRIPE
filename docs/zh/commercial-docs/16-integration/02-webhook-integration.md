# 高容量 Webhook 调度

一个具有超高弹性的、异步的、事件驱动的 Webhook 调度程序，可实现与庞大外部 API 的安全、即时的数据同步。

现代企业系统必须能够相互通信。NEXORA 包含一个原生、极其高效的传出 Webhook 调度程序，而不是强迫客户端积极地轮询 (polling) 您的 REST API。通过 HTTPS 将关键领域事件安全、即时地推送到任何外部系统。

## 全局广播的受支持事件

| Event | Trigger | Payload |
| --- | --- | --- |
| user.created | New user registration | User details, tenant, role |
| user.updated | User profile change | Changed fields, before/after |
| user.deleted | User soft-deleted | User ID, tenant, timestamp |
| tenant.created | New tenant provisioned | Tenant settings, parent |
| tenant.deactivated | Tenant suspended | Tenant ID, reason, timestamp |
| [role.permissions.changed] | Permission assignment | Role, added/removed permissions |
| entity.created/updated/deleted | Any entity CRUD | Entity type, ID, changes |
| [auth.login.failed] | Failed login attempt | Email, IP, attempt count |

## HMAC 加密签名

每个发出的有效载荷都使用从租户密钥生成的 HMAC-SHA256 签名进行安全签名。第三方集成平台可以确切验证 Webhook 确实源自您的 NEXORA 服务器，并且有效载荷在全局范围内未被拦截或更改。

<!-- Webhook Delivery Security -->
```text
POST /your-webhook-endpoint HTTP/1.1
Content-Type: application/json
X-Webhook-Signature: sha256=abc123...
X-Webhook-Id: evt_abc123
X-Webhook-Timestamp: 2026-02-20T12:00:00Z

{
  "event": "user.created",
  "timestamp": "2026-02-20T12:00:00Z",
  "tenantId": "tenant_123",
  "data": { ... }
}

// Verify: HMAC-SHA256(secret, body) == X-Webhook-Signature
```

## 持久的指数退避

如果订阅者的服务器离线，NEXORA 不会丢弃有效载荷。它利用智能的、带指数退避的持久性发件箱 (outbox) 模式，在数学层面自动重试请求（例如，5 秒，1 分钟，1 小时，1 天），直到通过 HTTP 2xx 状态确认收到为止。

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## 法证级调度审计

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## 动态订阅管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/webhooks` | [List subscriptions] | Required | `Webhooks.View` |
| `POST` | `/api/webhooks` | [Create subscription] | Required | `Webhooks.Create` |
| `PUT` | `/api/webhooks/{id}` | [Update subscription] | Required | `Webhooks.Update` |
| `DELETE` | `/api/webhooks/{id}` | [Delete subscription] | Required | `Webhooks.Delete` |
| `POST` | `/api/webhooks/{id}/test` | [Send test event] | Required | `Webhooks.View` |
| `GET` | `/api/webhooks/{id}/logs` | [View delivery logs] | Required | `Webhooks.View` |

---

## See Also

- [RESTful API 表面](../../commercial-docs/16-integration)
- [弹性的电子邮件基础设施](../../commercial-docs/16-integration)

