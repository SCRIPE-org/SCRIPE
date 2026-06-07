# Infraestructura de Correo Resiliente

Envío de correos electrónicos transaccionales asíncronos y basados en colas con un rico motor de plantillas personalizables Scriban.

Las comunicaciones transaccionales nunca deben bloquear una solicitud de API. SCRIPE incluye un sistema de envío basado en colas (patrón outbox) que aprovecha los procesos en segundo plano para garantizar una entrega de correo electrónico hiperrápida y confiable a través de SMTP estándar o APIs REST directas como SendGrid y Mailgun.

## La Canalización Transaccional

**Email Delivery Pipeline**

```mermaid
graph LR
    trigger["Business Event"]
    resolve(["Resolve Template"])
    render(["Scriban Render"])
    queue{{"Channel Queue"}}
    send(["SMTP / SendGrid"])
    retry["Retry on Failure"]
    trigger --> resolve
    resolve --> render
    render --> queue
    queue --> send
    send -->|"Failed"| retry
```

## Proveedores de Transporte Agnósticos

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## Plantillas Inteligentes Scriban

Escriba la lógica inmediatamente dentro de sus diseños de correo electrónico. Utilizando el lenguaje de plantillas ultrarrápido Scriban, puede ejecutar bloques condicionales, iterar sobre elementos y dar un formato perfecto a las fechas sin filtrar la lógica de negocio en la capa de su aplicación.

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## Características de Entrega Empresarial

### zap Envíos en Segundo Plano

Las APIs responden estrictamente en menos de 50 ms, mientras que las manipulaciones pesadas de cadenas y las llamadas de red externas se delegan a servicios persistentes en segundo plano.

### globe Enrutamiento de Plantillas Bilingües

Detecte automáticamente la configuración regional de los inquilinos y envíe correos electrónicos HTML profundamente personalizados en árabe (RTL) o inglés (LTR) desde plantillas estrictamente categorizadas.

### shield Retroceso Exponencial (Exponential Backoff)

Maneje con elegancia las particiones de red temporales o los límites de tasa de proveedores externos con políticas de reintento resilientes, integradas y configurables.

### bar-chart Auditoría y Seguimiento de Entregas

Registre la ID de envío, la marca de tiempo exacta y la respuesta del proveedor para cada correo electrónico enviado, creando un registro de auditoría innegable.

## Configuraciones SMTP Dinámicas

<!-- Email Configuration -->
```json
{
  "EmailSettings": {
    "Provider": "smtp",
    "FromEmail": "no-reply@scripe.org",
    "FromName": "SCRIPE Platform",
    "Smtp": {
      "Host": "smtp.office365.com",
      "Port": 587,
      "EnableSsl": true
    },
    "RetryPolicy": {
      "MaxRetries": 3,
      "BackoffSeconds": [30, 120, 600]
    }
  }
}
```

---

## See Also

- [Despacho de Webhooks de Alto Volumen](../../commercial-docs/16-integration)
- [Plantillas de Mensajes Dinámicas](../../commercial-docs/12-enterprise)

