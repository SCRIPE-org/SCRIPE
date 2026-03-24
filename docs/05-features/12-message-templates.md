# Message Templates

> **Source**: `MessageTemplatesController.cs` (6KB), `TemplateRenderer` (Scriban engine), `MessageTemplate` entity, `EmailTemplate` entity, `ITemplateRenderer`
> **Depth**: Scriban syntax, template CRUD, placeholder variables, preview rendering, built-in templates.

---

## Template Architecture

```mermaid
graph TB
    subgraph "Management"
        CTRL[MessageTemplatesController]
        CRUD[CRUD Operations]
        PREVIEW[Preview Rendering]
    end

    subgraph "Rendering Engine"
        ITR[ITemplateRenderer]
        SCRIBAN[Scriban Engine<br/>Liquid-like syntax]
    end

    subgraph "Consumers"
        EMAIL[EmailService]
        NOTIF[NotificationService]
        WEBHOOK[WebhookService]
    end

    CTRL --> CRUD
    CTRL --> PREVIEW
    PREVIEW --> ITR --> SCRIBAN
    EMAIL --> ITR
    NOTIF --> ITR
    WEBHOOK --> ITR
```

## Scriban Template Syntax

```scriban
<!-- Variable substitution -->
Hello {{ admin.name }},

<!-- Conditional content -->
{{ if admin.is_protected }}
⚠️ You are the super admin for {{ tenant.name }}.
{{ end }}

<!-- Loops -->
{{ for role in admin.roles }}
  - {{ role.name }}
{{ end }}

<!-- Filters (pipes) -->
Created: {{ created_at | date.to_string "%B %d, %Y" }}
Amount: {{ amount | math.format "0.00" }}
```

## Built-in Templates

| Template Key | Trigger | Variables |
|-------------|---------|-----------|
| `welcome_admin` | Admin creation | `admin.name`, `admin.email`, `tenant.name`, `login_url` |
| `password_reset` | Forgot password | `admin.name`, `reset_url`, `expiry_minutes` |
| `otp_code` | Two-factor auth | `admin.name`, `otp_code`, `expiry_minutes` |
| `admin_blocked` | Account blocked | `admin.name`, `reason`, `support_email` |
| `admin_unblocked` | Account unblocked | `admin.name`, `login_url` |
| `email_verification` | Email verification | `admin.name`, `verification_url`, `expiry_hours` |

## Template Entity

```csharp
public class MessageTemplate : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Key { get; set; }           // Unique identifier e.g. "welcome_admin"
    
    [Required] [MaxLength(200)]
    public string SubjectEn { get; set; }     // English subject line
    
    [Required] [MaxLength(200)]
    public string SubjectAr { get; set; }     // Arabic subject line
    
    [Required]
    public string BodyEn { get; set; }        // English HTML body (Scriban)
    
    [Required]
    public string BodyAr { get; set; }        // Arabic HTML body (Scriban)
    
    public bool IsSystem { get; set; }        // System templates can't be deleted
    
    [MaxLength(2000)]
    public string? PlaceholderSchema { get; set; } // JSON schema of available variables
}
```

## Template Renderer

```csharp
public class TemplateRenderer : ITemplateRenderer
{
    public async Task<string> RenderAsync(string template, object data)
    {
        // Parse Scriban template
        var parsed = Template.Parse(template);
        if (parsed.HasErrors)
            throw new TemplateException(string.Join(", ", parsed.Messages));

        // Create script object from data
        var scriptObject = new ScriptObject();
        scriptObject.Import(data);

        var context = new TemplateContext();
        context.PushGlobal(scriptObject);

        return await parsed.RenderAsync(context);
    }
}
```

## Controller Endpoints

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| GET | `/message-templates` | `templates.view` | List all templates |
| GET | `/message-templates/{id}` | `templates.view` | Get template detail |
| POST | `/message-templates` | `templates.create` | Create custom template |
| PUT | `/message-templates/{id}` | `templates.edit` | Update template |
| DELETE | `/message-templates/{id}` | `templates.delete` | Delete (non-system only) |
| POST | `/message-templates/{id}/preview` | `templates.view` | Render with sample data |

## Preview Feature

Admins can preview template rendering with sample data before sending:

```json
// POST /message-templates/{id}/preview
{
  "data": {
    "admin": { "name": "John Doe", "email": "john@example.com" },
    "tenant": { "name": "ACME Corp" },
    "otp_code": "123456"
  }
}

// Response: rendered HTML body
```
