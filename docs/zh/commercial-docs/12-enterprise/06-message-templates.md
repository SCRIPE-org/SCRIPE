# 动态消息模板

用于本地化电子邮件、SMS、通知和 PDF 文档生成的，由 Scriban 驱动的图灵完备 (Turing-complete) 的动态模板引擎。

客户通信必须是动态的、深度个性化的且可即时部署。SCRIPE 使用高度安全的沙盒模板引擎将通信标记 (markup) 与底层应用程序逻辑解耦。

## 图灵完备的模板引擎

为什么要为了更改电子邮件的主题行而重新编译代码？SCRIPE 利用 Scriban——一种速度极快、兼容 Liquid 的模板语言。它安全地直接在内容中评估 if/else 逻辑、字符串操作和数据循环，执行时间不到一毫秒。

<!-- Scriban Template Syntax -->
```html
<!-- Welcome Email Template -->
<h1>Welcome {{ user.display_name }}!</h1>
<p>Your account has been activated for <strong>{{ tenant.name }}</strong>.</p>

{{ if user.role == "admin" }}
  <p>As an administrator, you have full access to the dashboard.</p>
{{ else }}
  <p>Your role: {{ user.role | string.capitalize }}</p>
{{ end }}

<p>Login at: <a href="{{ login_url }}">{{ login_url }}</a></p>
```

## 预配置的系统模板

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## 智能上下文渲染

每个模板原生理解用户的上下文。发送完全相同的事务负载，引擎会评估接收者的偏好区域设置，瞬间生成格式精美的 RTL 阿拉伯语或 LTR 英语通信内容。

<!-- Bilingual Template Entity -->
```csharp
public class MessageTemplate : AuditableEntity
{
    public string Key { get; set; }          // "welcome-email"
    public string SubjectEn { get; set; }    // "Welcome to {tenant}"
    public string SubjectAr { get; set; }    // "مرحبا بك في {tenant}"
    public string BodyEn { get; set; }       // English Scriban template
    public string BodyAr { get; set; }       // Arabic Scriban template
    public string Category { get; set; }     // "Authentication"
    public bool IsActive { get; set; }       // Enable/disable
}
```

## 实时沙盒环境

开发人员和产品所有者可以通过集成的实时预览界面即时迭代模板设计。注入模拟的 JSON 数据以测试复杂的逻辑循环和错误处理，完全无需部署代码。

### globe 实时数据注入

通过向沙盒提供动态数据对象，直观地可视化确切的渲染输出。

### zap 安全的模型绑定

只有明确允许的 ViewModels 才能被模板访问，保证了数据安全。

## 统一的模板中心

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [全球企业国际化 (i18n)](../../commercial-docs/12-enterprise)
- [弹性的电子邮件基础设施](../../commercial-docs/16-integration)

