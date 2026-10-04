# Despacho de Webhooks de Alto Volumen

Un despachador de Webhooks asíncrono, basado en eventos y enormemente resistente, que permite la sincronización segura e instantánea de datos con inmensas APIs externas.

Los sistemas empresariales modernos deben comunicarse. En lugar de obligar a los clientes a consultar (hacer polling) agresivamente su API REST, SCRIPE incluye un despachador de Webhooks saliente, nativo y enormemente eficiente. Empuje eventos críticos del dominio al instante y de forma segura a cualquier sistema externo a través de HTTPS.

## Eventos Compatibles Emitidos Globalmente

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

## Firmas Criptográficas HMAC

Cada carga útil (payload) saliente está firmada de forma segura mediante una firma HMAC-SHA256 generada a partir de la clave secreta del inquilino. Las integraciones de terceros pueden verificar de forma concluyente que el webhook se originó en sus servidores SCRIPE y que la carga útil no fue interceptada ni mutada globalmente.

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

## Retroceso Exponencial Persistente

Si el servidor de un suscriptor se desconecta, SCRIPE no descarta la carga útil (payload). Utilizando un patrón inteligente de bandeja de salida (outbox) persistente con retroceso exponencial, reintenta matemáticamente la solicitud (por ejemplo, 5 segundos, 1 minuto, 1 hora, 1 día) hasta que se confirme la recepción a través de un estado HTTP 2xx.

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## Auditoría de Despacho Forense

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## Gestión Dinámica de Suscripciones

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

- [La Superficie RESTful](../../commercial-docs/26-integration)
- [Infraestructura de Correo Resiliente](../../commercial-docs/26-integration)

