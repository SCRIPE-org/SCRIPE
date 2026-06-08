# API de Comunicación Externa: Webhooks y Mensajería

Puentes asíncronos para sistemas, integraciones a CRMs y motores transaccionales directos para usuarios.

No se interviene con la carga de la API, estas operaciones se meten a túneles asíncronos respaldados por colas de eventos (Hangfire).

## Suscripciones (Webhooks)

Tiras un evento, SCRIPE tira un POST JSON con la información en bruto con firma HMAC al servidor de tu cliente para actualizar sus inventarios automáticos fuera de SCRIPE.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | Paginador estándar. | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | Crear suscripción de Webhook que emite el HASH Seed originario de seguridad. | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | Alteración transitoria (poner en pausa / cambiar la URL objetivo de envío). | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | Matar suscripción (desvincula a tus sistemas externos de eventos). | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | Validar ping entre tu servidor y SCRIPE para descartar bloqueos de firewall antes de usarlo. | webhooks.update | -- |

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

## Motor de Email Centralizado

Canalizado con protección de repetición y reintentos (SMTP Protocol) blindado con encolador. Cero atascos en el cliente Frontend Web que generó la llamada.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | Histórico general log de operaciones que fallaron (Bad Request, SMTP Error, Spam filter). | emails.view | -- |
| `POST` | `/api/v1/emails/send` | Dispara el servicio para reemplazar una plantilla general con el nombre puntual y mandar al SMTP de salida con un objeto Payload JSON. | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | Mandar en un batacazo un evento masivo por array JSON con variables sustitutivas y un ID plantilla particular para Mail-marketing o alertas masivas (Emergency Push). | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | Interceptar y matar la orden de envío encolada antes que Hangfire la despache si es que estás a tiempo. | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | Levantar el log fallido y empujar al retry del encolador. | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | Gráficas operativas sobre caídas en red o porcentajes de error (Bounces). | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | Autocompletar barra del UI del Front para no inventar destinatarios y cruzarlo a la BD limpia. | emails.send | -- |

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

## Construcción de Piezas Liquid Scriban (Templates)

Paredes de texto y HTML base inyectado de plantillas Liquid donde las llaves de C# entran y sustituyen variables crudas (Hi {{UserName}}, Your Token is {{ActivationToken}}!).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | Catálogo General de plantillas. | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | Código interno de la plantilla solicitada. | templates.view | -- |
| `POST` | `/api/v1/message-templates` | Suministro e integración desde el Front de HTML enriquecido e importación de la plantilla base. | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | Mejora de plantillas / actualización gramatical. | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | Borrado de base de datos. | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | Forzamiento de Render en línea contra un modelo de objeto crudo simulado que te arroja cómo luce verdaderamente antes del guardado. | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | Salida definitiva del motor (Output) separando la capa texto en bruto (Fallback text) y el HTML completo procesado a la perfección. | templates.view | -- |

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

## Hub de Notificaciones En Sistema (In-App Push)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | Saca los históricos locales no vistos de la barra superior del usuario. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | El pequeño globito de alarma numérico. Trae el Int32 bruto para evitar conteos gigantescos de UI Client-Side. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | Poner False a bandera isUnread de la alerta específica elegida con un Click. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | Actualización UPDATE atómica y asíncrona a todos los hijos sin tener que llamar la lista entera y matarla individualmente desde el cliente. | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | Botar definitivamente a la papelera oculta. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | Encuentra la UID al momento de programar alertas personalizadas que requieran cruces específicos entre el Backoffice y usuarios finales. | notifications.send | -- |

> [!TIP]
> Toda alerta generada internamente entra a una doble canalización: Graba permanentemente el mensaje y manda un pulso por Sockets que, si tu usuario casualmente está en la web navegando su dashboard, se le aparecerá sin tener que refrescar el Explorer en un milisegundo.

---

## See Also

- [API del Sistema Core de Control y Entorno (Global & Dashboard)](../../technical-docs/05-api-reference)
- [Auditoría y Cumplimiento](../../technical-docs/04-security)
- [API de Administración (Directorio Interno)](../../technical-docs/05-api-reference)

