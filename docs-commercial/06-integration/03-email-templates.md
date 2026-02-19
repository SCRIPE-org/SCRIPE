# Email Templates

> Scriban-powered message templating system with live preview, tenant branding, and bilingual support.

---

## Template Architecture

```mermaid
graph TB
    TEMPLATE[Template<br/>Scriban syntax] --> RENDERER[TemplateRenderer<br/>Scriban engine]
    DATA[Template Data<br/>Admin, Tenant, URLs] --> RENDERER
    RENDERER --> HTML[Rendered HTML email]
    HTML --> QUEUE[Email Queue<br/>Channel / Hangfire]
    QUEUE --> SENDER[Email Sender<br/>SMTP]
```

## Scriban Template Syntax

Scriban uses a Liquid-like syntax for variable interpolation, loops, and conditionals:

```html
<div style="font-family: Arial, sans-serif;">
  <img src="{{ tenant.logo_url }}" alt="{{ tenant.name }}" />
  <h1>Welcome to {{ tenant.name }}, {{ admin.name }}!</h1>
  
  <p>Your account has been created. Here are your details:</p>
  
  <table>
    <tr><td>Email:</td><td>{{ admin.email }}</td></tr>
    <tr><td>Role:</td><td>{{ admin.role_name }}</td></tr>
    {{ if admin.is_protected }}
    <tr><td>Status:</td><td><strong>Super Admin</strong></td></tr>
    {{ end }}
  </table>
  
  {{ if password_reset_url }}
  <a href="{{ password_reset_url }}">Set Your Password</a>
  {{ end }}
</div>
```

## Built-In Templates

| Template | Trigger | Variables |
|----------|---------|----------|
| **Welcome Email** | Admin created | `admin.name`, `admin.email`, `tenant.name`, `password_reset_url` |
| **Password Reset** | Reset requested | `admin.name`, `reset_url`, `expiration_hours` |
| **OTP Verification** | OTP requested | `admin.name`, `otp_code`, `expiration_minutes` |
| **Account Blocked** | Admin deactivated | `admin.name`, `tenant.name`, `blocked_by`, `reason` |
| **Account Unblocked** | Admin reactivated | `admin.name`, `tenant.name` |
| **Tenant Welcome** | Tenant created | `tenant.name`, `super_admin.name`, `login_url` |

## Template Management

| Method | Endpoint | Permission | Purpose |
|--------|----------|-----------|---------|
| GET | `/message-templates` | `templates.view` | List all templates |
| GET | `/message-templates/{id}` | `templates.view` | Template detail with body |
| POST | `/message-templates` | `templates.create` | Create custom template |
| PUT | `/message-templates/{id}` | `templates.edit` | Update template body |
| DELETE | `/message-templates/{id}` | `templates.delete` | Delete custom template |
| POST | `/message-templates/{id}/preview` | `templates.view` | Preview with sample data |

## Template Entity

```csharp
public class MessageTemplate
{
    public Guid Id { get; set; }
    public string NameEn { get; set; }          // English name
    public string NameAr { get; set; }          // Arabic name
    public string SubjectEn { get; set; }       // English subject line
    public string SubjectAr { get; set; }       // Arabic subject line
    public string BodyEn { get; set; }          // Scriban template (English)
    public string BodyAr { get; set; }          // Scriban template (Arabic)
    public string? PlaceholderSchema { get; set; } // JSON schema of available variables
    public bool IsSystem { get; set; }          // Cannot delete system templates
}
```

## Preview Rendering

Templates can be previewed with sample data before sending:

```json
POST /api/v1/message-templates/{id}/preview
{
  "sampleData": {
    "admin": { "name": "John Doe", "email": "john@acme.com" },
    "tenant": { "name": "ACME Corp", "logo_url": "/logos/acme.png" },
    "password_reset_url": "https://nexora.com/reset/abc123"
  }
}
```

Returns:
```json
{
  "subjectHtml": "Welcome to ACME Corp, John Doe!",
  "bodyHtml": "<div>...(fully rendered HTML)...</div>"
}
```

## Tenant Branding

Every email automatically includes:
- **Tenant logo** — from tenant settings
- **Tenant name** — in header and footer
- **Tenant colors** — primary color applied to buttons and links
- **Language** — template rendered in admin's preferred language
