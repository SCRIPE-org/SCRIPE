# Webhook Integration

> Event-driven webhook subscriptions with HMAC verification, retry policies, and delivery logging.

---

## Architecture

```mermaid
graph TB
    EVENT[Domain Event<br/>Admin Created, Role Changed] --> DISPATCHER[Webhook Dispatcher]
    DISPATCHER --> MATCH[Match Subscriptions<br/>Filter by event type + tenant]
    MATCH --> DELIVER1[Deliver to URL 1<br/>HMAC-signed payload]
    MATCH --> DELIVER2[Deliver to URL 2<br/>HMAC-signed payload]
    
    DELIVER1 -->|Success| LOG1[Log: Delivered ✅]
    DELIVER1 -->|Failure| RETRY[Retry Policy<br/>5 attempts, exponential backoff]
    RETRY -->|All failed| LOG2[Log: Failed ❌]
```

## Webhook Events

| Event | Trigger | Payload Contains |
|-------|---------|-----------------|
| `admin.created` | New admin registered | Admin ID, name, email, tenant |
| `admin.updated` | Admin profile changed | Admin ID, changed fields |
| `admin.deleted` | Admin soft-deleted | Admin ID, deleted by |
| `admin.blocked` | Admin deactivated | Admin ID, blocked by |
| `role.created` | New role created | Role ID, name, tenant |
| `role.updated` | Role permissions changed | Role ID, new permissions |
| `tenant.created` | New tenant created | Tenant ID, name, parent |
| `tenant.deleted` | Tenant soft-deleted | Tenant ID, deleted by |
| `auth.login` | Successful login | Admin ID, IP, user agent |
| `auth.failed` | Failed login attempt | Email, IP, failure reason |

## Subscription Management

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/webhooks` | List subscriptions |
| GET | `/webhooks/{id}` | Subscription detail + delivery history |
| POST | `/webhooks` | Create subscription |
| PUT | `/webhooks/{id}` | Update subscription |
| DELETE | `/webhooks/{id}` | Delete subscription |
| POST | `/webhooks/{id}/test` | Send test ping |

### Create Subscription

```json
POST /api/v1/webhooks
{
  "url": "https://your-app.com/webhooks/nexora",
  "events": ["admin.created", "admin.deleted", "role.updated"],
  "secret": "your-hmac-secret-key",
  "isActive": true,
  "description": "HR system integration"
}
```

## HMAC Signature Verification

Every webhook delivery includes an `X-Webhook-Signature` header:

```
X-Webhook-Signature: sha256=5d5b09f6dcb2d53a5fffc60c4ac0d55feedcec513b40...
```

### Verification (Receiver Side)

```python
import hmac, hashlib

def verify_webhook(payload_body, signature_header, secret):
    expected = hmac.new(secret.encode(), payload_body, hashlib.sha256).hexdigest()
    received = signature_header.replace("sha256=", "")
    return hmac.compare_digest(expected, received)
```

## Retry Policy

| Attempt | Delay | Total Wait |
|---------|-------|-----------|
| 1st retry | 10 seconds | 10s |
| 2nd retry | 30 seconds | 40s |
| 3rd retry | 1 minute | 1m 40s |
| 4th retry | 5 minutes | 6m 40s |
| 5th retry | 15 minutes | 21m 40s |
| **Final failure** | — | Marked as permanently failed |

## Delivery Log

Every delivery attempt is logged:

```json
{
  "webhookId": "sub-123",
  "event": "admin.created",
  "url": "https://your-app.com/webhooks/nexora",
  "statusCode": 200,
  "duration": "00:00:00.250",
  "attempt": 1,
  "deliveredAt": "2024-01-15T10:30:00Z",
  "responseBody": "OK"
}
```

Delivery history is accessible via `GET /webhooks/{id}` — includes all attempts with status codes and response times.

## Webhook Payload Format

```json
{
  "id": "evt-550e8400-...",
  "event": "admin.created",
  "timestamp": "2024-01-15T10:30:00Z",
  "tenantId": "660e8400-...",
  "data": {
    "adminId": "770e8400-...",
    "name": "John Doe",
    "email": "john@acme.com",
    "createdBy": "880e8400-..."
  }
}
```
