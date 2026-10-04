# Ediciones y Planes

Defina, gestione y versione los planes de sus productos SaaS utilizando el potente motor de Ediciones de SCRIPE.

Las ediciones son los bloques de construcción de su estrategia de precios SaaS. Cada edición agrupa un conjunto específico de valores de funciones (interruptores booleanos, límites numéricos, configuraciones de cadena) en un plan con nombre que se puede asignar a los inquilinos a través de suscripciones.

## ¿Qué son las Ediciones?

Una Edición es un plan con nombre (p. ej., 'Básico', 'Pro', 'Enterprise') que define una combinación específica de valores de funciones. Cuando un inquilino se suscribe a una edición, obtiene acceso automáticamente a exactamente las funciones que define esa edición: ni más, ni menos.

<!-- Edition Example: Pro Plan -->
```json
{
  "name": "Pro",
  "scope": "System",
  "isDefault": false,
  "overflowEditionId": "enterprise-id",
  "features": [
    { "feature": "MaxUsers",     "value": "50" },
    { "feature": "ApiAccess",    "value": "true" },
    { "feature": "StorageGB",    "value": "100" },
    { "feature": "CustomDomain", "value": "true" },
    { "feature": "Priority",     "value": "Standard" }
  ]
}
```

## Ediciones del Sistema vs Minoristas (Retail)

| Alcance | Creado Por | Caso de Uso |
| --- | --- | --- |
| Sistema | Propietario de la plataforma (inquilino raíz) | Planes globales disponibles para todos los inquilinos (Básico, Pro, Enterprise) |
| Minorista (Retail) | Inquilinos revendedores | Planes personalizados para inquilinos secundarios (reventa de marca blanca) |

## Políticas de Desbordamiento (Overflow Policies)

Cuando un inquilino excede los límites de su edición, la política de desbordamiento determina el comportamiento. Esto crea caminos naturales de ventas adicionales (upsell) sin romper la experiencia del usuario.

### arrow-up Sugerir Upgrade

Cuando se alcanzan los límites, el sistema devuelve una sugerencia de mejora (upgrade) apuntando a la edición de desbordamiento, creando una ruta de upsell perfecta.

### alert-triangle Bloqueo Duro (Hard Block)

Aplicar estrictamente el límite. Los comandos se rechazan con un mensaje de error claro que indica que la función está al máximo de su capacidad para el plan actual.

## Versionado e Implementaciones

Las versiones de edición le permiten modificar las funciones del plan sin interrumpir a los suscriptores existentes. Cree una nueva versión con valores de funciones actualizados y luego elija su estrategia de implementación.

| Estrategia | Comportamiento | Mejor Para |
| --- | --- | --- |
| Inmediata | Todos los inquilinos suscritos se actualizan al instante | Corrección de errores, parches de seguridad |
| Canary | Implementación gradual basada en porcentajes | Experimentos de funciones, mitigación de riesgos |
| Programada | Implementar en una fecha/hora específica | Lanzamientos de productos alineados, ciclos de facturación |

## Puntos de Conexión API (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/editions` | [List all editions] | Required | `Editions.View` |
| `POST` | `/api/editions` | [Create new edition] | Required | `Editions.Create` |
| `PUT` | `/api/editions/{id}` | [Update edition] | Required | `Editions.Update` |
| `DELETE` | `/api/editions/{id}` | [Delete edition] | Required | `Editions.Delete` |
| `POST` | `/api/editions/{id}/features` | [Set edition features] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions` | [Create edition version] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions/{vId}/apply` | [Apply version (rollout)] | Required | `Editions.Update` |

> [!TIP]
> Las ediciones nunca se eliminan de la base de datos: se eliminan lógicamente (soft-delete) para preservar el historial de suscripciones y los registros de auditoría. Las suscripciones activas impiden por completo la eliminación de la edición.

---

## See Also

- [Resumen de Derechos](../../commercial-docs/29-modules/entitlements)
- [Gestión de Suscripciones](../../commercial-docs/29-modules/entitlements)
- [Licenciamiento Comercial y ROI](../../commercial-docs/27-pricing)

