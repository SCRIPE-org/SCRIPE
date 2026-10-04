# Webhooks

独立于网关的 Webhook 分发器，具有安全的 HMAC 签名 and 自动指数重试队列。

异步出站 Webhook 执行子系统，通过带有可配置退避策略的 HMAC-SHA256 请求头验证负载完整性。

## Webhook 发送引擎

Webhook 发送引擎异步处理领域事件。它作为一个发件箱（outbox）消费者，监听事件，将它们与租户 Webhook 订阅进行匹配，并将其排队等待交付。该过程与主 HTTP请求线程完全解耦，确保缓慢的第三方服务器不会影响平台性能。

**Webhook Dispatch Flow**

```mermaid
graph TD
    n1["Domain Event Raised"]
    n2(["WebhookDispatcher (INotificationHandler)"])
    n3(["Lookup Active Tenant Webhooks (filtered by EventType)"])
    n4["HTTP POST to Endpoint URL"]
    n5(["Success (2xx)"])
    n6["Failure (non-2xx or timeout)"]
    n7{{"Queue to WebhookDeliveryAttempts"}}
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 -->|"2xx"| n5
    n4 -->|"non-2xx"| n6
    n6 --> n7
```

## 数据负载结构与格式

SCRIPE 发送的所有 Webhook 通知都是包含标准 JSON 负载信封的 HTTP POST 请求。信封包含关于事件的元数据，而 'data' 内部的负载主体包含被修改资源的序列化状态。

<!-- Webhook Payload Envelope -->
```json
{
  "id": "evt_01HXZ8FQ2N4JMKRV9C3T6S7YBW",
  "type": "admin.created",
  "timestamp": "2026-06-28T14:30:00.000Z",
  "tenantId": "enc_a1b2c3d4e5",
  "data": {
    "id": "enc_f6g7h8i9j0",
    "email": "admin@company.com",
    "name": "Alice Johnson",
    "createdAt": "2026-06-28T14:30:00.000Z"
  }
}
```

<!-- Signature Verification (C# Receiving Server) -->
```csharp
// Verify the X-Scripe-Signature header on your webhook receiver
public static bool VerifySignature(
    string rawBody,
    string receivedSignature,
    string secretKey)
{
    using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secretKey));
    var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(rawBody));
    var computed = Convert.ToHexString(hash).ToLower();

    // Constant-time comparison — prevents timing attacks
    return CryptographicOperations.FixedTimeEquals(
        Encoding.UTF8.GetBytes(computed),
        Encoding.UTF8.GetBytes(receivedSignature));
}
```

## 自动重试和退避

当外部 Webhook 端点返回非 2xx 状态码或超时时，发送引擎会将其排队重试。它使用指数退避策略在后续尝试之间等待更长时间，防止压垮目标服务器。

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## HMAC-SHA256 签名安全

为了防止欺骗攻击，所有 Webhook 请求都包含一个 X-Scripe-Signature 请求头。该请求头包含原始 JSON 请求体的 HMAC-SHA256 签名，该签名是使用 Webhook 的密钥计算的。接收方必须计算接收到的请求体的签名，并使用常数时间比较辅助函数进行比较。

> [!NOTE]
> 安全提示：在处理数据负载之前，请务必验证 Webhook 签名，以保证真实性并防止未经授权的访问或欺骗。

## Webhook 管理 API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [安全监控](../../technical-docs/17-module-analytics)
- [应用市场](../../technical-docs/20-module-marketplace)
- [领域事件 (Domain Events)](../../technical-docs/02-architecture)

