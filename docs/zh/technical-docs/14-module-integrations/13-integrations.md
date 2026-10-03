# Integrations Module

Machine-to-machine integration layer - outgoing webhooks with HMAC-SHA256 signing, API key management.

The Integrations module owns all machine-to-machine integration concerns. Webhooks notify external systems when SCRIPE events occur. API keys allow external API access without OAuth.

## Webhook System

WebhookSubscription stores endpoint URL, subscribed event types, and HMAC-SHA256 signing secret. On domain events, WebhookDispatcher posts to matching subscriptions with X-SCRIPE-Signature-256 header.

## API Key Management

API keys are tenant-scoped with comma-separated permission scopes. Key values are NEVER stored - only a bcrypt hash (KeyHash) is persisted after generation.

## Security

All webhook payloads are signed with HMAC-SHA256. Receivers MUST validate X-SCRIPE-Signature-256. A circuit breaker disables subscriptions after 10 consecutive failures.

## Permissions

integrations.connections.view/create/update/delete | integrations.apikeys.view/create/revoke | integrations.webhooks.view/create/update/delete

---

## See Also

- [事务性发件箱模式 (Outbox Pattern)](../../technical-docs/23-infrastructure)
- [Webhooks](../../technical-docs/14-module-integrations)
- [Communication Module](../../technical-docs/13-module-communication)

