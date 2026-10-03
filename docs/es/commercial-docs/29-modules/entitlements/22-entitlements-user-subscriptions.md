# Suscripciones de Usuario

Gestión de suscripciones de usuario a plan de nivel 2 con ciclo de vida completo, conciliación automática, control de acceso a funciones y autoservicio.

### 🔄 Ciclo de Vida Completo

Gratis → Prueba → Activo → Vencido → Cancelado → Expirado con transiciones automáticas.

### 🤖 Conciliación Automática

El trabajo en segundo plano diario gestiona automáticamente la expiración de la prueba, la renovación automática y la expiración.

### 🎛️ Control de Funciones

UserFeatureCheckerService resuelve a qué funciones puede acceder cada usuario según su plan.

### 👤 Autoservicio

Los usuarios pueden consultar el estado de su suscripción mediante el punto de conexión /me.

### 📋 Pista de Auditoría

El patrón inmutable Cancel+Replace mantiene un historial completo por ciclo de facturación.

### 🔔 Eventos de Dominio

Los eventos Created, Cancelled y Renewed alimentan los sistemas de webhooks y notificaciones.

## Ciclo de Vida de Suscripción

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## Conciliación Automática

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [Planes de Inquilino](../../commercial-docs/29-modules/entitlements)
- [Resumen de Derechos](../../commercial-docs/29-modules/entitlements)
- [Facturación y Pagos](../../commercial-docs/29-modules/entitlements)

