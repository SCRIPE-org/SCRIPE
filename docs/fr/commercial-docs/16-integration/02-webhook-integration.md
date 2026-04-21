# Expédition de Webhooks à Haut Volume

Un répartiteur de Webhooks massivement résilient, asynchrone et piloté par les événements, permettant une synchronisation des données sécurisée et instantanée avec d'immenses API externes.

Les systèmes d'entreprise modernes doivent communiquer. Au lieu de forcer les clients à interroger (poller) agressivement votre API REST, NEXORA inclut un répartiteur de Webhooks sortants natif et massivement efficace. Poussez instantanément les événements de domaine critiques vers tout système externe, et ce, de manière sécurisée via HTTPS.

## Événements Diffusés Pris en Charge Globalement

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

## Signatures Cryptographiques HMAC

Chaque charge utile sortante est signée de manière sécurisée à l'aide d'une signature HMAC-SHA256 générée à partir de la clé secrète du locataire. Les intégrations tierces peuvent vérifier de manière définitive que le webhook provient de vos serveurs NEXORA et que la charge utile n'a pas été interceptée ou mutée globalement.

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

## Retrait Exponentiel Persistant

Si le serveur d'un abonné se déconnecte, NEXORA ne supprime pas la charge utile (payload). À l'aide d'un modèle de boîte d'envoi (outbox) persistant intelligent et basé sur un retrait exponentiel (exponential backoff), il réessaie mathématiquement la requête (par exemple, 5 secondes, 1 minute, 1 heure, 1 jour) jusqu'à ce que la réception soit confirmée via un statut HTTP 2xx.

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## Audit d'Expédition Forensique

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## Gestion Dynamique des Abonnements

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

- [La Surface RESTful](../../commercial-docs/16-integration)
- [Infrastructure d'E-mail Résiliente](../../commercial-docs/16-integration)

