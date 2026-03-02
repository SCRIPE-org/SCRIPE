# Communication Module

The Communication module handles all outbound messaging — email, real-time notifications, and webhook integrations.

## Architecture

```
Communication/
├── Communication.Domain/
│   ├── Entities/         # EmailTemplate, Webhook, Notification
│   └── Interfaces/       # IEmailSender, IWebhookDispatcher
├── Communication.Application/
│   ├── Commands/         # Send email, dispatch webhook
│   └── Queries/          # Get templates, notification history
└── Communication.Infrastructure/
    ├── Services/         # SmtpEmailSender, WebhookDispatcher
    └── Persistence/      # Repositories, seeders
```

## Components

### Email System
- **Templated emails** via `IEmailSender.SendTemplatedEmailAsync`
- **Handlebars-based templates** with variable interpolation (`{{name}}`, `{{code}}`)
- **Multi-provider support** — SMTP, SendGrid, Mailgun (configurable)
- **Localized templates** — EN/AR subject lines and body content
- **Used by:** Trial notification timeline (6-stage), password reset, welcome emails

### Notification System
- **Real-time notifications** via SignalR hub
- **In-app notification center** with read/unread tracking
- **Push notification** support (future-ready)
- **Notification types:** System, Subscription, Security, Alert

### Webhook System
- **Configurable webhook subscriptions** per tenant
- **Event-based triggers** — subscribe to domain events like `TenantCreated`, `AdminCreated`
- **Retry policy** — exponential backoff with configurable max retries
- **Signature verification** — HMAC-SHA256 payload signing
- **Delivery logs** — track success/failure for each webhook call

### Message Templates
- **Centralized template management** for emails and notifications
- **Variable substitution** — type-safe template variables
- **Preview** — render template with sample data before sending

## Key Features

| Feature Flag | Description |
|-------------|-------------|
| `Communication.Enabled` | Module access gate |
| `Communication.Email.Enabled` | Email sending capability |
| `Communication.Notifications.Enabled` | Notification system |
| `Communication.Webhooks.Enabled` | Webhook subscriptions |
| `Communication.Templates.Enabled` | Template management |
| `Communication.MaxWebhooksPerTenant` | Webhook subscription limit |
| `Communication.MaxTemplatesPerTenant` | Template count limit |

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/v1/emails/send` | Send templated email |
| GET/POST/PUT/DELETE | `/api/v1/webhooks` | Webhook CRUD |
| GET | `/api/v1/notifications` | List notifications |
| PUT | `/api/v1/notifications/{id}/read` | Mark as read |
| GET/POST/PUT/DELETE | `/api/v1/message-templates` | Template CRUD |

## Related Docs
- [Notification System](../../05-features/notification-system.md)
- [Webhook System](../../05-features/webhook-system.md)
- [Email System](../../05-features/email-system.md)
