# Entitlements Module Overview

The Entitlements module manages **editions, features, subscriptions, and billing** — the revenue engine of NEXORA.

---

## Core Concepts

| Concept | Description |
|---------|-------------|
| **Edition** | A plan/tier (e.g., Free, Starter, Pro, Enterprise) |
| **Feature** | A capability or quota (e.g., "Max Users", "API Access") |
| **EditionFeature** | Links features to editions with specific values |
| **Subscription** | A tenant's active plan (ties tenant → edition) |
| **Feature Override** | Per-tenant override of a feature value |
| **Quota Counter** | Tracks usage against quota features |

## Feature Resolution Chain

```
TenantFeatureOverride → EditionFeature → Feature.DefaultValue
```

| ValueType | Merge Rule (multi-subscription) |
|---|---|
| Boolean | OR — `true` wins |
| Numeric | MAX — highest wins, `-1` = unlimited |
| String | First subscription wins (Base > Trial > AddOn) |

## Billing Architecture

### Two-Tier System

| Tier | Flow | Provider |
|------|------|----------|
| **Tier 1** | Platform → Tenant | `IPaymentGateway` (Stripe/PayPal/Paymob/Manual) |
| **Tier 2** | Tenant → End-User | `IConnectedAccountService` (Stripe Connect) |

### Payment Provider Selection

Configured via `appsettings.json`:
```json
"Payment": { "Provider": "Stripe" }
```

The `IPaymentGatewayFactory` resolves the active provider at runtime.

## API Endpoints

| Endpoint | Purpose |
|----------|---------|
| `GET /api/editions` | List editions |
| `GET /api/features` | List features |
| `POST /api/subscriptions` | Create subscription |
| `GET /api/subscriptions/{id}` | Get subscription details |
| `POST /api/billing/checkout` | Create checkout session |
| `POST /api/billing/portal` | Create billing portal session |
| `POST /api/webhooks/stripe` | Stripe webhook handler |

## Background Jobs

| Job | Schedule | Purpose |
|-----|----------|---------|
| `SubscriptionReconciliationJob` | Daily 2 AM | Expire overdue subscriptions |
| `TrialNotificationJob` | Hosted service | Send trial expiry warnings |
| `DunningBackgroundJob` | Every 4 hours | Process overdue invoices |
| `UsageMeteringFlushJob` | Every 15 min | Flush usage counters to DB |
| `EditionRolloutJob` | Hosted service | Staged rollouts |
| `EntitlementsSoftDeleteCleanupJob` | Daily 3 AM | Cleanup soft-deleted records |

## Permissions

| Permission | Action |
|------------|--------|
| `editions.view` | View editions |
| `editions.create` | Create editions |
| `editions.update` | Update editions |
| `editions.delete` | Delete editions |
| `features.view` | View features |
| `features.manage` | Manage features |
| `subscriptions.view` | View subscriptions |
| `subscriptions.manage` | Manage subscriptions |
