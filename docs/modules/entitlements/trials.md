# Trial System

The trial system allows tenants to try plans before committing, with comprehensive resource tracking, abuse prevention, and automated notifications.

## Trial Configuration (Per-Edition)

| Setting | Description |
|---------|-------------|
| `TrialDays` | Number of trial days (null = no trial available) |
| `TrialGraceDays` | Grace period after trial expires (default: 3) |
| `TrialAutoSubscribe` | Auto-charge if payment method exists |
| `TrialFallbackEditionId` | Plan to fall back to on expiry |
| `TrialFallbackBehavior` | Downgrade, Suspend, Block, or FreeEssentials |
| `TrialMaxPerTenant` | Max times a tenant can trial this edition |
| `TrialCooldownDays` | Days before re-trial after previous trial |
| `TrialRequiresPaymentMethod` | Require credit card before trial |

## Trial Lifecycle

```
Sign Up → Trialing → [Subscribe] → Active (seamless)
                   → [Expires]  → Grace Period → Fallback
```

## Trial Snapshot

When a trial starts, `TrialSnapshot` records the tenant's current resource counts:

```json
{
  "subscriptionId": "trial-xyz",
  "tenantId": "acme-corp",
  "snapshotAt": "2026-03-01T00:00:00Z",
  "resourceCounts": {
    "admins": 20,
    "roles": 5,
    "childTenants": 0,
    "chatChannels": 0
  }
}
```

On trial expiry, the reconciliation job compares current counts vs. snapshot vs. fallback limits to determine what needs to be cleaned up.

## Abuse Prevention

| Mechanism | How It Works |
|-----------|-------------|
| **Trial-once-per-edition** | Validated in both Assign and Change handlers |
| **Cooldown period** | `TrialCooldownDays` prevents rapid re-trial |
| **Payment required** | `TrialRequiresPaymentMethod` ensures serious users |
| **Max attempts** | `TrialMaxPerTenant` caps total trial count |

## 6-Stage Notification Timeline

| Stage | Timing | Content |
|-------|--------|---------|
| **Welcome** | Day 0 | Getting started guide |
| **Midpoint** | Day 7 | Feature highlights |
| **3DaysLeft** | Day 11 | Urgency reminder |
| **LastDay** | Day 13 | Last chance notification |
| **Expired** | Day 14 | Trial ended, subscribe CTA |
| **ReEngagement** | Day 47 | Discount offer (optional) |

Handled by `TrialNotificationJob` — runs daily at 3 AM UTC with de-duplication via unique `(SubscriptionId, Stage)` index.

## Auto-Restore on Subscribe

When a tenant subscribes after trial expiry:
1. System checks for resources tagged with `TrialExpiryTag`
2. Soft-deleted resources are restored from RecycleBin
3. Deactivated resources are reactivated
4. Feature cache is invalidated
5. Tenant is notified: "Welcome back! {count} resources restored."
