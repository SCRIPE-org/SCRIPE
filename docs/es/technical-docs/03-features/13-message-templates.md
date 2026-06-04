# Plantillas de Mensajes

Plantillas bilingües impulsadas por Scriban con vista previa y esquemas de variables de posición.

## Arquitectura de Plantillas

Proporciona una forma centralizada de definir y reemplazar variables para correos electrónicos, Webhooks y Notificaciones usando el motor Scriban (sintaxis similar a Liquid).

**Template Architecture**

```mermaid
graph TD
    ctrl["MessageTemplatesController"]
    crud(["CRUD Operations"])
    preview(["Preview Rendering"])
    itr(["ITemplateRenderer"])
    scriban(["Scriban Engine (Liquid-like)"])
    email{{"EmailService"}}
    notif{{"NotificationService"}}
    webhook{{"WebhookService"}}
    ctrl --> crud
    ctrl --> preview
    preview --> itr
    itr --> scriban
    email --> itr
    notif --> itr
    webhook --> itr
```

## Sintaxis de Plantillas Scriban

<!-- Scriban Template Syntax -->
```html
<!-- Variable substitution -->
Hello {{ admin.name }},

<!-- Conditional content -->
{{ if admin.is_protected }}
 ï¸ You are the super admin for {{ tenant.name }}.
{{ end }}

<!-- Loops -->
{{ for role in admin.roles }}
  - {{ role.name }}
{{ end }}

<!-- Filters (pipes) -->
Created: {{ created_at | date.to_string "%B %d, %Y" }}
Amount: {{ amount | math.format "0.00" }}
```

## Plantillas Integradas

| Template Key | Trigger | Variables |
| --- | --- | --- |
| welcome_admin | Admin creation | admin.name, admin.email, tenant.name, login_url |
| password_reset | Forgot password | admin.name, reset_url, expiry_minutes |
| otp_code | Two-factor auth | admin.name, otp_code, expiry_minutes |
| admin_blocked | Account blocked | admin.name, reason, support_email |
| admin_unblocked | Account unblocked | admin.name, login_url |
| email_verification | Email verification | admin.name, verification_url, expiry_hours |

## Entidad MessageTemplate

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

## Renderizador de Plantillas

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

## Endpoints de Plantillas

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/message-templates` | [List all templates] | JWT | `templates.view` |
| `GET` | `/message-templates/{id}` | [Get template detail] | JWT | `templates.view` |
| `POST` | `/message-templates` | [Create custom template] | JWT | `templates.create` |
| `PUT` | `/message-templates/{id}` | [Update template] | JWT | `templates.edit` |
| `DELETE` | `/message-templates/{id}` | [Delete (non-system only)] | JWT | `templates.delete` |
| `POST` | `/message-templates/{id}/preview` | [Render with sample data] | JWT | `templates.view` |

## Función de Vista Previa

Inyecta datos falsos en la plantilla para validar que la sustitución de variables y el estilo HTML se vean correctamente antes de cualquier envío masivo.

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

---

## See Also

- [Sistema de Correo Electrónico](../../technical-docs/03-features)
- [Sistema de Notificaciones](../../technical-docs/03-features)

