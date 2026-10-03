# Webhooks

Gateway-independent webhook dispatcher featuring secure HMAC signatures and automatic exponential retry queues.

Asynchronous outbound webhook execution subsystem verifying payload integrity via HMAC-SHA256 headers with configurable backoff policies.

## Webhook Dispatch Engine

The webhook dispatch engine processes domain events asynchronously. It acts as an outbox consumer that listens for events, matches them against tenant webhook subscriptions, and queues them for delivery. The process is fully decoupled from the main HTTP request thread, ensuring that slow third-party servers do not affect platform performance.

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

## Payload Structure & Format

All webhook notifications sent by SCRIPE are HTTP POST requests containing a standard JSON payload envelope. The envelope contains metadata about the event, and the payload body inside 'data' contains the serialized state of the modified resource.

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

## Automatic Retry & Backoff

When an external webhook endpoint returns a non-2xx status code or times out, the dispatch engine queues it for retry. It uses an exponential backoff strategy to wait longer between subsequent attempts, preventing overwhelming the target server.

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## HMAC-SHA256 Signature Security

To prevent spoofing attacks, all webhook requests include an X-Scripe-Signature header. This header contains the HMAC-SHA256 signature of the raw JSON request body, computed using the webhook's secret key. Receivers must compute the signature of the received body and compare it using a constant-time comparison helper.

> [!NOTE]
> Security Notice: Always verify webhook signatures before processing payloads to guarantee authenticity and prevent unauthorized access or spoofing.

## Webhook Management APIs

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [Security Monitoring](../../technical-docs/17-module-analytics)
- [Marketplace](../../technical-docs/20-module-marketplace)
- [Domain Events](../../technical-docs/02-architecture)

