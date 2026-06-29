# قوالب الرسائل الديناميكية

محرك قوالب ديناميكي قوي يعمل بنظام Scriban لرسائل البريد الإلكتروني المترجمة، والرسائل القصيرة (SMS)، والإشعارات، وإنشاء مستندات PDF.

يجب أن تكون اتصالات العملاء ديناميكية، ومخصصة بعمق، وقابلة للنشر فوراً. تفصل SCRIPE ترميز الاتصال عن منطق التطبيق الأساسي باستخدام محرك قوالب آمن وموضوع في بيئة معزولة (Sandboxed).

## قوالب (Turing-Complete) متقدمة

لماذا نعيد ترجمة (Recompile) الكود لتغيير سطر موضوع البريد الإلكتروني؟ تستخدم SCRIPE لغة Scriban — وهي لغة قوالب فائقة السرعة ومتوافقة مع Liquid. فهي تقيّم منطق (if/else) بأمان، ومعالجات السلاسل النصية، وتكرار البيانات مباشرة داخل المحتوى، وتُنفذ في أقل من مللي ثانية.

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

## قوالب النظام المُكوَّنة مسبقاً

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## عرض سياقي ذكي

كل قالب يفهم سياق المستخدم أصلياً. أرسل نفس حمولة (Payload) المعاملات بالضبط، وسيقوم المحرك بتقييم اللغة المفضلة للمستلم، لإنشاء اتصالات عربية RTL أو إنجليزية LTR منسقة بشكل جميل على الفور.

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

## بيئة حماية حية (Sandbox)

يمكن للمطورين وأصحاب المنتجات التكرار الفوري لتصميمات القوالب عبر واجهة المعاينة المباشرة المدمجة. قم بحقن (Inject) حمولات JSON وهمية لاختبار حلقات المنطق المعقدة ومعالجة الأخطاء دون نشر الكود على الإطلاق.

### globe حقن الحمولة (Payload) في الوقت الفعلي

تصور المخرجات الدقيقة المعروضة عن طريق تغذية بيئة الحماية بكائنات بيانات ديناميكية.

### zap ربط النموذج الآمن (Model Binding)

لا يمكن الوصول إلا إلى نماذج العرض (ViewModels) المسموح بها صراحةً بواسطة القالب، مما يضمن أمان البيانات.

## مركز القوالب المركزي

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [العولمة (i18n) للمؤسسات](../../commercial-docs/12-enterprise)
- [بنية تحتية مرنة للبريد الإلكتروني](../../commercial-docs/16-integration)

