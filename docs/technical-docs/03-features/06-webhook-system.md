---
title: "Webhook System"
description: "Event-driven webhooks with HMAC rotation (24h grace), tenant hierarchy subscriptions, circuit breaker, and delivery logs."
category: "features"
order: 6
last_updated: "2026-02-20"
---

# Webhook System

Event-driven webhooks with HMAC rotation (24h grace), tenant hierarchy subscriptions, circuit breaker, and delivery logs.

## Webhook Architecture

The Webhook System enables external integrations by delivering event payloads to subscriber URLs. Each payload is HMAC-signed for verification, and failed deliveries are retried with exponential backoff.

**Flow Description:**

- Domain Event ➔ WebhookService
- WebhookService ➔ Match event †’ active subscriptions
- Match event †’ active subscriptions ➔ HMAC-SHA256 Sign Payload
- HMAC-SHA256 Sign Payload ➔ HTTP POST to subscriber URL
- HTTP POST to subscriber URL ➔ Log delivery attempt
- HTTP POST to subscriber URL ➔ Retry with exponential backoff
- Retry with exponential backoff ➔ Circuit breaker if MaxConsecutiveFailures reached

```mermaid
graph TD
    event["Domain Event"]
    whs["WebhookService"]
    db["Match event †’ active subscriptions"]
    sign["HMAC-SHA256 Sign Payload"]
    send["HTTP POST to subscriber URL"]
    log["Log delivery attempt"]
    retry["Retry with exponential backoff"]
    circuit["Circuit breaker if MaxConsecutiveFailures reached"]
    event --> whs
    whs --> db
    db --> sign
    sign --> send
    send --> log
    send --> retry
    retry --> circuit
```

## WebhookSubscription Entity

<!-- WebhookSubscription Entity -->
```csharp
public class WebhookSubscription : AuditableEntity<Guid>
{
    [Required] [MaxLength(500)]
    public string Url { get; set; } = null!;            // Delivery URL

    [Required] [MaxLength(100)]
    public string Secret { get; set; } = null!;          // HMAC signing key

    [MaxLength(100)]
    public string? PreviousSecret { get; set; }          // Old key during rotation
    public DateTime? PreviousSecretExpiresAt { get; set; }  // 24h grace

    public bool IsActive { get; set; } = true;           // Circuit breaker toggle

    public string EventsJson { get; set; } = "[]";       // Subscribed events

    public bool IncludeChildren { get; set; } = false;   // Tenant hierarchy events

    public int MaxRetries { get; set; } = 5;
    public int MaxConsecutiveFailures { get; set; } = 10; // Auto-disable threshold
    public int ConsecutiveFailures { get; set; } = 0;    // Current failure count

    public Guid TenantId { get; set; }
    public virtual Tenant Tenant { get; set; } = null!;
}
```

## HMAC Signing

Every webhook payload is signed with HMAC-SHA256 using the subscription's secret key. The receiver can verify the signature by computing the HMAC of the raw request body and comparing it to the X-Webhook-Signature header.

<!-- HMAC Signing & Verification -->
```csharp
// Server-side: Sign payload
using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(subscription.Secret));
var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
var signature = Convert.ToBase64String(hash);

// HTTP Headers sent:
// X-Webhook-Signature: {signature}
// X-Webhook-Signature-Old: {signatureWithOldSecret} During rotation
// X-Webhook-Event: {eventType}
// X-Webhook-Delivery-Id: {deliveryId}

// Receiver: Verify signature
var computedSignature = Convert.ToBase64String(
    new HMACSHA256(Encoding.UTF8.GetBytes(mySecret))
        .ComputeHash(Encoding.UTF8.GetBytes(requestBody))
);
bool isValid = computedSignature == request.Headers["X-Webhook-Signature"];
```

## Secret Rotation (24h Grace Period)

The RotateSecret endpoint generates a new HMAC secret while keeping the old one valid for 24 hours. This prevents missed deliveries during migration  the system signs payloads with the new secret and includes the old signature in X-Webhook-Signature-Old header.

**Flow Description:**

- POST /webhooks/{id}/rotate-secret ➔ New Secret generated
- POST /webhooks/{id}/rotate-secret ➔ Old Secret †’ PreviousSecret
- Old Secret †’ PreviousSecret ➔ PreviousSecretExpiresAt = Now + 24h
- PreviousSecretExpiresAt = Now + 24h ➔ Dual-sign payloads (24h)
- Dual-sign payloads (24h) ➔ PreviousSecret = null

```mermaid
graph LR
    rotate["POST /webhooks/{id}/rotate-secret"]
    new["New Secret generated"]
    old["Old Secret †’ PreviousSecret"]
    grace["PreviousSecretExpiresAt = Now + 24h"]
    dual["Dual-sign payloads (24h)"]
    expire["PreviousSecret = null"]
    rotate --> new
    rotate --> old
    old --> grace
    grace --> dual
    dual --> expire
```

## Tenant Hierarchy Subscriptions

When IncludeChildren is enabled on a subscription, the webhook receives events from the subscribing tenant AND all child tenants in the hierarchy. This is perfect for parent companies that need to monitor branch activity.

| IncludeChildren | Events Received | Use Case |
| --- | --- | --- |
| false (default) | Only events from own tenant | Single-site integration |
| true | Events from own tenant + all descendants | Parent company monitoring all branches |

## Circuit Breaker (Auto-Disable)

Each subscription has a MaxConsecutiveFailures threshold. When reached, the subscription is automatically disabled (IsActive = false) to avoid hammering failing endpoints. An AuditLog entry is created and the admin is notified.

**Flow Description:**

- Delivery fails ➔ ConsecutiveFailures++
- ConsecutiveFailures++ ➔ ConsecutiveFailures >= MaxConsecutiveFailures?
- ConsecutiveFailures >= MaxConsecutiveFailures? ➔ Schedule retry
- ConsecutiveFailures >= MaxConsecutiveFailures? ➔ IsActive = false (auto-disabled)
- IsActive = false (auto-disabled) ➔ AuditLog: WebhookCircuitBroken

```mermaid
graph TD
    fail["Delivery fails"]
    inc["ConsecutiveFailures++"]
    check["ConsecutiveFailures >= MaxConsecutiveFailures?"]
    no["Schedule retry"]
    yes["IsActive = false (auto-disabled)"]
    audit["AuditLog: WebhookCircuitBroken"]
    fail --> inc
    inc --> check
    check --> no
    check --> yes
    yes --> audit
```

## Retry Policy

Failed webhook deliveries are retried with exponential backoff. The system tracks the last attempt time and response status to determine when to retry.

| Attempt | Delay | Cumulative Wait |
| --- | --- | --- |
| 1st retry | 30 seconds | 30s |
| 2nd retry | 1 minute | 1m 30s |
| 3rd retry | 5 minutes | 6m 30s |
| 4th retry | 30 minutes | 36m 30s |
| 5th retry (final) | 2 hours | 2h 36m 30s |

## Delivery Logs

Every delivery attempt is recorded in the WebhookDeliveryLog table with status code, response body, duration, and attempt number. Failed deliveries include error details for debugging.

<!-- WebhookDeliveryLog Entity -->
```csharp
public class WebhookDeliveryLog : AuditableEntity<Guid>
{
    public Guid SubscriptionId { get; set; }
    public string EventType { get; set; } = null!;
    public int? StatusCode { get; set; }         // null = connection failed
    public string? ResponseBody { get; set; }    // First 1000 chars
    public string? ErrorMessage { get; set; }
    public int AttemptNumber { get; set; }
    public long DurationMs { get; set; }
    public bool IsSuccess { get; set; }
}
```

## Webhook Event Types

| Event | Payload | Trigger |
| --- | --- | --- |
| admin.created | Admin details + TenantId | New admin account created |
| admin.updated | Changed fields + old/new values | Admin profile modified |
| admin.deleted | AdminId + DeletedBy | Admin soft-deleted |
| tenant.created | Tenant + auto-created roles | New tenant with settings |
| tenant.updated | Changed settings/details | Tenant settings modified |
| tenant.deleted | TenantId + cascade info | Tenant soft-deleted |
| role.created | Role + initial permissions | New role created |
| role.permissions_changed | Added/Removed lists | Role permissions modified |
| audit.security_event | EventType + metadata | Guardian or security event |

## Subscription Management

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/v1/webhooks` | List subscriptions (tenant-scoped) | Public | `None` |
| `GET` | `/api/v1/webhooks/{id}` | Get subscription detail | Public | `None` |
| `POST` | `/api/v1/webhooks` | Create subscription (with IncludeChildren, MaxRetries, MaxConsecutiveFailures) | Public | `None` |
| `PUT` | `/api/v1/webhooks/{id}` | Update subscription URL, events, settings | Public | `None` |
| `DELETE` | `/api/v1/webhooks/{id}` | Delete subscription | Public | `None` |

## Operations & Monitoring

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `POST` | `/api/v1/webhooks/{id}/rotate-secret` | HMAC rotation with 24h grace period | Public | `None` |
| `PUT` | `/api/v1/webhooks/{id}/toggle` | Activate/deactivate subscription | Public | `None` |
| `POST` | `/api/v1/webhooks/{id}/test` | Send test ping payload | Public | `None` |
| `GET` | `/api/v1/webhooks/{id}/delivery-logs` | Paginated delivery history with status filter | Public | `None` |
| `GET` | `/api/v1/webhooks/available-events` | Catalog of all subscribable event types | Public | `None` |

