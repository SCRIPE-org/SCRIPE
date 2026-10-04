# Plantillas de Mensajes Dinámicas

Motor de plantillas dinámicas Turing-completo impulsado por Scriban para correos electrónicos localizados, SMS, notificaciones y generación de documentos PDF.

Las comunicaciones con los clientes deben ser dinámicas, profundamente personalizadas y de implementación instantánea. SCRIPE desacopla el marcado de comunicación de la lógica de aplicación subyacente utilizando un motor de plantillas altamente seguro y aislado (sandboxed).

## Motor de Plantillas Turing-Completo

¿Por qué volver a compilar el código para cambiar la línea de asunto de un correo electrónico? SCRIPE utiliza Scriban, un lenguaje de creación de plantillas increíblemente rápido y compatible con Liquid. Evalúa de forma segura la lógica if/else, las manipulaciones de cadenas y los bucles de datos directamente dentro del contenido, ejecutándose en menos de un milisegundo.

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

## Plantillas del Sistema Preconfiguradas

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## Renderizado Contextual Inteligente

Cada plantilla comprende de forma nativa el contexto del usuario. Envíe exactamente la misma carga útil transaccional (payload), y el motor evalúa la configuración regional preferida del destinatario, generando instantáneamente comunicaciones en árabe RTL o en inglés LTR maravillosamente formateadas.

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

## Entorno Sandbox en Vivo

Los desarrolladores y propietarios de productos pueden iterar instantáneamente en los diseños de plantillas a través de la interfaz de vista previa en vivo integrada. Inyecte cargas útiles (payloads) JSON de prueba para probar bucles lógicos complejos y el manejo de errores sin implementar código nunca.

### globe Inyección de Carga Útil en Tiempo Real

Visualice las salidas renderizadas exactas alimentando la caja de arena (sandbox) con objetos de datos dinámicos.

### zap Enlace de Modelos Seguro (Model Binding)

La plantilla solo puede acceder a los ViewModels explícitamente permitidos, lo que garantiza la seguridad de los datos.

## Centro de Plantillas Centralizado

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [Internacionalización (i18n) Empresarial Global](../../commercial-docs/22-enterprise)
- [Infraestructura de Correo Resiliente](../../commercial-docs/26-integration)

