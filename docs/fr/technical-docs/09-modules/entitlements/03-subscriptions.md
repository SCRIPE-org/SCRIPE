# Abonnements

Liaison locataire-Ã©dition avec gestion complÃ¨te du cycle de vie, tarification multi-devises, promotions, essais, rÃ©trogradations (downgrades), comportement d'expiration et export analytique avancÃ©.

Les abonnements lient les locataires aux Ã©ditions (plans). Chaque locataire a un abonnement de base qui dÃ©termine son Ã©dition, et Ã©ventuellement des abonnements complÃ©mentaires pour des capacitÃ©s supplÃ©mentaires. Le systÃ¨me d'abonnement gÃ¨re l'ensemble du cycle de vie, de l'attribution au renouvellement, en passant par la rÃ©trogradation, la suspension et l'annulation â€” avec une tarification multi-devises intÃ©grÃ©e et un suivi des remises promotionnelles.

## EntitÃ© Abonnement

Une TenantSubscription (Abonnement Locataire) lie un locataire Ã  une Ã©dition avec un suivi du cycle de vie. Elle prend en charge plusieurs types et statuts d'abonnement pour une gestion complÃ¨te du cycle de vie.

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

## Cycle de vie des Statuts

Les abonnements passent par une sÃ©rie de statuts au cours de leur cycle de vie :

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

## Types d'Abonnements

Chaque abonnement a un type qui dÃ©termine son cycle de facturation et son comportement :

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## Comportement d'Expiration

Lorsqu'un abonnement expire, le paramÃ¨tre ExpiryBehavior dÃ©termine ce qui se passe ensuite :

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

## OpÃ©rations sur les Abonnements

Le module d'abonnement prend en charge un ensemble complet d'opÃ©rations de cycle de vie. Chaque opÃ©ration fait passer l'abonnement Ã  un nouvel Ã©tat avec un suivi d'audit complet.

### Attribuer un Abonnement

CrÃ©er un nouvel abonnement liant un locataire Ã  une Ã©dition. Si le locataire a dÃ©jÃ  un abonnement actif, le prÃ©cÃ©dent est automatiquement annulÃ©. Prend en charge les paramÃ¨tres optionnels de devise, code promo et comportement d'expiration.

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

### Mise Ã  niveau (Upgrade) & RÃ©trogradation (Downgrade)

Les locataires peuvent passer d'une Ã©dition Ã  l'autre. Les mises Ã  niveau s'appliquent immÃ©diatement et les fonctionnalitÃ©s de la nouvelle Ã©dition prennent effet sur-le-champ. Les rÃ©trogradations vÃ©rifient d'abord la OverflowPolicy pour gÃ©rer les ressources qui dÃ©passent les nouvelles limites.

> [!WARNING]
> Lors d'une rÃ©trogradation, la Politique de DÃ©passement (OverflowPolicy) de l'Ã©dition cible dÃ©termine ce qu'il advient des ressources qui dÃ©passent les nouvelles limites. Utilisez toujours l'endpoint d'Impact de RÃ©trogradation pour prÃ©visualiser les effets avant d'effectuer des changements.

### Analyse d'Impact de la RÃ©trogradation

Avant de modifier l'Ã©dition d'un locataire, utilisez l'endpoint d'Impact de RÃ©trogradation pour prÃ©visualiser quelles ressources seraient en dÃ©passement. La rÃ©ponse liste chaque fonctionnalitÃ© qui dÃ©passerait les limites de la nouvelle Ã©dition, ainsi que l'utilisation actuelle par rapport Ã  la nouvelle limite.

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

### Conversion d'Essai

Les abonnements d'essai ont une TrialEndDate (Date de fin d'essai). Lorsqu'un essai est mis Ã  niveau vers un plan payant, IsTrialConverted est dÃ©fini sur true et l'abonnement passe au nouveau type. Si l'essai expire sans conversion, ExpiryBehavior dÃ©termine ce qui se passe ensuite.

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

## Renouvellement â€” ModÃ¨le Nouvelle Ligne (B2)

Les renouvellements crÃ©ent une NOUVELLE ligne TenantSubscription au lieu d'Ã©craser l'enregistrement existant (modÃ¨le Stripe). L'ancien abonnement est marquÃ© ExpirÃ© (IsActive=false), tandis qu'une nouvelle ligne est crÃ©Ã©e avec un nouvel Id, StartDate=UtcNow, une tarification recalculÃ©e et les dÃ©tails promotionnels reportÃ©s.

### Piste d'Audit des Revenus

Chaque cycle de facturation produit sa propre ligne immuable en base de donnÃ©es avec une tarification figÃ©e au moment du renouvellement. Cela permet des rapports financiers prÃ©cis : tendances MRR, analyse du taux d'attrition par pÃ©riode et suivi des remboursements par cycle.

## Suivi d'Expiration des Promotions (A1)

Lorsqu'une promotion avec DurationDays > 0 est appliquÃ©e, le systÃ¨me calcule un horodatage PromotionExpiresAt. Ã€ chaque renouvellement, le gestionnaire vÃ©rifie si UtcNow > PromotionExpiresAt â€” si la promotion a expirÃ©, la remise est supprimÃ©e et NON reportÃ©e sur la nouvelle ligne d'abonnement.

## Concurrence Optimiste (E1)

Chaque TenantSubscription possÃ¨de un ConcurrencyStamp (Guid) avec [ConcurrencyCheck]. Le tampon est renouvelÃ© Ã  chaque opÃ©ration d'Ã©criture. Cela prÃ©vient les conditions de course â€” par exemple, une annulation concurrente + un travail de rapprochement â€” en levant une DbUpdateConcurrencyException en cas de collision.

## Validation des EntrÃ©es (G1)

Les 8 commandes d'abonnement disposent de validateurs FluentValidation dÃ©diÃ©s. Les validateurs utilisent ILocalizer pour des messages d'erreur localisÃ©s (EN + AR). RÃ¨gles mÃ©tier : pas de renouvellement en essai, montants de remboursement positifs, limites de longueur de texte.

## IntÃ©gration Inter-Modules (H1)

Les Ã©vÃ©nements du cycle de vie d'abonnement publient des Ã©vÃ©nements de domaine consommÃ©s par le module IdentitÃ©. Lors de la suspension d'un abonnement, tous les administrateurs du locataire sont dÃ©sactivÃ©s avec DeactivationReason='SubscriptionSuspended'. Ã€ la reprise, seuls les administrateurs dÃ©sactivÃ©s par suspension sont rÃ©activÃ©s.

> [!TIP]
> Trois raisons de dÃ©sactivation : 'Manuel' (jamais rÃ©activÃ© automatiquement), 'SubscriptionSuspended' (rÃ©activÃ© Ã  la reprise), 'SubscriptionExpired' (dÃ©sactivÃ© Ã  l'expiration).

## Points de terminaison API (Endpoints)

Le contrÃ´leur des Abonnements fournit 13 endpoints couvrant l'ensemble du cycle de vie de l'abonnement :

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | Lister tous les abonnements (paginÃ©, filtrable par statut/type/locataire) | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | Obtenir les dÃ©tails de l'abonnement par ID | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | CrÃ©er un nouvel abonnement (attribuer un locataire Ã  une Ã©dition avec devise/promo) | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | Mettre Ã  niveau vers une Ã©dition supÃ©rieure | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | RÃ©trograder vers une Ã©dition infÃ©rieure (vÃ©rifie la OverflowPolicy) | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | PrÃ©visualiser l'impact de la rÃ©trogradation avant exÃ©cution | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | Suspendre l'abonnement (bloquer l'accÃ¨s du locataire) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | Reprendre un abonnement suspendu | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | Annuler dÃ©finitivement l'abonnement | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | Renouveler un abonnement arrivant Ã  expiration | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | Obtenir l'abonnement actif pour un locataire spÃ©cifique | JWT | `subscriptions.view` |

---

## See Also

- [AperÃ§u des Droits (Entitlements)](../../technical-docs/09-modules/entitlements)
- [Ã‰ditions](../../technical-docs/09-modules/entitlements)
- [Surcharges de FonctionnalitÃ©s (Overrides)](../../technical-docs/09-modules/entitlements)

