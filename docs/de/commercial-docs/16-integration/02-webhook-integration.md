# High-Volume Webhook-Dispatch

Ein massiv resilienter, asynchroner, ereignisgesteuerter Webhook-Dispatcher, der eine sichere, sofortige Datensynchronisierung mit immensen externen APIs ermöglicht.

Moderne Enterprise-Systeme müssen kommunizieren. Anstatt Clients zu zwingen, Ihre REST-API aggressiv abzufragen (Polling), enthält SCRIPE einen nativen, massiv effizienten ausgehenden Webhook-Dispatcher. Pushen Sie kritische Domain-Ereignisse sofort und sicher über HTTPS an jedes externe System.

## Global unterstützte Broadcast-Ereignisse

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

## Kryptographische HMAC-Signaturen

Jeder ausgehende Payload ist sicher mit einer HMAC-SHA256 Signatur signiert, die aus dem geheimen Schlüssel (Secret Key) des Mandanten generiert wird. Drittanbieter-Integrationen können definitiv verifizieren, dass der Webhook von Ihren SCRIPE-Servern stammte und der Payload global nicht abgefangen oder manipuliert wurde.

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

## Exponentieller persistenter Backoff

Wenn der Server eines Abonnenten offline geht, verwirft SCRIPE den Payload nicht. Mithilfe eines intelligenten, exponentiell verzögerten persistenten Outbox-Patterns wird die Anfrage mathematisch wiederholt (z.B. 5 Sekunden, 1 Minute, 1 Stunde, 1 Tag), bis der Empfang durch einen HTTP 2xx-Status bestätigt wird.

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## Forensisches Dispatch-Auditing

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## Dynamische Abonnementverwaltung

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

- [Die RESTful Oberfläche](../../commercial-docs/16-integration)
- [Resiliente E-Mail-Infrastruktur](../../commercial-docs/16-integration)

