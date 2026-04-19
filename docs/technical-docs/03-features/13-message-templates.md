---
title: "Message Templates"
description: "Scriban-powered bilingual message templates with preview, built-in templates, and placeholder schemas."
category: "features"
order: 13
last_updated: "2026-02-20"
---

# Message Templates

Scriban-powered bilingual message templates with preview, built-in templates, and placeholder schemas.

## Template Architecture

The Message Templates system provides a centralized way to manage email, notification, and webhook message content. Templates use the Scriban engine (Liquid-like syntax) for variable substitution, conditionals, and loops.

**Flow Description:**

- MessageTemplatesController ➔ CRUD Operations
- MessageTemplatesController ➔ Preview Rendering
- Preview Rendering ➔ ITemplateRenderer
- ITemplateRenderer ➔ Scriban Engine (Liquid-like)
- EmailService ➔ ITemplateRenderer
- NotificationService ➔ ITemplateRenderer
- WebhookService ➔ ITemplateRenderer

```mermaid
graph TD
    ctrl["MessageTemplatesController"]
    crud["CRUD Operations"]
    preview["Preview Rendering"]
    itr["ITemplateRenderer"]
    scriban["Scriban Engine (Liquid-like)"]
    email["EmailService"]
    notif["NotificationService"]
    webhook["WebhookService"]
    ctrl --> crud
    ctrl --> preview
    preview --> itr
    itr --> scriban
    email --> itr
    notif --> itr
    webhook --> itr
```

## Scriban Template Syntax

<!-- Scriban Template Syntax -->
```html
<!-- Variable substitution -->
Hello {{ admin.name }},

<!-- Conditional content -->
{{ if admin.is_protected }}
š ï¸ You are the super admin for {{ tenant.name }}.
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
| --- | --- | --- |
| welcome_admin | Admin creation | admin.name, admin.email, tenant.name, login_url |
| password_reset | Forgot password | admin.name, reset_url, expiry_minutes |
| otp_code | Two-factor auth | admin.name, otp_code, expiry_minutes |
| admin_blocked | Account blocked | admin.name, reason, support_email |
| admin_unblocked | Account unblocked | admin.name, login_url |
| email_verification | Email verification | admin.name, verification_url, expiry_hours |

## MessageTemplate Entity

<!-- MessageTemplate.cs -->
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

<!-- TemplateRenderer.cs -->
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

## Template API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/message-templates` | List all templates | Public | `templates.view` |
| `GET` | `/message-templates/{id}` | Get template detail | Public | `templates.view` |
| `POST` | `/message-templates` | Create custom template | Public | `templates.create` |
| `PUT` | `/message-templates/{id}` | Update template | Public | `templates.edit` |
| `DELETE` | `/message-templates/{id}` | Delete (non-system only) | Public | `templates.delete` |
| `POST` | `/message-templates/{id}/preview` | Render with sample data | Public | `templates.view` |

## Preview Feature

The preview endpoint renders a template with sample data, allowing admins to see exactly how the email or notification will look before sending. This is invaluable for testing templates and catching formatting issues.

<!-- Preview Request -->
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

