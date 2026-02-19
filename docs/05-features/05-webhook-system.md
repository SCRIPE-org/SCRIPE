# Webhook System

> **Source**: `WebhookService.cs` (19KB — **largest service**), `WebhooksController.cs` (7KB)
> **Depth**: Event subscription, retry policies, HMAC signing.

---

## Architecture

```mermaid
graph TB
    EVENT[Domain Event] --> WHS[WebhookService<br/>19KB]
    WHS --> DB[(WebhookSubscriptions)]
    WHS --> MATCH[Match event to subscriptions]
    WHS --> SIGN[HMAC-SHA256 Sign Payload]
    WHS --> SEND[HTTP POST to subscriber URL]
    
    SEND -->|Success| LOG[Log delivery]
    SEND -->|Failure| RETRY[Retry with exponential backoff]
    RETRY -->|Max retries exceeded| DEAD[Dead letter log]
```

## WebhookSubscription Entity

```csharp
public class WebhookSubscription : AuditableEntity<Guid>
{
    public string Url { get; set; }           // Subscriber endpoint
    public string Secret { get; set; }         // HMAC signing secret
    public List<string> Events { get; set; }   // ["tenant.created", "admin.blocked"]
    public bool IsActive { get; set; }
    public Guid TenantId { get; set; }
}
```

## HMAC Signing

Every webhook delivery includes an HMAC signature for verification:

```csharp
var signature = ComputeHmacSha256(payload, subscription.Secret);
// Header: X-Webhook-Signature: sha256=abc123...
```

Subscriber verifies:
```csharp
var expectedSignature = ComputeHmacSha256(requestBody, mySecret);
if (expectedSignature != request.Headers["X-Webhook-Signature"])
    return Unauthorized();
```

## Retry Policy

| Attempt | Delay | Total Wait |
|---------|-------|------------|
| 1st retry | 30 seconds | 30s |
| 2nd retry | 2 minutes | 2.5 min |
| 3rd retry | 10 minutes | 12.5 min |
| 4th retry | 30 minutes | 42.5 min |
| 5th retry | 1 hour | 1h 42.5min |
| Max retries exceeded | Dead letter | — |

## Webhook Events

| Event | Trigger |
|-------|---------|
| `tenant.created` | New tenant created |
| `tenant.updated` | Tenant settings changed |
| `tenant.deleted` | Tenant soft-deleted |
| `admin.created` | New admin added |
| `admin.blocked` | Admin blocked |
| `admin.unblocked` | Admin unblocked |
| `user.created` | New user registered |
| `role.updated` | Role permissions changed |

## Controller

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/webhooks` | GET | List subscriptions |
| `/api/webhooks` | POST | Create subscription |
| `/api/webhooks/{id}` | PUT | Update subscription |
| `/api/webhooks/{id}` | DELETE | Delete subscription |
| `/api/webhooks/{id}/test` | POST | Test webhook delivery |
| `/api/webhooks/{id}/deliveries` | GET | View delivery history |
