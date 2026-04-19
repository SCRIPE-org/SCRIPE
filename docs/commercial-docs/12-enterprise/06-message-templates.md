---
title: "Dynamic Message Templating"
description: "Turing-complete Scriban-powered dynamic template engine for localized emails, SMS, notifications, and PDF document generation."
category: "commercial-enterprise"
order: 6
last_updated: "2026-02-20"
lang: "en"
slug: "commercial/message-templates"
health_score: 55
health_grade: "Needs Work"
---

# Dynamic Message Templating

Turing-complete Scriban-powered dynamic template engine for localized emails, SMS, notifications, and PDF document generation.

Customer communications must be dynamic, deeply personalized, and instantly deployable. NEXORA decouples communication markup from the underlying application logic using a highly secure, sandboxed templating engine.

## Turing-Complete Templating

Why recompile code to change an email subject line? NEXORA utilizes Scriban—a blazing fast, Liquid-compatible templating language. It safely evaluates if/else logic, string manipulations, and data loops directly within the content, executing in under a millisecond.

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

## Pre-Configured System Templates

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## Intelligent Contextual Rendering

Every template natively understands the context of the user. Send exactly the same transactional payload, and the engine evaluates the recipient's preferred locale, instantly generating beautifully formatted RTL Arabic or LTR English communications.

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

## Live Sandbox Environment

Developers and product owners can instantly iterate on template designs via the integrated live-preview interface. Inject mock JSON payloads to test complex logic loops and error handling without ever deploying code.

### globe Real-Time Payload Injection

Visualize exact rendered outputs by feeding the sandbox dynamic data objects.

### zap Secure Model Binding

Only explicitly allowed ViewModels can be accessed by the template, guaranteeing data security.

## Centralized Template Hub

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [Global Enterprise i18n](../../commercial-docs/12-enterprise)
- [Resilient Email Infrastructure](../../commercial-docs/16-integration)

