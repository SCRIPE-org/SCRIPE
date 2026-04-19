---
title: "Entitlements Overview"
description: "A complete, enterprise-grade entitlements engine that transforms your platform into a differentiated SaaS product with editions, subscriptions, and per-tenant feature control."
category: "commercial-modules"
order: 1
last_updated: "2026-03-02"
---

# Entitlements Overview

A complete, enterprise-grade entitlements engine that transforms your platform into a differentiated SaaS product with editions, subscriptions, and per-tenant feature control.

Stop hardcoding plan checks into your codebase. NEXORA's Entitlements module provides a full-stack, API-level feature gating engine that automatically enforces what each tenant can and cannot do — based on their subscribed edition, active overrides, and real-time quota counters.

## Why Built-In Entitlements?

Most SaaS platforms bolt on feature flags as an afterthought. NEXORA integrates entitlements directly into the CQRS pipeline via the IRequireFeature interface, meaning every command can be automatically gated without a single line of custom middleware.

### 🔑 Editions (Plans)
Named feature bundles like Basic, Pro, Enterprise that define what each plan includes.

### 🔑 Subscription Lifecycle
Assign, upgrade, downgrade, suspend, and renew tenant subscriptions with full audit trails.

### 🔑 Feature Catalog
Boolean, Numeric, and String feature types with system-seeded defaults and custom extensibility.

### 🔑 Per-Tenant Overrides
Customize any feature value for individual tenants — perfect for enterprise deals or beta access.

### 🔑 Quota Enforcement
Numeric features with QuotaCounter entities are automatically enforced at the pipeline level.

### 🔑 Version & Rollout
Deploy edition changes via immediate, canary, or scheduled rollout strategies.

## How It Works

Every API command that implements IRequireFeature is intercepted by the FeatureCheckBehavior pipeline. The system resolves the tenant's effective feature values (overrides → edition → defaults) and either allows execution or returns a clear 'feature disabled' response.

**Flow Description:**

- API Request ➔ MediatR Pipeline
- MediatR Pipeline ➔ IRequireFeature Check
- IRequireFeature Check ➔ Resolve Tenant Features
- Resolve Tenant Features ➔ Execute ✓
- Resolve Tenant Features ➔ Feature Disabled ✗

```mermaid
graph LR
    req["API Request"]
    pipe["MediatR Pipeline"]
    check["IRequireFeature Check"]
    resolve["Resolve Tenant Features"]
    allow["Execute ✓"]
    deny["Feature Disabled ✗"]
    req --> pipe
    pipe --> check
    check --> resolve
    resolve --> allow
    resolve --> deny
```

## Resolution Priority

When the system resolves a feature value for a tenant, it checks sources in strict priority order. The first source that provides a value wins.

| commercial.entOverview.tblResH1 | commercial.entOverview.tblResH2 | commercial.entOverview.tblResH3 |
| --- | --- | --- |
| commercial.entOverview.tblResR1C1 | commercial.entOverview.tblResR1C2 | commercial.entOverview.tblResR1C3 |
| commercial.entOverview.tblResR2C1 | commercial.entOverview.tblResR2C2 | commercial.entOverview.tblResR2C3 |
| commercial.entOverview.tblResR3C1 | commercial.entOverview.tblResR3C2 | commercial.entOverview.tblResR3C3 |
| commercial.entOverview.tblResR4C1 | commercial.entOverview.tblResR4C2 | commercial.entOverview.tblResR4C3 |

## Business Value

| commercial.entOverview.tblValH1 | commercial.entOverview.tblValH2 | commercial.entOverview.tblValH3 |
| --- | --- | --- |
| commercial.entOverview.tblValR1C1 | commercial.entOverview.tblValR1C2 | commercial.entOverview.tblValR1C3 |
| commercial.entOverview.tblValR2C1 | commercial.entOverview.tblValR2C2 | commercial.entOverview.tblValR2C3 |
| commercial.entOverview.tblValR3C1 | commercial.entOverview.tblValR3C2 | commercial.entOverview.tblValR3C3 |
| commercial.entOverview.tblValR4C1 | commercial.entOverview.tblValR4C2 | commercial.entOverview.tblValR4C3 |
| commercial.entOverview.tblValR5C1 | commercial.entOverview.tblValR5C2 | commercial.entOverview.tblValR5C3 |

> [!TIP]
> The Entitlements module is fully integrated into the MediatR pipeline. Commands implementing IRequireFeature are automatically gated — your business logic stays clean and focused.

