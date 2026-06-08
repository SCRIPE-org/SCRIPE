# API Webhook, Email и Уведомлений

Подписки на Webhook (HMAC), почтовые рассылки (Bulk emails) и In-App уведомления (SignalR).

Асинхронные коммуникации с внешним миром через фоновые задачи (Hangfire).

## Событийные Webhooks

При наступлении системных событий (создание пользователя и т.д.) SCRIPE отправляет HTTP POST-запрос с JSON (payload) и подписью HMAC внешнему подписчику.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | Список webhook-подписок тенанта. | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | Создание подписки с генерацией HMAC-секрета. | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | Обновление URL или статуса webhook. | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | Удаление подписки. | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | Отправка тестового события (Ping) для проверки связи с удаленным сервером. | webhooks.update | -- |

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

## Система E-mail

Встроенный почтовый движок с поддержкой массовых рассылок (Bulk), отложенной отправкой и очередями (Queue).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | Просмотр логов отправленных, в очереди и ошибочных (Failed) писем. | emails.view | -- |
| `POST` | `/api/v1/emails/send` | Отправка одного письма на основе шаблона (Scriban Template). | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | Массовая рассылка нескольким получателям. | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | Отмена письма, ожидающего в очереди (до отправки). | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | Принудительная повторная отправка (Retry) неудачного письма. | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | Статистика (успех, ошибки, bounce rate). | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | Поиск получателей в базе данных. | emails.send | -- |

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

## Шаблоны сообщений (Scriban)

Создание шаблонов с подстановкой переменных (Liquid-совместимый синтаксис).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | Каталог шаблонов. | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | Просмотр кода шаблона. | templates.view | -- |
| `POST` | `/api/v1/message-templates` | Создание нового HTML/Text шаблона. | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | Обновление кода или темы шаблона. | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | Удаление шаблона. | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | Предварительный рендеринг шаблона с тестовыми данными перед отправкой. | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | Финальный рендеринг HTML + Fallback text. | templates.view | -- |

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

## Внутренние уведомления (In-App Push)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | Список уведомлений пользователя. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | Получение количества (Int32) непрочитанных уведомлений (для бейджей UI). | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | Отметить одно уведомление как прочитанное. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | Отметить все уведомления как прочитанные. | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | Удаление уведомления. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | Поиск целевых пользователей для отправки уведомления. | notifications.send | -- |

> [!TIP]
> Уведомления передаются через WebSocket-соединение SignalR, мгновенно появляясь в интерфейсе пользователя без перезагрузки страницы (polling).

---

## See Also

- [Системное API (Global & Dashboard)](../../technical-docs/05-api-reference)
- [Аудит и комплаенс (Compliance)](../../technical-docs/04-security)
- [API управления администраторами](../../technical-docs/05-api-reference)

