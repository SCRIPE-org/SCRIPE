# Webhooks

Gateway-independent webhook dispatcher featuring secure HMAC signatures and automatic exponential retry queues.

Asynchronous outbound webhook execution subsystem verifying payload integrity via HMAC-SHA256 headers with configurable backoff policies.

## Webhook Engine Architecture

WebhookDispatcher is an INotificationHandler that subscribes to all domain events that implement IWebhookTriggered. When an event fires, the dispatcher looks up all active tenant webhooks filtered by event type and dispatches HTTP POST payloads asynchronously via background Task. Failed deliveries are queued to WebhookDeliveryAttempts for the retry scheduler.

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

## Webhook Payload Format

All webhook payloads follow a standard envelope. The X-Scripe-Signature header contains an HMAC-SHA256 signature of the raw JSON body using the webhook's secret key. Always verify this signature on your receiving server before processing the payload.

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

## Retry & Backoff Schedule

Failed webhook deliveries are automatically retried by WebhookRetryJob (a daily IAutoRegisteredJob). The retry schedule uses exponential backoff: 5 min, 30 min, 2 h, 8 h, 24 h. After 5 failed attempts, the webhook delivery is marked Abandoned and the webhook endpoint is flagged for review. If a webhook endpoint fails consistently across 10 events, the webhook is automatically disabled to prevent wasted calls.

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## Security: Signature Verification

Generate a unique secret key per webhook endpoint. On your server, compute HMAC-SHA256 of the raw request body using the secret key and compare it to the X-Scripe-Signature header. NEVER verify signatures using reconstructed JSON — always use the raw bytes of the request body.

> [!NOTE]
> Never skip signature verification in production. Without it, any party that discovers your webhook URL can send fake payloads. Always compare signatures using a constant-time comparison function (e.g., CryptographicOperations.FixedTimeEquals) to prevent timing attacks.

## Registering a Webhook Endpoint

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [Security Monitoring](../../technical-docs/09-modules)
- [Marketplace](../../technical-docs/09-modules)
- [Domain Events](../../technical-docs/02-architecture)

