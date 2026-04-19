---
title: "[Tenant Plans]"
description: "[B2B2C plan builder enabling tenants to create subscription plans for their end-users with feature bundling, pricing, and lifecycle management.]"
category: "commercial-modules"
order: 21
last_updated: "2026-04-18"
lang: "en"
slug: "commercial/entitlements-tenant-plans"
health_score: 40
health_grade: "Needs Work"
---

# [Tenant Plans]

### 🏗️ [Visual Plan Builder]

[Tenant admins build subscription plans through a clean UI — no code required.]

### 🔑 [Feature Bundling]

[Attach unlimited key/value feature flags to each plan to control user capabilities.]

### 💰 [Flexible Pricing]

[Monthly, Yearly, Lifetime, and Free billing cycles with per-plan currency control.]

### 👥 [User Limits]

[Set maximum subscribers per plan or allow unlimited growth with -1 configuration.]

### ⏳ [Free Trials]

[Configure trial periods per plan — users get a trial before committing to a paid plan.]

### 🔒 [Tenant-Scoped]

[Plans are fully isolated per tenant — no visibility across tenants.]

## [What are Tenant Plans?]

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | NEXORA Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## [Plan Configuration]

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [Entitlements Overview](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)
- [[User Subscriptions]](../../commercial-docs/19-modules/entitlements)

