# Sobreescrituras por Inquilino

Personalice los valores de las funciones para inquilinos individuales independientemente de su plan suscrito, con registros de auditoría completos y expiración opcional.

Las sobreescrituras son la vía de escape que hace que su sistema de derechos sea lo suficientemente flexible para el mundo real. Los acuerdos empresariales, las ofertas promocionales, las pruebas beta y las excepciones regulatorias requieren la capacidad de personalizar las funciones por inquilino sin cambiar el plan subyacente.

## Cadena de Prioridad de Resolución

Las sobreescrituras se sitúan en la parte superior de la cadena de prioridad de resolución. Cuando el sistema resuelve un valor de función para un inquilino, una sobreescritura siempre gana, independientemente de lo que diga la edición o el valor predeterminado.

**Feature Resolution Priority**

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub{{"2. Active Subscription → Edition Features"}}
    addon(["3. Add-on Subscriptions"])
    default["4. Feature Default Value (Lowest)"]
    override -->|"Not set? →"| sub
    sub -->|"Not set? →"| addon
    addon -->|"Not set? →"| default
```

## Casos de Uso en el Mundo Real

### briefcase Acuerdos Empresariales Personalizados

Un cliente Fortune 500 necesita 10,000 usuarios en un plan Pro que normalmente tiene un límite de 500. Establezca una sobreescritura: sin cambios de código, sin compilaciones personalizadas.

### gift Upgrades Promocionales

Dé a un inquilino funciones Premium durante 30 días como oferta promocional. Establezca una sobreescritura con expiración que se revierte automáticamente después del período de promoción.

### code Acceso a Funciones Beta

Habilite una función experimental para inquilinos seleccionados antes de implementarla en todos los planes. Sobreescriba la función para inquilinos específicos durante la versión beta.

### clock Excepciones de Tiempo Limitado

Los requisitos normativos pueden exigir un acceso temporal a funciones. Establezca una sobreescritura con una fecha de expiración: el sistema la revierte automáticamente cuando expira.

## Establecer una Sobreescritura

Las sobreescrituras se establecen a través de una simple llamada a la API. Cada sobreescritura incluye la función, el valor personalizado, una fecha de expiración opcional y un motivo con fines de auditoría.

<!-- Override Request Example -->
```json
POST /api/tenant-features/{tenantId}/override
{
  "featureId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "value": "500",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Enterprise deal: Extended storage"
}
```

## Registro de Auditoría

Cada acción de sobreescritura está totalmente auditada. El sistema rastrea quién estableció la sobreescritura, cuándo se estableció, el valor anterior y el motivo proporcionado.

| Evento | Datos Rastreados | Propósito |
| --- | --- | --- |
| Sobreescritura Creada | Función, inquilino, valor, motivo, actor, marca de tiempo | Cumplimiento y responsabilidad |
| Sobreescritura Actualizada | Valor anterior, nuevo valor, motivo, actor | Seguimiento del historial de cambios |
| Sobreescritura Expirada/Eliminada | Función, inquilino, valor final, actor | Verificación de reversión |

## Puntos de Conexión API (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | [Get resolved features for tenant] | Required | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | [Set feature override] | Required | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | [Remove override] | Required | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | [List all overrides for tenant] | Required | `Features.View` |

> [!TIP]
> Las sobreescrituras son la herramienta más poderosa de su arsenal de ventas. Permiten a su equipo de ventas cerrar acuerdos empresariales en minutos, no en sprints de ingeniería.

---

## See Also

- [Gestión de Funciones (Features)](../../commercial-docs/19-modules/entitlements)
- [Gestión de Suscripciones](../../commercial-docs/19-modules/entitlements)
- [Resumen de Derechos](../../commercial-docs/19-modules/entitlements)

