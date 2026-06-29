# Gestión de Suscripciones

Gestión completa del ciclo de vida de las suscripciones de los inquilinos con precios multidivisa, descuentos promocionales, análisis de impacto de upgrade/downgrade, pruebas, manejo de expiraciones y exportación analítica integral.

Las suscripciones son el puente entre los inquilinos y las ediciones. Definen en qué plan se encuentra un inquilino, cuándo comienza y expira, y cómo se comporta el sistema cuando cambia el ciclo de vida de la suscripción. Con precios multidivisa integrados y seguimiento de descuentos promocionales, SCRIPE proporciona todo lo necesario para la monetización.

## Ciclo de Vida de la Suscripción

Toda suscripción sigue una máquina de estados bien definida. El sistema impone automáticamente transiciones válidas y emite eventos de dominio en cada etapa para fines de auditoría e integración.

**Subscription Status Lifecycle**

```mermaid
graph LR
    pending["Pending"]
    active(["Active"])
    trial(["Trial"])
    suspended{{"Suspended"}}
    expired["Expired"]
    cancelled["Cancelled"]
    pending -->|"Activate"| active
    pending -->|"Start trial"| trial
    trial -->|"Convert"| active
    trial -->|"Trial ends"| expired
    active -->|"Suspend"| suspended
    suspended -->|"Reactivate"| active
    active -->|"Expiry date"| expired
    active -->|"Cancel"| cancelled
```

## Tipos de Suscripción

| Tipo | Duración | Caso de Uso |
| --- | --- | --- |
| Estándar | Período fijo con fecha de expiración | Suscripciones comerciales regulares |
| Prueba (Trial) | Período de evaluación a corto plazo | Pruebas gratuitas que se auto-convierten o expiran |
| Complemento (Add-on) | Suplementario a la suscripción principal | Paquetes de funciones adicionales (p. ej., almacenamiento extra) |

## Operaciones Clave

### plus-circle Asignar Suscripción

Vincular un inquilino a una edición con fecha de inicio, duración, divisa, código promocional opcional y configuración de renovación automática.

### arrow-up Mejorar Plan (Upgrade)

Mover un inquilino a una edición superior. Las nuevas funciones están disponibles inmediatamente y el período de suscripción se puede ajustar.

### arrow-down Bajar Plan (Downgrade)

Mover a una edición inferior. El sistema proporciona un análisis de impacto completo que muestra qué funciones se perderán antes de confirmar.

### alert-triangle Análisis de Impacto

Antes de cualquier downgrade, la API devuelve un análisis detallado de las funciones afectadas y el uso actual, evitando la pérdida de datos por sorpresa.

## Comportamiento de Expiración

| Política | Comportamiento | Caso de Uso |
| --- | --- | --- |
| Período de Gracia | Las funciones permanecen activas durante N días después de la expiración | Dar tiempo a los clientes para renovar |
| Bloqueo Inmediato | Funciones deshabilitadas en el momento en que expira la suscripción | Aplicación estricta de cuotas |
| Edición Fallback | Bajar automáticamente a la edición predeterminada (gratuita) | Modelos Freemium con upgrades de pago |

## Gestión de Suscripciones Empresariales

### file-text Pista de Auditoría de Ingresos Inmutable

Las renovaciones crean NUEVAS filas de suscripción en lugar de sobrescribir registros existentes. Cada ciclo de facturación preserva los precios fijados para tendencias de MRR precisas y auditorías financieras.

### clock Caducidad de Promociones Inteligente

Las promociones con límite de tiempo se rastrean automáticamente vía PromotionExpiresAt. Al renovar, las promociones expiradas se eliminan — los nuevos precios entran en vigor sin intervención.

### shield Protección contra Condiciones de Carrera

Sellos de concurrencia optimista en cada suscripción previenen colisiones entre operaciones paralelas. Integridad de datos empresarial sin penalizaciones de rendimiento.

### check-circle Validación a Nivel de Pipeline

Los 8 comandos de suscripción están protegidos por validadores FluentValidation con mensajes de error completamente localizados en inglés y árabe.

### link Integración Inter-Módulos con Administradores

Los eventos del ciclo de vida se propagan automáticamente a la gestión de identidad. Al suspender, todos los administradores del inquilino se desactivan. Al reanudar, solo se reactivan los desactivados por suspensión.

## Puntos de Conexión API (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/subscriptions` | [List all subscriptions] | Required | `Subscriptions.View` |
| `POST` | `/api/subscriptions/assign` | [Assign subscription to tenant] | Required | `Subscriptions.Create` |
| `PUT` | `/api/subscriptions/{id}/upgrade` | [Upgrade subscription edition] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/downgrade` | [Downgrade subscription edition] | Required | `Subscriptions.Update` |
| `GET` | `/api/subscriptions/{id}/downgrade-impact` | [Analyze downgrade impact] | Required | `Subscriptions.View` |
| `PUT` | `/api/subscriptions/{id}/suspend` | [Suspend subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/reactivate` | [Reactivate subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/cancel` | [Cancel subscription] | Required | `Subscriptions.Update` |

> [!TIP]
> La API de análisis de impacto de downgrade es una poderosa herramienta de retención de ventas. Muestre a los clientes exactamente lo que perderán antes de que bajen de plan, creando momentos naturales de retención.

---

## See Also

- [Ediciones y Planes](../../commercial-docs/19-modules/entitlements)
- [Resumen de Derechos](../../commercial-docs/19-modules/entitlements)
- [Multitenencia Empresarial (Multi-Tenancy)](../../commercial-docs/12-enterprise)

