# Dynamisches Nachrichten-Templating

Turing-vollständige, durch Scriban angetriebene dynamische Template-Engine für lokalisierte E-Mails, SMS, Benachrichtigungen und PDF-Dokumentengenerierung.

Kundenkommunikation muss dynamisch, tief personalisiert und sofort einsetzbar sein. SCRIPE entkoppelt Kommunikations-Markup von der zugrunde liegenden Anwendungslogik mithilfe einer hochsicheren, Sandbox-Template-Engine.

## Turing-vollständiges Templating

Warum Code neu kompilieren, um eine E-Mail-Betreffzeile zu ändern? SCRIPE nutzt Scriban – eine blitzschnelle, Liquid-kompatible Templating-Sprache. Sie wertet if/else-Logik, String-Manipulationen und Daten-Loops sicher direkt im Inhalt aus und führt sie in unter einer Millisekunde aus.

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

## Vorkonfigurierte Systemvorlagen

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## Intelligentes kontextuelles Rendering

Jede Vorlage versteht nativ den Kontext des Benutzers. Senden Sie exakt denselben Transaktions-Payload, und die Engine wertet das bevorzugte Locale des Empfängers aus, um sofort wunderschön formatierte RTL (Arabisch) oder LTR (Englisch) Kommunikation zu generieren.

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

## Live-Sandbox-Umgebung

Entwickler und Product Owner können das Vorlagendesign über die integrierte Live-Vorschau-Oberfläche sofort iterieren. Injizieren Sie Mock-JSON-Payloads, um komplexe Logik-Schleifen und Fehlerbehandlung zu testen, ohne jemals Code bereitzustellen.

### globe Echtzeit-Payload-Injektion

Visualisieren Sie exakte gerenderte Ausgaben, indem Sie der Sandbox dynamische Datenobjekte zuführen.

### zap Sicheres Model Binding

Nur explizit erlaubte ViewModels können von der Vorlage aufgerufen werden, was die Datensicherheit garantiert.

## Zentraler Vorlagen-Hub

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [Globale Enterprise i18n](../../commercial-docs/22-enterprise)
- [Resiliente E-Mail-Infrastruktur](../../commercial-docs/26-integration)

