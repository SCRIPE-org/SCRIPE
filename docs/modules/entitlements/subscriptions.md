# Subscription Lifecycle

The subscription system manages the complete lifecycle of tenant-to-edition bindings — from initial assignment through renewal, upgrade, downgrade, suspension, and cancellation.

## Subscription Entity

```
TenantSubscription
├── TenantId (Guid)
├── EditionId (Guid)
├── Type: Base | Trial | AddOn
├── Status: Active | Trialing | PastDue | Suspended | Canceled | Expired
├── StartDate, EndDate
├── TrialEndsAt, GracePeriodEndsAt
├── FallbackEditionId, FallbackBehavior
├── AutoRenew (bool)
└── StripeSubscriptionId (nullable — payment integration)
```

## 8 Lifecycle Handlers

| Handler | Command | Behavior |
|---------|---------|----------|
| **Assign** | `AssignEditionCommand` | Create new tenant subscription, trigger permission sync |
| **Change** | `ChangeEditionCommand` | Switch editions with downgrade pre-validation |
| **Renew** | `RenewSubscriptionCommand` | Extend subscription period |
| **Convert** | `ConvertTrialCommand` | Convert trial to paid subscription |
| **Suspend** | `SuspendSubscriptionCommand` | Temporarily suspend (cascades to children) |
| **Resume** | `ResumeSubscriptionCommand` | Reactivate (with auto-restore from downgrade) |
| **Cancel** | `CancelSubscriptionCommand` | Cancel (cascades to children) |
| **Revoke** | `RevokeSubscriptionCommand` | Force-revoke by system admin |

## Multi-Subscription Merge

A tenant can have multiple active subscriptions. Features merge using "take the best" logic:

| Feature Type | Merge Rule |
|-------------|-----------|
| Boolean | `OR` — if ANY subscription enables it → enabled |
| Numeric | `MAX` — take the highest limit |
| String | Trial > AddOn > Base (trial wins) |
| `-1` (unlimited) | Always wins (unlimited beats any number) |

## Background Jobs

### SubscriptionReconciliationJob
- Runs periodically to handle expired subscriptions
- Processes: `Trialing` where `TrialEndsAt < now`, `PastDue` where `GracePeriodEndsAt < now`
- Applies fallback behavior: Downgrade, Suspend, Block, or FreeEssentials

### Permission Sync Flow
When a subscription changes, `SubscriptionChangedEvent` triggers Identity's handler to:
1. Compute effective features from all active subscriptions
2. Sync `TenantPermission` rows based on enabled modules
3. BFS cascade to child tenants and their roles

## Downgrade Pre-Validation

Before changing to a lower edition, `DowngradeImpactValidator` checks:
- Current resource counts vs. target edition limits
- Reports all conflicts (excess admins, roles, sub-tenants)
- Available via `GET /api/v1/subscriptions/downgrade-impact`
