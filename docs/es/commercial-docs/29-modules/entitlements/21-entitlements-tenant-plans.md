# Planes de Inquilino

Creador de planes B2B2C que permite a los inquilinos crear planes de suscripción para sus usuarios finales con agrupación de funciones, precios y gestión del ciclo de vida.

### 🏗️ Creador Visual de Planes

Los administradores de inquilinos crean planes de suscripción mediante una interfaz intuitiva, sin necesidad de código.

### 🔑 Agrupación de Funciones

Adjunte indicadores de características ilimitados a cada plan para controlar las funciones de los usuarios.

### 💰 Precios Flexibles

Ciclos de facturación mensuales, anuales, de por vida y gratuitos con control de divisas por plan.

### 👥 Límites de Usuarios

Establezca suscriptores máximos por plan o permita crecimiento ilimitado con la configuración -1.

### ⏳ Pruebas Gratuitas

Configure periodos de prueba por plan: los usuarios obtienen una prueba antes de comprometerse con un plan de pago.

### 🔒 Aislado por Inquilino

Los planes están completamente aislados por inquilino, sin visibilidad entre ellos.

## ¿Qué son los Planes de Inquilino?

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## Configuración del Plan

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [Resumen de Derechos](../../commercial-docs/29-modules/entitlements)
- [Facturación y Pagos](../../commercial-docs/29-modules/entitlements)
- [Suscripciones de Usuario](../../commercial-docs/29-modules/entitlements)

