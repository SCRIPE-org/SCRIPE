---
title: "Webhook, Email & Notification API"
description: "Webhook subscriptions, email sending/bulk, message templates, and real-time notifications with SignalR."
category: "api-reference"
order: 7
last_updated: "2026-02-20"
lang: "en"
slug: "api-reference/webhook-email-api"
health_score: 60
health_grade: "Good"
---

# Webhook, Email & Notification API

Webhook subscriptions, email sending/bulk, message templates, and real-time notifications with SignalR.

The Webhook, Email & Notification API provides event-driven integrations, transactional email delivery, template management, and real-time in-app notifications. Webhooks use HMAC signature verification for security.

## Webhooks

Webhooks allow external systems to subscribe to NEXORA events. When an event occurs (admin created, user registered, etc.), NEXORA sends an HTTP POST to the subscriber URL with a signed payload. Failed deliveries are retried up to 3 times with exponential backoff.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | List all webhook subscriptions for the current tenant. | webhooks.view | — |
| `POST` | `/api/v1/webhooks` | Create a new webhook subscription with URL, events, and HMAC secret. | webhooks.create | — |
| `PUT` | `/api/v1/webhooks/{id}` | Update a webhook's URL, events, or active status. | webhooks.update | — |
| `DELETE` | `/api/v1/webhooks/{id}` | Delete a webhook subscription. | webhooks.delete | — |
| `POST` | `/api/v1/webhooks/{id}/test` | Send a test event to the webhook URL to verify connectivity. | webhooks.update | — |

#### Create Webhook

<!-- POST /webhooks — Request -->
```json
{
  "url": "https://api.example.com/webhooks/nexora",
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

## Email System

The email system supports individual and bulk email sending with template variable interpolation. Emails are queued via background services and processed asynchronously. The system supports scheduling, cancellation, and resending of failed emails.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | List sent/queued/failed emails with pagination and status filters. | emails.view | — |
| `POST` | `/api/v1/emails/send` | Send a single email using a template with variable substitution. | emails.send | — |
| `POST` | `/api/v1/emails/send-bulk` | Send bulk emails to multiple recipients or a filtered group. | emails.send | — |
| `DELETE` | `/api/v1/emails/{id}/cancel` | Cancel a queued (not yet sent) email. | emails.send | — |
| `POST` | `/api/v1/emails/{id}/resend` | Resend a failed email. | emails.send | — |
| `GET` | `/api/v1/emails/stats` | Get email statistics (sent, failed, queued, bounce rate). | emails.view | — |
| `GET` | `/api/v1/emails/search-recipients` | Search for valid email recipients (admins/users) by name or email. | emails.send | — |

#### Send Email

<!-- POST /emails/send — Request -->
```json
{
  "to": "user@example.com",
  "subject": "Welcome to NEXORA",
  "templateId": "template-uuid",
  "variables": {
    "name": "Alice Johnson",
    "companyName": "Acme Corp",
    "activationUrl": "https://app.nexora.dev/activate?token=..."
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

## Message Templates

Message templates use the Scriban engine (Liquid-compatible) for variable interpolation. Templates support HTML and plain-text bodies, with preview and render endpoints for testing before sending.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | List all message templates with category and status filters. | templates.view | — |
| `GET` | `/api/v1/message-templates/{id}` | Get a single template with full body content and variable definitions. | templates.view | — |
| `POST` | `/api/v1/message-templates` | Create a new message template with HTML/text body and variables. | templates.create | — |
| `PUT` | `/api/v1/message-templates/{id}` | Update a template's content, subject, or variables. | templates.update | — |
| `DELETE` | `/api/v1/message-templates/{id}` | Delete a message template. | templates.delete | — |
| `POST` | `/api/v1/message-templates/{id}/preview` | Preview a template with sample data (returns rendered HTML). | templates.view | — |
| `POST` | `/api/v1/message-templates/{id}/render` | Render a template with provided variables (returns final HTML + text). | templates.view | — |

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

## Notifications

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | List in-app notifications for the current user with pagination. | Bearer Token | — |
| `GET` | `/api/v1/notifications/unread-count` | Get the count of unread notifications. | Bearer Token | — |
| `PUT` | `/api/v1/notifications/{id}/read` | Mark a single notification as read. | Bearer Token | — |
| `PUT` | `/api/v1/notifications/read-all` | Mark all notifications as read. | Bearer Token | — |
| `DELETE` | `/api/v1/notifications/{id}` | Delete a notification. | Bearer Token | — |
| `GET` | `/api/v1/notifications/search-targets` | Search for notification targets (users/admins) by name or email. | notifications.send | — |

> [!TIP]
> Real-time notifications are delivered via SignalR WebSocket at /hubs/notification. The client receives instant push notifications without polling. Connect with your JWT token for authenticated real-time updates.

---

## See Also

- [System API](../../technical-docs/05-api-reference)
- [Audit & Compliance](../../technical-docs/04-security)
- [Admin Management API](../../technical-docs/05-api-reference)

