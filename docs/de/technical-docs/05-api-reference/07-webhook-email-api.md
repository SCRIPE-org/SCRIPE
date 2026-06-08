# Webhook-, E-Mail- & Benachrichtigungs-API

Webhook-Abonnements, E-Mail-Versand, Message-Templates und SignalR-Benachrichtigungen.

Schnittstellen für die Kommunikation nach außen und In-App-Benachrichtigungen.

## Webhooks

Webhooks senden HTTP POST-Anfragen mit signierten Payloads, wenn Systemereignisse eintreten.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | Listet alle Webhooks des aktuellen Mandanten auf. | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | Erstellt einen neuen Webhook. | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | Aktualisiert Webhook-Daten. | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | Löscht einen Webhook. | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | Sendet ein Test-Ereignis zur Überprüfung der Verbindung. | webhooks.update | -- |

#### Create Webhook

<!-- POST /webhooks — Request -->
```json
{
  "url": "https://api.example.com/webhooks/scripe",
  "secret": "whsec_a1b2c3d4e5f6...",
  "events": [
    "admin.created",
    "admin.updated",
    "admin.deleted",
    "user.registered",
    "tenant.settings_changed"
  ],
  "isActive": true,
  "description": "Sync admin changes to external system"
}
```

#### Webhook Payload

<!-- Webhook Delivery Payload -->
```json
// POST to subscriber URL
{
  "id": "event-uuid",
  "type": "admin.created",
  "timestamp": "2026-02-20T15:30:00Z",
  "tenantId": "tenant-uuid",
  "data": {
    "adminId": "admin-uuid",
    "email": "new-admin@acme.com",
    "firstName": "John",
    "role": "Manager"
  },
  "signature": "sha256=abc123..."
}

// Headers:
// X-Webhook-Signature: sha256=HMAC(secret, body)
// X-Webhook-Id: event-uuid
// X-Webhook-Retry: 0
```

| Event Type | Trigger | Data Fields |
| --- | --- | --- |
| admin.created | New admin registered | adminId, email, role, tenantId |
| admin.updated | Admin profile changed | adminId, changedFields |
| admin.deleted | Admin soft-deleted | adminId, deletedBy |
| admin.blocked | Admin account blocked | adminId, blockedBy, reason |
| user.registered | New user registration | userId, email, tenantId |
| user.verified | Email/phone verified | userId, verificationType |
| tenant.created | New tenant created | tenantId, name, parentId |
| tenant.settings_changed | Tenant settings updated | tenantId, changedSettings |
| role.permissions_changed | Role permissions modified | roleId, addedPerms, removedPerms |
| security.login_failed | Failed login attempt | email, ip, attempts |
| security.account_locked | Account locked out | userId, lockoutEnd |

## E-Mail-System

Verarbeitet Einzel- und Massen-E-Mails asynchron über Hangfire.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | Listet E-Mails (gesendet, in Warteschlange, fehlgeschlagen). | emails.view | -- |
| `POST` | `/api/v1/emails/send` | Sendet eine E-Mail auf Basis eines Templates. | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | Sendet E-Mails an eine Gruppe von Empfängern. | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | Bricht eine E-Mail in der Warteschlange ab. | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | Sendet eine fehlgeschlagene E-Mail erneut. | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | Holt E-Mail-Statistiken. | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | Sucht nach E-Mail-Empfängern im System. | emails.send | -- |

#### Send Email

<!-- POST /emails/send — Request -->
```json
{
  "to": "user@example.com",
  "subject": "Welcome to SCRIPE",
  "templateId": "template-uuid",
  "variables": {
    "name": "Alice Johnson",
    "companyName": "Acme Corp",
    "activationUrl": "https://admin.scripe.dev/activate?token=..."
  },
  "priority": "high",
  "scheduledAt": null
}
```

#### Send Bulk

<!-- POST /emails/send-bulk — Request -->
```json
{
  "templateId": "template-uuid",
  "recipients": [
    {
      "email": "user1@example.com",
      "variables": { "name": "User 1" }
    },
    {
      "email": "user2@example.com",
      "variables": { "name": "User 2" }
    }
  ],
  "filter": {
    "roleId": "role-uuid",
    "isActive": true
  }
}
```

## Nachrichtenvorlagen (Templates)

Scriban-Engine für Variableninterpolation in E-Mails und Benachrichtigungen.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | Listet Nachrichtenvorlagen auf. | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | Holt eine einzelne Vorlage. | templates.view | -- |
| `POST` | `/api/v1/message-templates` | Erstellt eine neue Vorlage. | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | Aktualisiert eine Vorlage. | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | Löscht eine Vorlage. | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | Rendert eine Vorschau mit Beispieldaten. | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | Rendert die finale HTML/Text-Version. | templates.view | -- |

<!-- Message Template Example -->
```json
{
  "id": "template-uuid",
  "name": "welcome-admin",
  "subject": "Welcome to {{companyName}}!",
  "bodyHtml": "<h1>Hello {{name}}</h1><p>Welcome to {{companyName}}...</p>",
  "bodyText": "Hello {{name}}, Welcome to {{companyName}}...",
  "engine": "scriban",
  "variables": ["name", "companyName", "activationUrl"],
  "category": "onboarding",
  "isActive": true
}
// Template engine: Scriban (Liquid-compatible)
// Variables use {{variableName}} syntax
```

## Benachrichtigungen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | Listet In-App-Benachrichtigungen für den aktuellen Nutzer. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | Holt die Anzahl ungelesener Benachrichtigungen. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | Markiert eine Benachrichtigung als gelesen. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | Markiert alle als gelesen. | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | Löscht eine Benachrichtigung. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | Sucht nach Zielen für manuelle Benachrichtigungen. | notifications.send | -- |

> [!TIP]
> Benachrichtigungen werden in Echtzeit via WebSockets gepusht.

---

## See Also

- [System-API](../../technical-docs/05-api-reference)
- [Audit & Compliance](../../technical-docs/04-security)
- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)

