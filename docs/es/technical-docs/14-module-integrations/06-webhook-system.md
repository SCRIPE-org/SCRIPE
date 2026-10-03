# Sistema de Webhooks

Webhooks impulsados por eventos con rotación HMAC (24h de gracia), suscripciones jerárquicas y prevención de fallos (Circuit Breaker).

## Arquitectura de Webhooks

Permite integraciones externas entregando cargas (payloads) de eventos. Cada carga está firmada con HMAC-SHA256.

**Webhook Delivery & Signature Verification Flow**

```mermaid
graph TD
    webhook_event["Domain Event Triggered"]
    resolver(["Match active WebhookSubscriptions"])
    payload_check(["NFR-02: Size Check & Truncation"])
    ssrf_filter["SSRF URL Verification"]
    hmac_compute(["Compute HMAC-SHA256 Signature"])
    prev_secret_check(["PreviousSecret Exists & Not Expired?"])
    dual_sign{{"Dual-Sign (Generate secondary signature)"}}
    client_post{{"HTTP POST (30s timeout)"}}
    receiver_verify(["Receiver Signature Verification"])
    retry_logic["WebhookRetryJob (Backoff queues)"]
    webhook_event --> resolver
    resolver --> payload_check
    payload_check --> ssrf_filter
    ssrf_filter -->|"URL resolved & allowed"| hmac_compute
    hmac_compute --> prev_secret_check
    prev_secret_check -->|"Yes (rotation active)"| dual_sign
    prev_secret_check -->|"No (regular state)"| client_post
    dual_sign --> client_post
    client_post -->|"Request dispatched"| receiver_verify
    client_post -->|"Failed attempt (non-2xx / timeout)"| retry_logic
```

## Entidad WebhookSubscription

<!-- WebhookSubscription.cs -->
```csharp
public class WebhookSubscription : AuditableEntity
{
    public Guid Id { get; set; }
    
    [Required] [MaxLength(500)]
    public string Url { get; set; } = string.Empty;       // Allowed HTTPS destination URL
    
    [Required] [MaxLength(100)]
    public string Secret { get; set; } = string.Empty;    // HMAC signature key
    
    [MaxLength(100)]
    public string? PreviousSecret { get; set; }           // Temporary old key
    public DateTime? PreviousSecretExpiresAt { get; set; } // 24-hour grace period threshold
    
    public bool IsActive { get; set; } = true;            // Toggle state (disabled by circuit breaker)
    public string EventsJson { get; set; } = "[]";        // Subscribed event types JSON array
    public WebhookScope Scope { get; set; }               // Scope filter settings
    
    public int MaxRetries { get; set; } = 4;              // Max retry attempts
    public int MaxConsecutiveFailures { get; set; } = 10; // Circuit breaker threshold
    public int ConsecutiveFailures { get; set; } = 0;     // Consecutive failure counter
    
    public Guid? TenantId { get; set; }                   // Owning tenant ID context
    public virtual Tenant? Tenant { get; set; }
}
```

## Firma HMAC

El receptor puede verificar la autenticidad validando el encabezado X-Webhook-Signature.

<!-- WebhookSignatureVerification.cs -->
```csharp
// Server-side: Sign payload with timestamp prefix
long timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
string signatureInput = $"{timestamp}.{payloadJson}";
using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(subscription.Secret));
byte[] hashBytes = hmac.ComputeHash(Encoding.UTF8.GetBytes(signatureInput));
string signature = $"sha256={Convert.ToHexString(hashBytes).ToLowerInvariant()}";

// Dispatched HTTP Headers:
// X-Webhook-Signature: sha256={hash}
// X-Webhook-Signature-Old: sha256={oldHash} (only during secret rotation)
// X-Webhook-Timestamp: {timestamp}
// X-Webhook-Event: {eventType}
// X-Webhook-Delivery: {eventDeliveryId} (same for all retries)
// X-Webhook-Attempt: {attemptNumber}

// Receiver: Reconstruct signature input & verify
string receivedSignature = request.Headers["X-Webhook-Signature"];
string receivedTimestamp = request.Headers["X-Webhook-Timestamp"];
string requestBody = await ReadBodyAsStringAsync(request);

string computedInput = $"{receivedTimestamp}.{requestBody}";
using var verifierHmac = new HMACSHA256(Encoding.UTF8.GetBytes(mySecret));
byte[] computedHash = verifierHmac.ComputeHash(Encoding.UTF8.GetBytes(computedInput));
string computedSignature = $"sha256={Convert.ToHexString(computedHash).ToLowerInvariant()}";

bool isValid = CryptographicOperations.FixedTimeEquals(
    Encoding.UTF8.GetBytes(computedSignature),
    Encoding.UTF8.GetBytes(receivedSignature)
);
```

## Rotación de Secretos (Período de Gracia de 24h)

Mantiene el secreto antiguo válido por 24 horas mientras usa el nuevo, para evitar interrupciones durante la migración de claves.

**Secret Rotation 24-Hour Grace Period Lifecycle**

```mermaid
graph LR
    rotate(["POST /rotate-secret"])
    backup(["PreviousSecret = current Secret"])
    expiry(["Set PreviousSecretExpiresAt = Now + 24h"])
    generate(["Secret = new Secret"])
    dual_sign{{"Dual-sign payloads in dispatcher"}}
    purge["WebhookRetryJob removes expired PreviousSecrets"]
    rotate --> backup
    backup --> expiry
    expiry --> generate
    generate -->|"Active transition"| dual_sign
    dual_sign -->|"After 24 hours"| purge
```

## Suscripciones de Jerarquía de Inquilinos

Si se habilita IncludeChildren, un inquilino padre recibe webhooks de su propia actividad y de todas sus sucursales.

| Webhook Scope Type | TenantId Context | Event Filtering Logic | Common Use Case |
| --- | --- | --- | --- |
| PlatformOnly | null | Receives events from the platform level only (TenantId = null) | Global analytics / tenant management engines |
| AllTenants | null / non-null | Receives all events across all tenants in the system | Super-admin audits & monitoring dashboard |
| TenantOnly | non-null | Receives events originating strictly from own tenant context | Single tenant custom automation hooks |
| TenantWithChildren | non-null | Receives events from own tenant and all descendant tenants | Parent companies monitoring branch subsidiaries |

## Interruptor de Circuito (Desactivación Automática)

Si la URL de destino falla demasiadas veces seguidas, la suscripción se desactiva automáticamente para proteger el sistema.

**Webhook Circuit Breaker & Auto-Disable Logic**

```mermaid
graph TD
    deliver["DeliverAsync execution"]
    is_success(["Delivery successful (HTTP 2xx)?"])
    reset_count(["Reset ConsecutiveFailures = 0"])
    inc_count{{"ConsecutiveFailures++"}}
    check_breaker(["ConsecutiveFailures >= Max?"])
    disable["IsActive = false (Auto-Disabled)"]
    audit_log["Log security event (WebhookCircuitBroken)"]
    deliver --> is_success
    is_success -->|"Yes"| reset_count
    is_success -->|"No"| inc_count
    inc_count --> check_breaker
    check_breaker -->|"Yes"| disable
    disable --> audit_log
```

## Política de Reintentos

Retroceso exponencial en los reintentos tras un fallo de entrega (400s y 500s).

| Retry Attempt | Delay Offset | Cumulative Retries Timeline | Mechanism Details |
| --- | --- | --- | --- |
| Initial Attempt | Immediate | 0 seconds | Dispatched synchronously in command pipeline |
| 1st Retry | 10 seconds | 10 seconds | Queued as DeliveryStatus.Retrying, processed by WebhookRetryJob |
| 2nd Retry | 60 seconds | 1 minute 10s | Scheduled with exponential delay offset |
| 3rd Retry | 5 minutes | 6 minutes 10s | Scheduled with exponential delay offset |
| 4th Retry (Final) | 30 minutes | 36 minutes 10s | Last attempt before dead-lettering |
| Exhausted | No further retry | Dead-lettered | Status = DeadLettered, increments subscription.FailedDeliveries |

## Registros de Entrega

Cada intento de entrega de Webhook se registra en detalle (estado, duración, respuesta) para propósitos de depuración.

<!-- WebhookDeliveryLog.cs -->
```csharp
public class WebhookDeliveryLog
{
    public Guid Id { get; set; }
    public Guid SubscriptionId { get; set; }
    public Guid EventDeliveryId { get; set; }     // Matches across all retry attempts for de-duplication
    public Guid? EventTenantId { get; set; }       // Tenant context of origin event
    public string EventType { get; set; } = "";
    public string PayloadJson { get; set; } = "";
    
    public string RequestUrl { get; set; } = "";
    public string? RequestHeaders { get; set; }    // JSON string of headers (excluding secrets)
    public int HttpStatusCode { get; set; }        // HTTP response status code (0 for connection issues)
    public string? ResponseBody { get; set; }      // Snapped response snippet (max 2048 chars)
    
    public int AttemptNumber { get; set; }         // Attempt index: 1, 2, 3, etc.
    public double LatencyMs { get; set; }          // Network latency timing
    public bool IsSuccess { get; set; }            // Status flag: HTTP status 2xx
    public string? ErrorMessage { get; set; }      // Network error snippet (if any)
    public DeliveryStatus Status { get; set; }     // State enum: Delivered, Retrying, DeadLettered
    public DateTime CreatedAt { get; set; }
}
```

## Tipos de Eventos de Webhook

| Subscribable Event Type | Payload Attributes | Trigger Point Description |
| --- | --- | --- |
| admin.created | Admin ID, Username, Email, TenantId context | Triggered when a new administrator is registered |
| admin.updated | Modified property changes, old and new values | Triggered when administrator profile changes are saved |
| admin.deleted | Admin ID, Soft-delete timestamp, DeletedBy user | Triggered when administrator account is soft-deleted |
| tenant.created | Tenant details, plan setting overrides | Triggered when a new tenant/workspace is registered |
| tenant.updated | Modified settings or billing preferences | Triggered when workspace configuration is updated |
| tenant.deleted | Tenant ID, cascade deletion results status | Triggered when a workspace is soft-deleted |
| role.created | Role ID, assigned permissions array list | Triggered when a new user role is created |
| role.permissions_changed | Added permissions list, revoked permissions list | Triggered when permission scopes are modified on a role |
| audit.security_event | Security event type, host IP, actor details | Triggered on unauthorized actions or guardian blocks |

## Gestión de Suscripciones

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | [List all subscriptions (tenant-scoped)] | JWT | `webhooks.view` |
| `GET` | `/api/v1/webhooks/{id}` | [Get subscription details (including stats and state)] | JWT | `webhooks.view` |
| `POST` | `/api/v1/webhooks` | [Create subscription (configurable url, events list, scope filters)] | JWT | `webhooks.create` |
| `PUT` | `/api/v1/webhooks/{id}` | [Update subscription URL, events catalog list, or status] | JWT | `webhooks.edit` |
| `DELETE` | `/api/v1/webhooks/{id}` | [Permanently remove a webhook subscription] | JWT | `webhooks.delete` |

## Operaciones y Monitoreo

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/webhooks/{id}/rotate-secret` | [Trigger secret rotation with a 24-hour grace period] | JWT | `webhooks.edit` |
| `PUT` | `/api/v1/webhooks/{id}/toggle` | [Manually enable/disable subscription (resets circuit breaker)] | JWT | `webhooks.edit` |
| `POST` | `/api/v1/webhooks/{id}/test` | [Dispatch a 'webhook.test' ping payload immediately without retries] | JWT | `webhooks.edit` |
| `GET` | `/api/v1/webhooks/{id}/delivery-logs` | [Get paginated delivery logs (filtering by status, latency)] | JWT | `webhooks.view` |
| `GET` | `/api/v1/webhooks/available-events` | [Get the complete catalog of subscribable event types] | JWT | `webhooks.view` |

---

## See Also

- [Sistema de Auditoría](../../features/audit-system)
- [Multitenencia (Multi-Tenancy)](../../technical-docs/03-module-identity)

