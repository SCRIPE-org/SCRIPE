# Suscripciones

VinculaciÃ³n de inquilinos a ediciones con gestiÃ³n completa del ciclo de vida, precios multidivisa, promociones, pruebas, descensos de plan (downgrades), comportamiento de expiraciÃ³n y exportaciÃ³n analÃ­tica avanzada.

Las suscripciones vinculan a los inquilinos con las ediciones (planes). Cada inquilino tiene una suscripciÃ³n base que determina su ediciÃ³n y, opcionalmente, suscripciones complementarias para capacidades adicionales. El sistema de suscripciÃ³n maneja todo el ciclo de vida, desde la asignaciÃ³n hasta la renovaciÃ³n, el descenso de plan, la suspensiÃ³n y la cancelaciÃ³n â€” con precios multidivisa integrados y seguimiento de descuentos promocionales.

## Entidad de SuscripciÃ³n

Una TenantSubscription vincula a un inquilino a una ediciÃ³n con seguimiento del ciclo de vida. Admite mÃºltiples tipos de suscripciÃ³n y estados para una gestiÃ³n completa del ciclo de vida.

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

## Tipos de SuscripciÃ³n

Cada suscripciÃ³n tiene un tipo que determina su ciclo de facturaciÃ³n y comportamiento:

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## Comportamiento de ExpiraciÃ³n

Cuando expira una suscripciÃ³n, la configuraciÃ³n ExpiryBehavior determina quÃ© sucede a continuaciÃ³n:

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

## Operaciones de SuscripciÃ³n

El mÃ³dulo de suscripciÃ³n admite un conjunto completo de operaciones de ciclo de vida. Cada operaciÃ³n hace que la suscripciÃ³n pase a un nuevo estado con un seguimiento de auditorÃ­a completo.

### Asignar SuscripciÃ³n

Crear una nueva suscripciÃ³n vinculando a un inquilino a una ediciÃ³n. Si el inquilino ya tiene una suscripciÃ³n activa, la anterior se cancela automÃ¡ticamente. Admite parÃ¡metros opcionales de moneda, cÃ³digo promocional y comportamiento de expiraciÃ³n.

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

Los inquilinos pueden moverse entre ediciones. Los Upgrades se aplican de inmediato y las funciones de la nueva ediciÃ³n entran en vigencia al instante. Los Downgrades verifican primero la OverflowPolicy para manejar los recursos que exceden los nuevos lÃ­mites.

> [!WARNING]
> Al bajar de plan, la PolÃ­tica de Desbordamiento de la ediciÃ³n de destino determina quÃ© sucede con los recursos que exceden los nuevos lÃ­mites. Utilice siempre el endpoint de Impacto del Downgrade para previsualizar los efectos antes de realizar cambios.

### AnÃ¡lisis de Impacto del Downgrade

Antes de cambiar la ediciÃ³n de un inquilino, utilice el endpoint de Impacto del Downgrade para previsualizar quÃ© recursos se desbordarÃ­an. La respuesta enumera cada funciÃ³n que excederÃ­a los lÃ­mites de la nueva ediciÃ³n, junto con el uso actual frente al nuevo lÃ­mite.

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

### ConversiÃ³n de Prueba (Trial)

Las suscripciones de prueba tienen una fecha de finalizaciÃ³n (TrialEndDate). Cuando una prueba se actualiza a un plan de pago, IsTrialConverted se establece en true y la suscripciÃ³n pasa al nuevo tipo. Si la prueba expira sin conversiÃ³n, ExpiryBehavior determina quÃ© sucede a continuaciÃ³n.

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

## RenovaciÃ³n â€” PatrÃ³n de Fila Nueva (B2)

Las renovaciones crean una NUEVA fila de TenantSubscription en lugar de sobrescribir el registro existente (patrÃ³n Stripe). La suscripciÃ³n antigua se marca como Expirada (IsActive=false), mientras se crea una nueva fila con Id fresco, StartDate=UtcNow, precios recalculados y detalles de promociÃ³n transferidos.

### Pista de AuditorÃ­a de Ingresos

Cada ciclo de facturaciÃ³n produce su propia fila inmutable en la base de datos con precios fijados al momento de la renovaciÃ³n. Esto permite informes financieros precisos: tendencias de MRR, anÃ¡lisis de cancelaciones por perÃ­odo y seguimiento de reembolsos por ciclo.

## Seguimiento de Caducidad de Promociones (A1)

Cuando se aplica una promociÃ³n con DurationDays > 0, el sistema calcula una marca temporal PromotionExpiresAt. En cada renovaciÃ³n, el manejador verifica si UtcNow > PromotionExpiresAt â€” si la promociÃ³n ha expirado, el descuento se elimina y NO se transfiere a la nueva fila de suscripciÃ³n.

## Concurrencia Optimista (E1)

Cada TenantSubscription tiene un ConcurrencyStamp (Guid) con [ConcurrencyCheck]. El sello se renueva en cada operaciÃ³n de escritura. Esto previene condiciones de carrera â€” por ejemplo, cancelaciÃ³n concurrente + trabajo de reconciliaciÃ³n â€” lanzando DbUpdateConcurrencyException en colisiones.

## ValidaciÃ³n de Entrada (G1)

Los 8 comandos de suscripciÃ³n tienen validadores FluentValidation dedicados. Los validadores usan ILocalizer para mensajes de error localizados (EN + AR). Reglas de negocio: no renovar como prueba, montos de reembolso positivos, lÃ­mites de longitud de texto.

## IntegraciÃ³n Entre MÃ³dulos (H1)

Los eventos del ciclo de vida de suscripciÃ³n publican eventos de dominio consumidos por el mÃ³dulo de Identidad. Al suspender una suscripciÃ³n, todos los administradores del inquilino se desactivan con DeactivationReason='SubscriptionSuspended'. Al reanudar, solo se reactivan los administradores desactivados por suspensiÃ³n.

> [!TIP]
> Tres razones de desactivaciÃ³n: 'Manual' (nunca se reactiva automÃ¡ticamente), 'SubscriptionSuspended' (se reactiva al reanudar), 'SubscriptionExpired' (se desactiva al expirar).

## Puntos de ConexiÃ³n API (Endpoints)

El controlador de Suscripciones proporciona 13 endpoints que cubren todo el ciclo de vida de la suscripciÃ³n:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | Listar todas las suscripciones (paginado, filtrable por estado/tipo/inquilino) | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | Obtener detalles de la suscripciÃ³n por ID | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | Crear una nueva suscripciÃ³n (asignar inquilino a ediciÃ³n con moneda/promo) | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | Mejorar a una ediciÃ³n superior (Upgrade) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | Bajar a una ediciÃ³n inferior (Downgrade) (verifica OverflowPolicy) | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | Previsualizar el impacto del downgrade antes de ejecutarlo | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | Suspender suscripciÃ³n (bloquear el acceso del inquilino) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | Reanudar una suscripciÃ³n suspendida | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | Cancelar suscripciÃ³n permanentemente | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | Renovar una suscripciÃ³n a punto de expirar | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | Obtener la suscripciÃ³n activa para un inquilino especÃ­fico | JWT | `subscriptions.view` |

---

## See Also

- [Resumen de Derechos](../../technical-docs/09-modules/entitlements)
- [Ediciones](../../technical-docs/09-modules/entitlements)
- [Sobreescritura de Funciones (Overrides)](../../technical-docs/09-modules/entitlements)

