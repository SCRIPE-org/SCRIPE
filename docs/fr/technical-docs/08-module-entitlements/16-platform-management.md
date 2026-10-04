# Gestion de la Plateforme et Quotas

Compteurs de quotas sécurisés pour la concurrence, instantanés de ressources d'essai et grand livre hors-Connect.

Platform Management covers the operational infrastructure that keeps SCRIPE's multi-tenant platform numerically consistent: quota counters that prevent resource over-provisioning, trial snapshots that enable accurate downgrade enforcement, and the commission ledger that tracks platform revenue from non-Stripe-Connect payment gateways.

## Gestion de la Plateforme et Quotas — What Is Platform Management?

Platform Management is the collection of domain entities responsible for enforcing tenant resource limits (quotas), capturing resource state at trial start, and tracking platform commissions from PayPal and Paymob gateway payments. These components work together to ensure billing integrity and fair resource allocation across the multi-tenant hierarchy.

## Gestion de la Plateforme et Quotas — QuotaCounter Entity

QuotaCounter tracks resource usage per tenant with optional pooled enforcement. One row exists per tenant per resource type (admin, role, subtenant, usergroup). The reservation pattern prevents race conditions under concurrent creation requests.

| Field | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant this counter belongs to. |
| ResourceType | string (max 50) | Resource being tracked: "admin", "role", "subtenant", "usergroup". |
| Used | int | Number of confirmed resources (actual count after commit). |
| Reserved | int | Number of in-flight reservations (being created but not yet committed). |
| Max | int | Maximum allowed for this tenant. -1 = unlimited. |
| PoolRootTenantId | Guid? | Links to the root tenant of a pooled quota. Null = no pooling (per-tenant limit only). When set, the SUM of (Used + Reserved) across all counters sharing this root must not exceed PoolMax. |
| PoolMax | int | Maximum for the entire pool. Only meaningful on the root counter row. -1 = unlimited. |

## Gestion de la Plateforme et Quotas — Atomic Reservation Pattern

The reservation pattern is a three-phase protocol that prevents quota over-provisioning even under high concurrency.

```mermaid
graph TD
    A(["TryReserveSlotAsync — increment Reserved"])
    B["Create resource (e.g. new Admin)"]
    C(["Commit — increment Used, decrement Reserved"])
    D{{"Release on failure — decrement Reserved"}}
    A --> B
    B -->|"success"| C
    B -->|"failure"| D
```

> [!NOTE]
> TryReserveSlotAsync uses a database-level atomic increment of Reserved. On failure (e.g. database exception), the strategy is fail-open to preserve availability — the reservation is released and the creation is allowed with a warning logged. This matches the quota enforcement philosophy: approximate limits are preferable to service unavailability.

## Gestion de la Plateforme et Quotas — Quota Enforcement Modes

QuotaCounter supports two enforcement modes controlled by PoolRootTenantId. Per-tenant enforcement is the default; pooled enforcement enables resource sharing across a tenant hierarchy (e.g. a parent tenant that allocates admins across its sub-tenants).

| Mode | Enforcement |
| --- | --- |
| Per-Tenant (PoolRootTenantId = null) | Each tenant is enforced independently: (Used + Reserved) < Max. |
| Pooled (PoolRootTenantId set) | SUM(Used + Reserved) across all rows sharing the same PoolRootTenantId must not exceed PoolMax (stored on the root's counter row). |

## Gestion de la Plateforme et Quotas — TrialSnapshot Entity

A TrialSnapshot captures the resource counts (admin, role, sub-tenant, user-group) at the exact moment a trial subscription begins. At trial expiry, the system compares current counts against the snapshot to determine if the tenant provisioned resources beyond the base edition's limits during the trial period.

| Field | Type | Description |
| --- | --- | --- |
| SubscriptionId | Guid | FK to the TenantSubscription this snapshot belongs to. |
| TenantId | Guid | The tenant this snapshot is for. |
| AdminCount | int | Number of admins at trial start. |
| RoleCount | int | Number of roles at trial start. |
| SubTenantCount | int | Number of sub-tenants at trial start. |
| UserGroupCount | int | Number of user groups at trial start. |
| CapturedAt | DateTime | UTC timestamp when the snapshot was captured. |

> [!TIP]
> TrialSnapshot enables the trial downgrade safety check: if AdminCount grew from 2 (snapshot) to 8 (current) and the post-trial edition allows only 5, the system can trigger the OverflowPolicy action (Freeze or Notify) before activating the downgraded subscription.

## Gestion de la Plateforme et Quotas — CommissionLedgerEntry Entity

CommissionLedgerEntry records commissions from non-Connect gateway payments (PayPal, Paymob). For Stripe Connect payments, commissions are collected instantly via application_fee_amount — this entity is only for post-billing gateway flows that require deferred commission collection.

| Field | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant whose user made the payment. |
| UserSubscriptionId | Guid | The UserSubscription that generated this commission. |
| PaymentTransactionId | Guid? | FK to the PaymentTransaction for this user payment. |
| CommissionInvoiceId | Guid? | FK to CommissionInvoice once invoiced. Null while Unbilled. |
| Gateway | PaymentGatewayType | Which gateway processed the payment (PayPal or Paymob). Not used for Stripe Connect — those use application_fee_amount directly. |
| GatewayTransactionId | string (max 255) | Gateway-specific transaction ID for reconciliation and deduplication. |
| GrossAmount | decimal (18,2) | Full amount paid by the user (arrived in the tenant's account). |
| CommissionRate | decimal (5,4) | Commission rate applied at the time of payment (e.g. 0.10 = 10%). |
| CommissionAmount | decimal (18,2) | Platform commission = GrossAmount × CommissionRate. |
| Currency | Currency enum | ISO 4217 currency code. Should match the tenant's billing currency. |
| Status | CommissionLedgerStatus | Lifecycle: Unbilled → Invoiced → Paid / Waived / WriteOff. |
| Notes | string? (max 1000) | Admin notes — used when waiving or writing off a commission. |

## Gestion de la Plateforme et Quotas — Revenue Analytics Integration

The commission ledger feeds directly into the Revenue Analytics module for platform-wide financial reporting.

| Metric | Source |
| --- | --- |
| Total commission collected | SUM(CommissionLedgerEntry.CommissionAmount) WHERE Status = Paid |
| Unbilled commission exposure | SUM(CommissionLedgerEntry.CommissionAmount) WHERE Status = Unbilled |
| Tenant payout totals | TenantStripeAccount.TotalPayoutsAmount |
| Trial resource usage | TrialSnapshot compared to current QuotaCounter.Used at expiry |

## Gestion de la Plateforme et Quotas — API Endpoints

Platform management endpoints are restricted to super-admin roles. Quota data is read-only for standard platform admins.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/platform/quotas` | Lister tous les compteurs de quotas (filtres locataire et type de ressource) | JWT | `platform.view` |
| `GET` | `/api/v1/platform/quotas/{tenantId}/{resourceType}` | Obtenir le compteur de quota pour un locataire et un type de ressource | JWT | `platform.view` |
| `POST` | `/api/v1/platform/quotas/reset` | Réinitialiser un compteur de quota à zéro ou à une valeur de base | JWT | `platform.manage` |
| `GET` | `/api/v1/platform/trial-snapshots/{subscriptionId}` | Récupérer l'instantané des ressources pris au début de l'essai | JWT | `platform.view` |
| `GET` | `/api/v1/platform/commission-ledger` | Lister les écritures de commission (filtres locataire, passerelle, statut) | JWT | `platform.view` |
| `PUT` | `/api/v1/platform/commission-ledger/{id}/waive` | Annuler une écriture du grand livre de commissions avec note administrative | JWT | `platform.manage` |
| `GET` | `/api/v1/platform/dashboard` | Consulter les indicateurs clés du tableau de bord de la plateforme | JWT | `platform.view` |

---

## See Also

- [Stripe Connect et Répartition des Paiements](../../technical-docs/08-module-entitlements)
- [Abonnements](../../technical-docs/08-module-entitlements)
- [Moteur d'Analytique des Revenus](../../technical-docs/08-module-entitlements)
- [Aperçu des Droits (Entitlements)](../../technical-docs/08-module-entitlements)

