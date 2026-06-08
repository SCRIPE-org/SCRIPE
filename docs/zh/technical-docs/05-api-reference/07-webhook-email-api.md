# 通讯流、通知及网关订阅 API

将系统发生的变动导出到客户服务器的钩子，统一寄送模板化电子邮件并支持页面内部的小铃铛（Socket 通知）。

处理所有向外扩展（E-mail、外部接口）与向内触达（内部红点消息）的信息发布。

## Webhook 订阅钩子

平台将变成信息推送者。客户只需填入网址，遇到对应的事件即把 HMAC 签名的包裹发出去供三方响应。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | 当前挂载订阅目录。 | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | 分配地址、钩住系统事件列表并产生初始鉴权防伪种子（HMAC Secret）。 | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | 切换钩子有效状态、事件数组修改或目标地址转换。 | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | 中止并消除外部系统对本地事件的嗅探权。 | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | 强制生成一个测试载荷发往指定服务端，验证防火墙是否阻挡了 HTTP 通讯。 | webhooks.update | -- |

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

## 全局邮递队列系统

基于 Hangfire 列队运作的安全异步发送中心，处理所有的信件模板拼装、排队延时及补发。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | 查询系统所有的成功、排队或丢包废弃纪录列表。 | emails.view | -- |
| `POST` | `/api/v1/emails/send` | 发送信件方法。指定信件模板和所需拼装的文字数据变量后，由发送端扔入工作序列中。 | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | 群发弹药库：一键输入数个收件人或由筛选条件进行系统通告，防止多次调取堵塞。 | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | 急救拦截：当信件还在 Hangfire 任务列队处于等待（Pending）时将其撤下。 | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | 死信重唤：强行提取投递失败的记录进行重投。 | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | 监控图表指标：退信数、排队数、及总发放量。 | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | 检索系统中可收信的客户/职员并获取他们的邮箱作为填表补全。 | emails.send | -- |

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

## 动态富文本编排系统 (Scriban)

用以配置可反复套用的信件与通知的骨架。具备 HTML 及变量代入系统。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | 检视所有的基础骨架配置。 | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | 调阅预编排的文本源文件与宏定义。 | templates.view | -- |
| `POST` | `/api/v1/message-templates` | 编入新的文字与 HTML 并定义其所需的变量占位符。 | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | 调整邮件主题、模板正文。 | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | 剔除不需要的编排系统。 | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | 安全快照生成：塞入假数据立刻反馈为最终渲染结果以避免正式发出产生排版崩坏。 | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | 调用底层的执行器对模型和数据进行拼合生成纯净的传输内容格式。 | templates.view | -- |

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

## 在线实时站内信系统

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | 查阅存在个人的信箱内已收到之通知（支持分页）。 | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | 毫秒级响应，仅拉取信箱内未阅读数字进行 UI 的角标展现。 | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | 将单条讯息注记并打上消除未读红点的标识。 | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | 快捷式操作：大批量一次消灭该员工身上全部的红点警告状态。 | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | 让一条通知从数据存储中永久灰飞烟灭。 | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | 当你想对系统里某几个活人派发系统讯息时提供的辅助检索工具。 | notifications.send | -- |

> [!TIP]
> 所有投递进入这套系统的警报都将同步经过 SignalR 全双工长链接信道立刻显现在前端用户的视觉盲区并震动提醒（无需刷页）。

---

## See Also

- [系统维护、大屏数据及基础设施 API](../../technical-docs/05-api-reference)
- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)

