# Динамическая шаблонизация сообщений

Тьюринг-полный движок динамических шаблонов на базе Scriban для локализованных писем, SMS, уведомлений и генерации PDF-документов.

Коммуникации с клиентами должны быть динамичными, глубоко персонализированными и мгновенно развертываемыми. NEXORA отделяет разметку сообщений от базовой логики приложения, используя высокозащищенный шаблонизатор (sandboxed template engine).

## Тьюринг-полный движок шаблонов (Turing-Complete)

Зачем перекомпилировать код, чтобы изменить тему письма? NEXORA использует Scriban — молниеносно быстрый язык шаблонов, совместимый с Liquid. Он безопасно вычисляет логику if/else, манипуляции со строками и циклы данных непосредственно внутри контента, выполняясь менее чем за миллисекунду.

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

## Предустановленные системные шаблоны

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## Интеллектуальный контекстный рендеринг

Каждый шаблон нативно понимает контекст пользователя. Отправьте точно такой же транзакционный payload, и движок оценит предпочтительную локаль получателя, мгновенно сгенерировав красиво отформатированные коммуникации на арабском (RTL) или английском (LTR).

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

## Живая Sandbox среда

Разработчики и Product Owners могут мгновенно итерировать дизайн шаблонов через встроенный интерфейс live-превью. Инжектируйте моковые JSON payload'ы, чтобы протестировать сложные логические циклы и обработку ошибок, даже не деплоя код.

### globe Инъекция payload'а в реальном времени

Визуализируйте точный отрендеренный результат, скармливая в sandbox динамические объекты данных.

### zap Безопасный Model Binding

Только явно разрешенные ViewModels могут быть доступны из шаблона, что гарантирует безопасность данных.

## Централизованный хаб шаблонов

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [Глобальная Enterprise интернационализация (i18n)](../../commercial-docs/12-enterprise)
- [Отказоустойчивая инфраструктура Email](../../commercial-docs/16-integration)

