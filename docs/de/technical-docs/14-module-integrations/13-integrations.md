# Integrationsmodul

Maschine-zu-Maschine-Integrationsschicht — ausgehende Webhooks mit HMAC-SHA256-Signierung, API-Schlüsselverwaltung.

Das Integrationsmodul besitzt alle Maschine-zu-Maschine-Integrationsbelange. Ausgehende Webhooks benachrichtigen externe Systeme bei SCRIPE-Ereignissen.

## Webhook-System

WebhookSubscription speichert die Endpunkt-URL, abonnierte Ereignistypen und das HMAC-SHA256-Signierschlüssel.

## API-Schlüsselverwaltung

API-Schlüssel sind mandantenspezifisch mit kommagetrennte Berechtigungsscopes. Schlüsselwerte werden NIEMALS gespeichert — nur ein bcrypt-Hash (KeyHash).

## Sicherheit

Alle Webhook-Payloads sind mit HMAC-SHA256 signiert. Ein Trennschalter deaktiviert Abonnements nach 10 aufeinanderfolgenden Fehlern.

## Berechtigungen

integrations.connections.view/create/update/delete | integrations.apikeys.view/create/revoke | integrations.webhooks.view/create/update/delete

---

## See Also

- [Outbox-Muster](../../technical-docs/23-infrastructure)
- [Webhooks](../../technical-docs/14-module-integrations)
- [Kommunikationsmodul](../../technical-docs/13-module-communication)

