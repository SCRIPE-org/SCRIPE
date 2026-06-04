# Système de Webhooks

Webhooks basés sur des événements avec rotation HMAC, abonnements de hiérarchie de locataires et disjoncteur (circuit breaker).

## Architecture des Webhooks

Permet aux intégrations externes de recevoir des charges utiles (payloads) d'événements signées via HMAC-SHA256.

**Webhook Delivery Flow**

```mermaid
graph TD
    event["Domain Event"]
    whs(["WebhookService"])
    db(["Match event †’ active subscriptions"])
    sign(["HMAC-SHA256 Sign Payload"])
    send{{"HTTP POST to subscriber URL"}}
    log(["Log delivery attempt"])
    retry["Retry with exponential backoff"]
    circuit["Circuit breaker if MaxConsecutiveFailures reached"]
    event --> whs
    whs --> db
    db --> sign
    sign --> send
    send -->|"Success"| log
    send -->|"Failure"| retry
    retry -->|"Max retries exceeded"| circuit
```

## Entité WebhookSubscription

<!-- WebhookSubscription Entity -->
<!-- highlight lines: 10, 11, 16, 17, 20, 21 -->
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
    public bool PlatformEventsOnly { get; set; } = false; // System-scoped events only

    public int MaxRetries { get; set; } = 5;
    public int MaxConsecutiveFailures { get; set; } = 10; // Auto-disable threshold
    public int ConsecutiveFailures { get; set; } = 0;    // Current failure count

    public Guid TenantId { get; set; }
    public virtual Tenant Tenant { get; set; } = null!;
}
```

## Signature HMAC

La signature sécurisée permet au récepteur de certifier l'origine de la charge utile.

<!-- HMAC Signing & Verification -->
<!-- highlight lines: 8, 9, 10 -->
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

## Rotation des Secrets (Délai de Grce de 24h)

Permet de générer une nouvelle clé HMAC tout en acceptant l'ancienne pendant 24 heures sans interruption de service.

**Secret Rotation with 24h Grace Period**

```mermaid
graph LR
    rotate(["POST /webhooks/{id}/rotate-secret"])
    new(["New Secret generated"])
    old{{"Old Secret †’ PreviousSecret"}}
    grace(["PreviousSecretExpiresAt = Now + 24h"])
    dual["Dual-sign payloads (24h)"]
    expire["PreviousSecret = null"]
    rotate --> new
    rotate --> old
    old --> grace
    grace --> dual
    dual -->|"After 24h"| expire
```

## Abonnements des Locataires Enfants

Si activé, un locataire parent recevra les événements de webhooks de lui-même ET de toutes ses succursales.

| IncludeChildren | PlatformEventsOnly | Events Received | Use Case |
| --- | --- | --- | --- |
| false (default) | false | Only events from own tenant | Single-site integration |
| true | false | Events from own tenant + all descendants | Parent company monitoring all branches |
| false/true | true | Only system-wide platform events (TenantId=null) | System administrators listening to global configuration changes |

## Disjoncteur (Auto-Désactivation)

Après des échecs consécutifs, l'abonnement est désactivé automatiquement pour éviter de bombarder un endpoint défaillant.

**Circuit Breaker Flow**

```mermaid
graph TD
    fail{{"Delivery fails"}}
    inc["ConsecutiveFailures++"]
    check(["ConsecutiveFailures >= MaxConsecutiveFailures?"])
    no(["Schedule retry"])
    yes["IsActive = false (auto-disabled)"]
    audit{{"AuditLog: WebhookCircuitBroken"}}
    fail --> inc
    inc --> check
    check -->|"No"| no
    check -->|"Yes"| yes
    yes --> audit
```

## Politique de Nouvelle Tentative (Retry)

Les échecs de livraison sont relancés avec un délai d'attente exponentiel (exponential backoff).

| Attempt | Delay | Cumulative Wait |
| --- | --- | --- |
| 1st retry | 30 seconds | 30s |
| 2nd retry | 1 minute | 1m 30s |
| 3rd retry | 5 minutes | 6m 30s |
| 4th retry | 30 minutes | 36m 30s |
| 5th retry (final) | 2 hours | 2h 36m 30s |

## Journaux de Livraison

Garde une trace du code d'état, du corps de réponse et du temps de chaque tentative.

<!-- WebhookDeliveryLog Entity -->
<!-- highlight lines: 5, 6, 9 -->
```csharp
public class WebhookDeliveryLog : AuditableEntity<Guid>
{
    public Guid SubscriptionId { get; set; }
    public string EventType { get; set; } = null!;
    public Guid? EventTenantId { get; set; }     // The tenant context of the event
    public int? StatusCode { get; set; }         // null = connection failed
    public string? ResponseBody { get; set; }    // First 1000 chars
    public string? ErrorMessage { get; set; }
    public int AttemptNumber { get; set; }
    public long DurationMs { get; set; }
    public bool IsSuccess { get; set; }
}
```

## Types d'Événements de Webhooks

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

## Gestion des Abonnements

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | [List subscriptions (tenant-scoped)] | webhooks.view | -- |
| `GET` | `/api/v1/webhooks/{id}` | [Get subscription detail] | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | [Create subscription (with IncludeChildren, PlatformEventsOnly, MaxRetries)] | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | [Update subscription URL, events, settings] | webhooks.edit | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | [Delete subscription] | webhooks.delete | -- |

## Opérations et Surveillance

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/webhooks/{id}/rotate-secret` | [HMAC rotation with 24h grace period] | webhooks.edit | -- |
| `PUT` | `/api/v1/webhooks/{id}/toggle` | [Activate/deactivate subscription] | webhooks.edit | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | [Send test ping payload] | webhooks.edit | -- |
| `GET` | `/api/v1/webhooks/{id}/delivery-logs` | [Paginated delivery history with status filter] | webhooks.view | -- |
| `GET` | `/api/v1/webhooks/available-events` | [Catalog of all subscribable event types] | webhooks.view | -- |

---

## See Also

- [Système d'Audit](../../technical-docs/03-features)
- [Multi-locataire (Multi-Tenancy)](../../technical-docs/03-features)

