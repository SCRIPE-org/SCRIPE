# Communication Module

Horizontal message delivery service - email, SMS, in-app notifications, templates, delivery audit for all modules.

The Communication module owns ALL message delivery in SCRIPE. Every module dispatches messages through IMessageDispatcher - never directly via SMTP or Twilio.

## Architecture

Identity and other modules call IMessageDispatcher in Core.Application. The Communication module implements this via SendEmailCommandHandler / SendSmsCommandHandler.

## Message Templates

Templates are versioned, multi-channel records (Email/SMS/InApp/Push). Each template has a draft to published lifecycle rendered with Scriban.

## Background Jobs

MessageRetryJob retries every 5 minutes. CommunicationSoftDeleteCleanupJob runs nightly at 3 AM to purge soft-deleted records older than 30 days.

## Permissions

communication.templates.view/create/update/delete | communication.send.email/sms/notification/bulk | communication.logs.view | communication.preferences.manage

---

## See Also

- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)
- [Patrón Outbox](../../technical-docs/23-infrastructure)
- [modules/identity](../../modules/identity)

