---
title: "Tenant Plans"
description: "B2B2C plan builder allowing tenants to create subscription plans for their end-users with feature bundling, pricing, and lifecycle management."
category: "modules"
order: 9
last_updated: "2026-04-18"
lang: "en"
slug: "modules/tenant-plans"
health_score: 100
health_grade: "Excellent"
---

# Tenant Plans

B2B2C plan builder allowing tenants to create subscription plans for their end-users with feature bundling, pricing, and lifecycle management.

Tenant Plans enable NEXORA's B2B2C model — the platform operator sells subscriptions to tenants (B2B), and those tenants can in turn create their own subscription plans for their end-users (B2C). This is the 'Tier 2' subscription system. Each tenant can define multiple plans with different features, pricing, and billing cycles.

## B2B2C Subscription Model

The standard NEXORA Entitlements module manages Tenant → Platform subscriptions (Tier 1). The Tenant Plans module adds Tier 2: User → Tenant subscriptions. This two-tier model enables SaaS resellers, multi-sided marketplaces, and platform operators who want to monetize their end-users.

```mermaid
graph TD
    A(["NEXORA Platform (Operator)"])
    B(["Tier 1: Editions → Tenants"])
    C["Tenant Admin"]
    D(["Tier 2: TenantPlans → Users"])
    E(["End Users (UserSubscription)"])
    A --> B
    B --> C
    C --> D
    D --> E
```

## TenantPlan Entity

A TenantPlan is created by a tenant admin and defines a subscription offering for their end-users. Plans are scoped to the creating tenant and are not visible to other tenants.

| Field | Type | Description |
| --- | --- | --- |
| Name | string(200) | Plan display name (e.g. 'Basic', 'Pro', 'Enterprise') |
| Description | string? | Human-readable plan description |
| Price | decimal(18,2) | Monthly or annual price |
| Currency | Currency | ISO currency code |
| BillingCycle | BillingCycle | Monthly | Yearly | Lifetime | Free |
| MaxUsers | int? | Max subscribers (-1 = unlimited) |
| TrialDays | int | Trial period length in days (0 = no trial) |
| IsActive | bool | Whether new subscribers can join this plan |
| TenantId | Guid | Owning tenant — rows are isolated per tenant |

## TenantPlanFeature Entity

Each TenantPlan can include a set of TenantPlanFeature records — key/value pairs that define what capabilities this plan provides to subscribers. These are free-form key/value strings defined by the tenant, not tied to the Entitlements feature catalog.

```json
// Example TenantPlanFeature records for a "Pro" plan
[
  { "Key": "maxProjects", "Value": "50" },
  { "Key": "apiAccess", "Value": "true" },
  { "Key": "supportLevel", "Value": "priority" },
  { "Key": "storageGb", "Value": "100" }
]
```

## Plan Lifecycle

Plans are activated by setting IsActive = true. Deactivated plans prevent new subscribers but do not cancel existing subscriptions. Plans can be updated at any time — changes do not retroactively affect existing subscribers.

## Tenant Context Required

The Tenant Plans module requires a valid tenant context. System admins (without an active tenant context) cannot access this page. The menu item is gated by RequiresTenantContext = true. System admins must use drill-down or impersonation to access tenant-level plan management.

> [!WARNING]
> The Tenant Plans module requires a valid tenant context. System admins (without an active tenant context) cannot access this page. The menu item is gated by RequiresTenantContext = true. System admins must use drill-down or impersonation to access tenant-level plan management.

## API Endpoints

The TenantPlansController exposes 5 endpoints. All require the tenant_plans.* permission and a valid TenantId in the JWT context:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenant-plans` | List plans for the current tenant (paginated) | JWT | `tenant_plans.view` |
| `GET` | `/api/v1/tenant-plans/{id}` | Get plan details including features | JWT | `tenant_plans.view` |
| `POST` | `/api/v1/tenant-plans` | Create a new tenant plan | JWT | `tenant_plans.create` |
| `PUT` | `/api/v1/tenant-plans/{id}` | Update plan metadata or features | JWT | `tenant_plans.update` |
| `DELETE` | `/api/v1/tenant-plans/{id}` | Soft-delete a plan | JWT | `tenant_plans.delete` |

## Permissions

Tenant Plans use the following permission constants: tenant_plans.view, tenant_plans.create, tenant_plans.update, tenant_plans.delete. These must be granted to the tenant admin's role to allow plan management.

| Permission | Action |
| --- | --- |
| tenant_plans.view | View plan list and details |
| tenant_plans.create | Create new plans |
| tenant_plans.update | Edit plan name, price, features |
| tenant_plans.delete | Soft-delete a plan |

---

## See Also

- [User Subscriptions](../../technical-docs/09-modules/entitlements)
- [Entitlements Overview](../../technical-docs/09-modules/entitlements)
- [Tenant Context Gate](../../technical-docs/03-features)

