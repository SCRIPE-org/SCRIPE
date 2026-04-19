---
title: "Feature Management"
description: "Define, categorize, and enforce Boolean, Numeric, and String features with automatic quota tracking and high-performance caching."
category: "commercial-modules"
order: 4
last_updated: "2026-03-02"
lang: "en"
slug: "commercial/entitlements-features"
health_score: 60
health_grade: "Good"
---

# Feature Management

Define, categorize, and enforce Boolean, Numeric, and String features with automatic quota tracking and high-performance caching.

Features are the atomic building blocks of your entitlements system. Every capability that can be toggled, limited, or configured per plan is defined as a Feature. The system supports three value types, automatic seeding, and real-time quota enforcement.

## Feature Value Types

Each feature has a specific value type that determines how it is evaluated, stored, and enforced across editions and overrides.

| commercial.entFeatures.tblTypeH1 | commercial.entFeatures.tblTypeH2 | commercial.entFeatures.tblTypeH3 | commercial.entFeatures.tblTypeH4 |
| --- | --- | --- | --- |
| commercial.entFeatures.tblTypeR1C1 | commercial.entFeatures.tblTypeR1C2 | commercial.entFeatures.tblTypeR1C3 | commercial.entFeatures.tblTypeR1C4 |
| commercial.entFeatures.tblTypeR2C1 | commercial.entFeatures.tblTypeR2C2 | commercial.entFeatures.tblTypeR2C3 | commercial.entFeatures.tblTypeR2C4 |
| commercial.entFeatures.tblTypeR3C1 | commercial.entFeatures.tblTypeR3C2 | commercial.entFeatures.tblTypeR3C3 | commercial.entFeatures.tblTypeR3C4 |

## System vs Custom Features

### lock System Features

Pre-seeded at application startup. Immutable and always present. Define the core capabilities of your platform (e.g., MaxUsers, ApiAccess).

### edit Custom Features

Created by administrators at runtime via the API. Perfect for module-specific features that evolve as your product grows.

## Automatic Quota Enforcement

Numeric features can have associated QuotaCounter entities that track real-time usage. When a command implements IRequireFeature for a numeric feature, the FeatureCheckBehavior pipeline automatically compares the current count against the allowed limit.

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## High-Performance Feature Caching

Resolved feature values are aggressively cached per-tenant to ensure zero-latency authorization checks. The cache is automatically invalidated whenever editions, subscriptions, or overrides change.

### zap Sub-Millisecond Lookups

Resolved features are cached in-memory per tenant. Pipeline checks complete in microseconds, not milliseconds.

### refresh-cw Automatic Invalidation

Any change to editions, subscriptions, or overrides immediately invalidates the affected tenant's feature cache.

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> System features are seeded automatically from your code on every application startup. This means your feature catalog stays perfectly synchronized with your actual codebase — no manual database management required.

---

## See Also

- [Editions & Plans](../../commercial-docs/19-modules/entitlements)
- [Per-Tenant Overrides](../../commercial-docs/19-modules/entitlements)
- [Entitlements Overview](../../commercial-docs/19-modules/entitlements)

