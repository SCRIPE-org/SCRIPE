# Высоконагруженная диспетчеризация Webhook'ов

Массивно отказоустойчивый, асинхронный, event-driven диспетчер вебхуков, обеспечивающий безопасную мгновенную синхронизацию данных с огромными внешними API.

Современные enterprise системы обязаны общаться. Вместо того чтобы заставлять клиентов агрессивно пуллить (polling) ваш REST API, SCRIPE включает нативный, массово эффективный диспетчер исходящих вебхуков. Пушьте критические события домена мгновенно в любую внешнюю систему по безопасному протоколу HTTPS.

## Глобально транслируемые поддерживаемые события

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

## Криптографические подписи HMAC

Каждый исходящий payload надежно подписан подписью HMAC-SHA256, сгенерированной на основе secret key тенанта. Сторонние интеграции могут окончательно проверить, что вебхук произошел с ваших серверов SCRIPE и что payload не был перехвачен или глобально изменен.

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

## Персистентный Exponential Backoff

Если сервер подписчика уходит в офлайн, SCRIPE не удаляет payload. Используя интеллектуальный паттерн persistent outbox (надежной исходящей очереди) с экспоненциальной задержкой (exponential backoff), система математически повторяет запрос (например, через 5 секунд, 1 минуту, 1 час, 1 день) до тех пор, пока получение не будет подтверждено HTTP-статусом 2xx.

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## Форензик-аудит диспетчеризации

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## Динамическое управление подписками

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

- [Поверхность RESTful API](../../commercial-docs/26-integration)
- [Отказоустойчивая инфраструктура Email](../../commercial-docs/26-integration)

