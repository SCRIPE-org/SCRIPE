# Webhook Integration

## Overview

NEXORA supports outbound webhooks to notify external systems of platform events. Webhooks enable real-time event-driven integrations without polling.

## How It Works

1. **Subscribe** — Register a webhook URL for specific events
2. **Event occurs** — Platform event triggers webhook delivery
3. **Delivery** — HTTP POST to your endpoint with event payload
4. **Verification** — HMAC signature for payload authenticity

## Available Events

| Event | Trigger |
|-------|---------|
| `tenant.created` | New tenant created |
| `tenant.updated` | Tenant settings changed |
| `tenant.deleted` | Tenant soft-deleted |
| `admin.created` | New admin created |
| `admin.blocked` | Admin blocked |
| `admin.unblocked` | Admin unblocked |
| `user.created` | New user registered |
| `role.updated` | Role permissions changed |

## Payload Format

```json
{
  "id": "evt_abc123",
  "event": "admin.created",
  "timestamp": "2024-01-15T10:30:00Z",
  "tenantId": "tenant-uuid",
  "data": {
    "adminId": "admin-uuid",
    "email": "admin@company.com",
    "fullName": "John Doe"
  }
}
```

## Security

Every webhook delivery includes an HMAC-SHA256 signature in the header:
```
X-Webhook-Signature: sha256=<computed_signature>
```

Verify the signature by computing HMAC-SHA256 of the request body using your webhook secret.

## Retry Policy

Failed deliveries are automatically retried with exponential backoff:
- **5 retry attempts** over approximately 2 hours
- **Backoff**: 30s → 2min → 10min → 30min → 1hr
- After all retries exhausted, the delivery is logged as failed

## Management API

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/webhooks` | List subscriptions |
| POST | `/api/webhooks` | Create subscription |
| PUT | `/api/webhooks/{id}` | Update subscription |
| DELETE | `/api/webhooks/{id}` | Delete subscription |
| POST | `/api/webhooks/{id}/test` | Test delivery |
| GET | `/api/webhooks/{id}/deliveries` | Delivery history |
