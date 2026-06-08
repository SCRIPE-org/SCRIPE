# واجهة Webhooks, البريد والإشعارات

إدارة الردود التلقائية ورسائل التنبيهات المباشرة والنصية.

تعالج واجهة البريد وخطافات الويب (Webhooks) عمليات الاتصال مع الأنظمة والأشخاص خارج SCRIPE.

## خطافات الويب (Webhooks)

تسمح بإرسال الحزم والبيانات للأنظمة الخارجية كإشعار بالأحداث.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | قائمة بالـ Webhooks التابعة للمستأجر. | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | إنشاء Webhook جديد محمي بـ HMAC. | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | تحديث المسار أو الأحداث للـ Webhook. | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | حذف Webhook. | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | تجربة فحص اتصال الخدمة. | webhooks.update | -- |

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

## نظام البريد الإلكتروني

للإرسال المتزامن والمجدول مع قوالب خاصة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | سجل البريد المُرسل والمخفق. | emails.view | -- |
| `POST` | `/api/v1/emails/send` | إرسال بريد بتعويض المتغيرات الداخلية للقالب. | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | إرسال لعدة مستفيدين كدفعة واحدة. | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | إلغاء الإرسال للبريد في الطابور المجدول. | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | إعادة التجربة لبريد أخفق مسبقاً. | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | إحصائيات الإرساليات من الخادم. | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | البحث عن جهات إرسال للاستخدام. | emails.send | -- |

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

## قوالب الرسائل

تستفيد من محرك Scriban لدمج المتغيرات مع القالب.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | سرد القوالب. | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | استحضار قالب للتعديل. | templates.view | -- |
| `POST` | `/api/v1/message-templates` | إنشاء قالب HTML أو Text. | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | تحديث المحتوى والقواعد للقالب. | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | حذف قالب. | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | رؤية القالب بعد معالجة المتغيرات الوهمية للاختبار. | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | التقديم الفعلي للقالب. | templates.view | -- |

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

## الإشعارات الداخلية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | سرد التنبيهات مع ترحيل الصفحات للمستخدم. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | عد التنبيهات غير المقروءة للـ Badge. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | تأشير تنبيه كمقروء. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | تأشير الكل كمقروء لتنظيف قائمة التنبيهات. | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | الحذف التام لتنبيه. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | البحث عن مستخدمين لإشعارهم. | notifications.send | -- |

> [!TIP]
> يتصل نظام الإشعارات بصورة آلية بـ SignalR لتنبيه المتصلين بشكل فوري دون تحديث الصفحات.

---

## See Also

- [واجهة النظام](../../technical-docs/05-api-reference)
- [التدقيق والامتثال](../../technical-docs/04-security)
- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)

