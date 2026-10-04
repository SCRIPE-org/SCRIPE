# Gestión de Funciones (Features)

Defina, categorice y aplique funciones booleanas, numéricas y de cadena (string) con seguimiento automático de cuotas y almacenamiento en caché de alto rendimiento.

Las funciones son los bloques de construcción atómicos de su sistema de derechos. Cada capacidad que se puede alternar, limitar o configurar por plan se define como una Función. El sistema admite tres tipos de valores, sembrado automático y aplicación de cuotas en tiempo real.

## Tipos de Valores de Funciones

Cada función tiene un tipo de valor específico que determina cómo se evalúa, almacena y aplica en las ediciones y sobreescrituras.

| Tipo | Valores | Ejemplo | Aplicación (Enforcement) |
| --- | --- | --- | --- |
| Booleano | true / false | ApiAccess, CustomDomain, SSO | Control de funciones (gate): permitir o bloquear |
| Numérico | Valor entero | MaxUsers: 50, StorageGB: 100 | QuotaCounter: auto-rechazar cuando se excede |
| Cadena (String) | Texto libre | SupportTier: 'Priority', Theme: 'dark' | Valor de configuración, sin aplicación estricta |

## Funciones del Sistema vs Personalizadas

### lock Funciones del Sistema

Sembradas previamente al inicio de la aplicación. Inmutables y siempre presentes. Definen las capacidades principales de su plataforma (p. ej., MaxUsers, ApiAccess).

### edit Funciones Personalizadas

Creadas por administradores en tiempo de ejecución a través de la API. Perfectas para funciones específicas de módulos que evolucionan a medida que su producto crece.

## Aplicación Automática de Cuotas

Las funciones numéricas pueden tener entidades QuotaCounter asociadas que rastrean el uso en tiempo real. Cuando un comando implementa IRequireFeature para una función numérica, la pipeline FeatureCheckBehavior compara automáticamente el conteo actual con el límite permitido.

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## Almacenamiento en Caché de Alto Rendimiento

Los valores de las funciones resueltas se almacenan agresivamente en caché por inquilino para garantizar verificaciones de autorización sin latencia. La caché se invalida automáticamente cada vez que cambian las ediciones, suscripciones o sobreescrituras.

### zap Búsquedas Sub-Milisegundo

Las funciones resueltas se almacenan en la memoria (in-memory) por inquilino. Las verificaciones de la pipeline se completan en microsegundos, no en milisegundos.

### refresh-cw Invalidación Automática

Cualquier cambio en las ediciones, suscripciones o sobreescrituras invalida inmediatamente la caché de funciones del inquilino afectado.

## Puntos de Conexión API (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> Las funciones del sistema se siembran automáticamente desde su código en cada inicio de la aplicación. Esto significa que su catálogo de funciones se mantiene perfectamente sincronizado con su base de código real: no se requiere gestión manual de la base de datos.

---

## See Also

- [Ediciones y Planes](../../commercial-docs/29-modules/entitlements)
- [Sobreescrituras por Inquilino](../../commercial-docs/29-modules/entitlements)
- [Resumen de Derechos](../../commercial-docs/29-modules/entitlements)

