# Webhooks

Distribuidor de webhooks independiente del portal con firmas HMAC seguras y colas de reintentos exponenciales.

Subsistema asíncrono de ejecución de webhooks de salida que verifica la integridad de la carga útil mediante HMAC-SHA256 con políticas de retroceso configurables.

## Motor de Envío de Webhooks

El motor de envío de webhooks procesa eventos de dominio de forma asíncrona. Actúa como un consumidor de bandeja de salida que escucha eventos, los hace coincidir con las suscripciones de webhooks de los inquilinos y los pone en cola para su entrega. El proceso está completamente desacoplado del hilo de solicitud HTTP principal, lo que garantiza que los servidores de terceros lentos no afecten el rendimiento de la plataforma.

**Webhook Dispatch Flow**

```mermaid
graph TD
    n1["Domain Event Raised"]
    n2(["WebhookDispatcher (INotificationHandler)"])
    n3(["Lookup Active Tenant Webhooks (filtered by EventType)"])
    n4["HTTP POST to Endpoint URL"]
    n5(["Success (2xx)"])
    n6["Failure (non-2xx or timeout)"]
    n7{{"Queue to WebhookDeliveryAttempts"}}
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 -->|"2xx"| n5
    n4 -->|"non-2xx"| n6
    n6 --> n7
```

## Estructura y Formato del Payload

Todas las notificaciones de webhooks enviadas por SCRIPE son solicitudes HTTP POST que contienen un sobre de payload JSON estándar. El sobre contiene metadatos sobre el evento, y el cuerpo del payload dentro de 'data' contiene el estado serializado del recurso modificado.

<!-- Webhook Payload Envelope -->
```json
{
  "id": "evt_01HXZ8FQ2N4JMKRV9C3T6S7YBW",
  "type": "admin.created",
  "timestamp": "2026-06-28T14:30:00.000Z",
  "tenantId": "enc_a1b2c3d4e5",
  "data": {
    "id": "enc_f6g7h8i9j0",
    "email": "admin@company.com",
    "name": "Alice Johnson",
    "createdAt": "2026-06-28T14:30:00.000Z"
  }
}
```

<!-- Signature Verification (C# Receiving Server) -->
```csharp
// Verify the X-Scripe-Signature header on your webhook receiver
public static bool VerifySignature(
    string rawBody,
    string receivedSignature,
    string secretKey)
{
    using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secretKey));
    var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(rawBody));
    var computed = Convert.ToHexString(hash).ToLower();

    // Constant-time comparison — prevents timing attacks
    return CryptographicOperations.FixedTimeEquals(
        Encoding.UTF8.GetBytes(computed),
        Encoding.UTF8.GetBytes(receivedSignature));
}
```

## Reintento Automático y Retroceso

Cuando un punto final de webhook externo devuelve un código de estado que no es 2xx o agota el tiempo de espera, el motor de envío lo pone en cola para reintentarlo. Utiliza una estrategia de retroceso exponencial para esperar más tiempo entre intentos subsiguientes, evitando saturar el servidor de destino.

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## Seguridad de Firma HMAC-SHA256

Para evitar ataques de suplantación de identidad, todas las solicitudes de webhooks incluyen un encabezado X-Scripe-Signature. Este encabezado contiene la firma HMAC-SHA256 del cuerpo de la solicitud JSON sin procesar, calculada con la clave secreta del webhook. Los receptores deben calcular la firma del cuerpo recibido y compararla mediante un ayudante de comparación de tiempo constante.

> [!NOTE]
> Aviso de seguridad: Siempre verifique las firmas de los webhooks antes de procesar los payloads para garantizar la autenticidad y evitar el acceso no autorizado o la suplantación de identidad.

## APIs de Gestión de Webhooks

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [Monitoreo de Seguridad](../../technical-docs/17-module-analytics)
- [Marketplace](../../technical-docs/20-module-marketplace)
- [Eventos de Dominio (Domain Events)](../../technical-docs/02-architecture)

