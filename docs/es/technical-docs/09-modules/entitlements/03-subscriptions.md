# Suscripciones

Vinculación de inquilinos a ediciones con gestión completa del ciclo de vida, precios multidivisa, promociones, pruebas, descensos de plan (downgrades), comportamiento de expiración y exportación analítica avanzada.

Las suscripciones vinculan a los inquilinos con las ediciones (planes). Cada inquilino tiene una suscripción base que determina su edición y, opcionalmente, suscripciones complementarias para capacidades adicionales. El sistema de suscripción maneja todo el ciclo de vida, desde la asignación hasta la renovación, el descenso de plan, la suspensión y la cancelación — con precios multidivisa integrados y seguimiento de descuentos promocionales.

## Entidad de Suscripción

Una TenantSubscription vincula a un inquilino a una edición con seguimiento del ciclo de vida. Admite múltiples tipos de suscripción y estados para una gestión completa del ciclo de vida.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| TenantId | Guid | The tenant this subscription belongs to |
| EditionId | Guid | The edition (plan) the tenant is subscribed to |
| Type | enum | Base (primary), Trial, or AddOn |
| Status | enum | Active, Suspended, Cancelled, Expired, PendingActivation |
| StartDate | DateTime | When the subscription started |
| EndDate | DateTime? | When the subscription ends (null for indefinite) |
| TrialEndsAt | DateTime? | When the trial period expires |
| GracePeriodEndsAt | DateTime? | Grace period end after trial/payment failure |
| ExpiryBehavior | enum | What happens on expiry: Fallback, Suspend, Downgrade |
| DowngradedFromEditionId | Guid? | If this is a fallback/downgrade subscription, the original edition ID |
| SuspensionReason | string? | Human-readable reason for suspension (e.g. 'Late payment') |
| Currency | enum | Billing currency for this subscription (USD, EUR, etc.) |
| BaseAmount | decimal | Edition base price locked at subscription time |
| TotalAmount | decimal | Final billed amount after adjustments |
| IsCustomPrice | bool | True if an admin set a custom negotiated price |
| PaymentGateway | enum | Which payment gateway manages this subscription (Stripe, PayPal, Paymob, Manual) |
| GatewaySubscriptionId | string? | Gateway subscription ID (e.g., Stripe sub_xxx) |
| GatewayCheckoutSessionId | string? | The hosted checkout session ID expected to pay for this subscription |
| ConcurrencyStamp | Guid | Optimistic concurrency stamp to prevent race conditions |
| CreatedAt | DateTime | When the subscription was created |
| UpdatedAt | DateTime? | Last modification timestamp |

## Ciclo de Vida del Estado

Las suscripciones pasan por una serie de estados durante su ciclo de vida:

```mermaid
graph LR
    pending["Pending"]
    %% pending: Awaiting activation
    active["Active"]
    %% active: Full access
    suspended["Suspended"]
    %% suspended: Access paused
    cancelled["Cancelled"]
    %% cancelled: Terminated
    expired["Expired"]
    %% expired: Past end date
    pending -->|"Activate"| active
    active -->|"Suspend"| suspended
    suspended -->|"Resume"| active
    active -->|"Cancel"| cancelled
    active -->|"End date passes"| expired
```

## Tipos de Suscripción

Cada suscripción tiene un tipo que determina su ciclo de facturación y comportamiento:

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## Comportamiento de Expiración

Cuando expira una suscripción, la configuración ExpiryBehavior determina qué sucede a continuación:

| Behavior | When Triggered | What Happens | Ideal For |
| --- | --- | --- | --- |
| Downgrade | Subscription end date passes | Tenant auto-assigned to a free/basic edition | Freemium models — always have a free tier |
| Suspend | Subscription end date passes | Tenant access is fully blocked, data preserved | Strict enforcement — pay or lose access |
| Grace | Subscription end date passes | Full access for GracePeriodDays, then suspend | Give tenants time to renew (e.g. 7-day grace) |

<!-- ExpiryBehavior Enum -->
```csharp
public enum ExpiryBehavior
{
    /// <summary>Auto-assign tenant to the default/free edition</summary>
    Downgrade = 0,
    
    /// <summary>Suspend the tenant's access entirely</summary>
    Suspend = 1,
    
    /// <summary>Allow a grace period before suspending</summary>
    Grace = 2,
}
```

## Operaciones de Suscripción

El módulo de suscripción admite un conjunto completo de operaciones de ciclo de vida. Cada operación hace que la suscripción pase a un nuevo estado con un seguimiento de auditoría completo.

### Asignar Suscripción

Crear una nueva suscripción vinculando a un inquilino a una edición. Si el inquilino ya tiene una suscripción activa, la anterior se cancela automáticamente. Admite parámetros opcionales de moneda, código promocional y comportamiento de expiración.

<!-- POST /api/v1/subscriptions -->
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "editionId": "660e8400-e29b-41d4-a716-446655440001",
  "subscriptionType": "Monthly",
  "autoRenew": true,
  "expiryBehavior": "Grace",
  "gracePeriodDays": 7
}
```

### Mejora (Upgrade) y Descenso (Downgrade)

Los inquilinos pueden moverse entre ediciones. Los Upgrades se aplican de inmediato y las funciones de la nueva edición entran en vigencia al instante. Los Downgrades verifican primero la OverflowPolicy para manejar los recursos que exceden los nuevos límites.

> [!WARNING]
> Al bajar de plan, la Política de Desbordamiento de la edición de destino determina qué sucede con los recursos que exceden los nuevos límites. Utilice siempre el endpoint de Impacto del Downgrade para previsualizar los efectos antes de realizar cambios.

### Análisis de Impacto del Downgrade

Antes de cambiar la edición de un inquilino, utilice el endpoint de Impacto del Downgrade para previsualizar qué recursos se desbordarían. La respuesta enumera cada función que excedería los límites de la nueva edición, junto con el uso actual frente al nuevo límite.

<!-- GET /api/v1/subscriptions/{id}/downgrade-impact?targetEditionId={edId} -->
```json
{
  "canDowngrade": false,
  "impacts": [
    {
      "featureName": "MaxAdmins",
      "currentValue": "50",
      "newValue": "5",
      "currentUsage": 12,
      "isOverflow": true,
      "overflowAmount": 7,
      "resolution": "Must remove 7 admins before downgrading"
    },
    {
      "featureName": "Chat.Enabled",
      "currentValue": "true",
      "newValue": "false",
      "currentUsage": null,
      "isOverflow": false,
      "resolution": "Feature will be disabled"
    }
  ],
  "overflowPolicy": "Block",
  "recommendation": "Remove 7 admin users or choose a plan with ≥12 admin slots"
}
```

### Conversión de Prueba (Trial)

Las suscripciones de prueba tienen una fecha de finalización (TrialEndDate). Cuando una prueba se actualiza a un plan de pago, IsTrialConverted se establece en true y la suscripción pasa al nuevo tipo. Si la prueba expira sin conversión, ExpiryBehavior determina qué sucede a continuación.

```mermaid
graph LR
    trial["Trial"]
    %% trial: Free trial period
    convert["Convert"]
    %% convert: Choose paid plan
    paid["Paid"]
    %% paid: Full subscription
    exp["Expired"]
    %% exp: Trial not converted
    trial -->|"Upgrade"| convert
    convert -->|"Auto-assign"| paid
    trial -->|"TrialEndDate passes"| exp
```

## Renovación — Patrón de Fila Nueva (B2)

Las renovaciones crean una NUEVA fila de TenantSubscription en lugar de sobrescribir el registro existente (patrón Stripe). La suscripción antigua se marca como Expirada (IsActive=false), mientras se crea una nueva fila con Id fresco, StartDate=UtcNow, precios recalculados y detalles de promoción transferidos.

### Pista de Auditoría de Ingresos

Cada ciclo de facturación produce su propia fila inmutable en la base de datos con precios fijados al momento de la renovación. Esto permite informes financieros precisos: tendencias de MRR, análisis de cancelaciones por período y seguimiento de reembolsos por ciclo.

## Seguimiento de Caducidad de Promociones (A1)

Cuando se aplica una promoción con DurationDays > 0, el sistema calcula una marca temporal PromotionExpiresAt. En cada renovación, el manejador verifica si UtcNow > PromotionExpiresAt — si la promoción ha expirado, el descuento se elimina y NO se transfiere a la nueva fila de suscripción.

## Concurrencia Optimista (E1)

Cada TenantSubscription tiene un ConcurrencyStamp (Guid) con [ConcurrencyCheck]. El sello se renueva en cada operación de escritura. Esto previene condiciones de carrera — por ejemplo, cancelación concurrente + trabajo de reconciliación — lanzando DbUpdateConcurrencyException en colisiones.

## Validación de Entrada (G1)

Los 8 comandos de suscripción tienen validadores FluentValidation dedicados. Los validadores usan ILocalizer para mensajes de error localizados (EN + AR). Reglas de negocio: no renovar como prueba, montos de reembolso positivos, límites de longitud de texto.

## Integración Entre Módulos (H1)

Los eventos del ciclo de vida de suscripción publican eventos de dominio consumidos por el módulo de Identidad. Al suspender una suscripción, todos los administradores del inquilino se desactivan con DeactivationReason='SubscriptionSuspended'. Al reanudar, solo se reactivan los administradores desactivados por suspensión.

> [!TIP]
> Tres razones de desactivación: 'Manual' (nunca se reactiva automáticamente), 'SubscriptionSuspended' (se reactiva al reanudar), 'SubscriptionExpired' (se desactiva al expirar).

## Puntos de Conexión API (Endpoints)

El controlador de Suscripciones proporciona 13 endpoints que cubren todo el ciclo de vida de la suscripción:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | Listar todas las suscripciones (paginado, filtrable por estado/tipo/inquilino) | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | Obtener detalles de la suscripción por ID | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | Crear una nueva suscripción (asignar inquilino a edición con moneda/promo) | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | Mejorar a una edición superior (Upgrade) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | Bajar a una edición inferior (Downgrade) (verifica OverflowPolicy) | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | Previsualizar el impacto del downgrade antes de ejecutarlo | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | Suspender suscripción (bloquear el acceso del inquilino) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | Reanudar una suscripción suspendida | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | Cancelar suscripción permanentemente | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | Renovar una suscripción a punto de expirar | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | Obtener la suscripción activa para un inquilino específico | JWT | `subscriptions.view` |

---

## See Also

- [Resumen de Derechos](../../technical-docs/09-modules/entitlements)
- [Ediciones](../../technical-docs/09-modules/entitlements)
- [Sobreescritura de Funciones (Overrides)](../../technical-docs/09-modules/entitlements)

