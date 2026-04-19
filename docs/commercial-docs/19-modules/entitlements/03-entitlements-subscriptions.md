---
title: "Subscription Management"
description: "Full lifecycle management for tenant subscriptions with multi-currency pricing, promotional discounts, upgrade/downgrade impact analysis, trials, expiry handling, and comprehensive analytics export."
category: "commercial-modules"
order: 3
last_updated: "2026-03-02"
lang: "en"
slug: "commercial/entitlements-subscriptions"
health_score: 60
health_grade: "Good"
---

# Subscription Management

Full lifecycle management for tenant subscriptions with multi-currency pricing, promotional discounts, upgrade/downgrade impact analysis, trials, expiry handling, and comprehensive analytics export.

Subscriptions are the bridge between tenants and editions. They define which plan a tenant is on, when it starts and expires, and how the system behaves when the subscription lifecycle changes. With built-in multi-currency pricing and promotional discount tracking, NEXORA provides everything you need for monetization.

## Subscription Lifecycle

Every subscription follows a well-defined state machine. The system automatically enforces valid transitions and emits domain events at each stage for audit and integration purposes.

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

## Subscription Types

| commercial.entSubscriptions.tblTypeH1 | commercial.entSubscriptions.tblTypeH2 | commercial.entSubscriptions.tblTypeH3 |
| --- | --- | --- |
| commercial.entSubscriptions.tblTypeR1C1 | commercial.entSubscriptions.tblTypeR1C2 | commercial.entSubscriptions.tblTypeR1C3 |
| commercial.entSubscriptions.tblTypeR2C1 | commercial.entSubscriptions.tblTypeR2C2 | commercial.entSubscriptions.tblTypeR2C3 |
| commercial.entSubscriptions.tblTypeR3C1 | commercial.entSubscriptions.tblTypeR3C2 | commercial.entSubscriptions.tblTypeR3C3 |

## Key Operations

### plus-circle Assign Subscription

Link a tenant to an edition with start date, duration, currency, optional promo code, and auto-renewal configuration.

### arrow-up Upgrade Plan

Move a tenant to a higher edition. New features are available immediately and the subscription period can be adjusted.

### arrow-down Downgrade Plan

Move to a lower edition. The system provides a full impact analysis showing which features will be lost before confirming.

### alert-triangle Impact Analysis

Before any downgrade, the API returns a detailed analysis of affected features and current usage — preventing surprise data loss.

## Expiry Behavior

| commercial.entSubscriptions.tblExpH1 | commercial.entSubscriptions.tblExpH2 | commercial.entSubscriptions.tblExpH3 |
| --- | --- | --- |
| commercial.entSubscriptions.tblExpR1C1 | commercial.entSubscriptions.tblExpR1C2 | commercial.entSubscriptions.tblExpR1C3 |
| commercial.entSubscriptions.tblExpR2C1 | commercial.entSubscriptions.tblExpR2C2 | commercial.entSubscriptions.tblExpR2C3 |
| commercial.entSubscriptions.tblExpR3C1 | commercial.entSubscriptions.tblExpR3C2 | commercial.entSubscriptions.tblExpR3C3 |

## Enterprise Subscription Management

### file-text Immutable Renewal Audit Trail

Renewals create NEW subscription rows instead of overwriting existing records. Each billing cycle preserves locked-in pricing for precise MRR trends, churn analysis, and financial audit compliance.

### clock Intelligent Promotion Expiry

Time-bound promotions are automatically tracked via PromotionExpiresAt. Expired promotions are stripped on renewal — new pricing takes effect seamlessly without admin intervention.

### shield Race-Condition Protection

Optimistic concurrency stamps on every subscription prevent mid-air collisions between parallel operations. Enterprise-grade data integrity without performance penalties.

### check-circle Pipeline-Level Validation

All 8 subscription commands are guarded by FluentValidation validators with fully localized error messages in English and Arabic. Invalid requests are rejected before business logic executes.

### link Cross-Module Admin Integration

Subscription lifecycle events automatically cascade to Identity management. When suspended, all tenant admins are deactivated. On resume, only subscription-suspended admins are reactivated.

## API Endpoints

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
> The downgrade impact analysis API is a powerful sales retention tool. Show customers exactly what they'll lose before they downgrade — creating natural retention moments.

---

## See Also

- [Editions & Plans](../../commercial-docs/19-modules/entitlements)
- [Entitlements Overview](../../commercial-docs/19-modules/entitlements)
- [Enterprise Multi-Tenancy](../../commercial-docs/12-enterprise)

