---
title: "Per-Tenant Overrides"
description: "Customize feature values for individual tenants regardless of their subscribed plan, with full audit trails and optional expiration."
category: "commercial-modules"
order: 5
last_updated: "2026-03-02"
---

# Per-Tenant Overrides

Customize feature values for individual tenants regardless of their subscribed plan, with full audit trails and optional expiration.

Overrides are the escape hatch that makes your entitlements system flexible enough for the real world. Enterprise deals, promotional offers, beta testing, and regulatory exceptions all require the ability to customize features per-tenant without changing the underlying plan.

## Resolution Priority Chain

Overrides sit at the top of the resolution priority chain. When the system resolves a feature value for a tenant, an override always wins — regardless of what the edition or default value says.

**Flow Description:**

- 1. Tenant Override (Highest) ➔ 2. Active Subscription → Edition Features
- 2. Active Subscription → Edition Features ➔ 3. Add-on Subscriptions
- 3. Add-on Subscriptions ➔ 4. Feature Default Value (Lowest)

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub["2. Active Subscription → Edition Features"]
    addon["3. Add-on Subscriptions"]
    default["4. Feature Default Value (Lowest)"]
    override --> sub
    sub --> addon
    addon --> default
```

## Real-World Use Cases

### 🔑 Enterprise Custom Deals
A Fortune 500 client needs 10,000 users on a Pro plan that normally caps at 500. Set an override — no code changes, no custom builds.

### 🔑 Promotional Upgrades
Give a tenant Premium features for 30 days as a promotional offer. Set an expiring override that automatically reverts after the promotion period.

### 🔑 Beta Feature Access
Enable an experimental feature for select tenants before rolling it out to all plans. Override the feature for specific tenants during the beta.

### 🔑 Time-Limited Exceptions
Regulatory requirements may demand temporary feature access. Set an override with an expiration date — the system automatically reverts when it expires.

## Setting an Override

Overrides are set via a simple API call. Each override includes the feature, the custom value, an optional expiration date, and a reason for audit purposes.

<!-- Override Request Example -->
```json
POST /api/tenant-features/{tenantId}/override
{
  "featureId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "value": "500",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Enterprise deal: Extended storage"
}
```

## Audit Trail

Every override action is fully audited. The system tracks who set the override, when it was set, the previous value, and the reason provided.

| commercial.entOverrides.tblAuditH1 | commercial.entOverrides.tblAuditH2 | commercial.entOverrides.tblAuditH3 |
| --- | --- | --- |
| commercial.entOverrides.tblAuditR1C1 | commercial.entOverrides.tblAuditR1C2 | commercial.entOverrides.tblAuditR1C3 |
| commercial.entOverrides.tblAuditR2C1 | commercial.entOverrides.tblAuditR2C2 | commercial.entOverrides.tblAuditR2C3 |
| commercial.entOverrides.tblAuditR3C1 | commercial.entOverrides.tblAuditR3C2 | commercial.entOverrides.tblAuditR3C3 |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | Get resolved features for tenant | Public | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | Set feature override | Public | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | Remove override | Public | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | List all overrides for tenant | Public | `Features.View` |

> [!TIP]
> Overrides are the most powerful tool in your sales arsenal. They let your sales team close enterprise deals in minutes — not engineering sprints.

