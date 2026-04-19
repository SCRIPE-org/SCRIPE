---
title: "Per-Tenant Overrides"
description: "Customize feature values for individual tenants regardless of their subscribed plan, with full audit trails and optional expiration."
category: "commercial-modules"
order: 5
last_updated: "2026-03-02"
lang: "en"
slug: "commercial/entitlements-overrides"
health_score: 75
health_grade: "Good"
---

# Per-Tenant Overrides

Customize feature values for individual tenants regardless of their subscribed plan, with full audit trails and optional expiration.

Overrides are the escape hatch that makes your entitlements system flexible enough for the real world. Enterprise deals, promotional offers, beta testing, and regulatory exceptions all require the ability to customize features per-tenant without changing the underlying plan.

## Resolution Priority Chain

Overrides sit at the top of the resolution priority chain. When the system resolves a feature value for a tenant, an override always wins — regardless of what the edition or default value says.

**Feature Resolution Priority**

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub{{"2. Active Subscription → Edition Features"}}
    addon(["3. Add-on Subscriptions"])
    default["4. Feature Default Value (Lowest)"]
    override -->|"Not set? →"| sub
    sub -->|"Not set? →"| addon
    addon -->|"Not set? →"| default
```

## Real-World Use Cases

### briefcase Enterprise Custom Deals

A Fortune 500 client needs 10,000 users on a Pro plan that normally caps at 500. Set an override — no code changes, no custom builds.

### gift Promotional Upgrades

Give a tenant Premium features for 30 days as a promotional offer. Set an expiring override that automatically reverts after the promotion period.

### code Beta Feature Access

Enable an experimental feature for select tenants before rolling it out to all plans. Override the feature for specific tenants during the beta.

### clock Time-Limited Exceptions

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
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | [Get resolved features for tenant] | Required | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | [Set feature override] | Required | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | [Remove override] | Required | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | [List all overrides for tenant] | Required | `Features.View` |

> [!TIP]
> Overrides are the most powerful tool in your sales arsenal. They let your sales team close enterprise deals in minutes — not engineering sprints.

---

## See Also

- [Feature Management](../../commercial-docs/19-modules/entitlements)
- [Subscription Management](../../commercial-docs/19-modules/entitlements)
- [Entitlements Overview](../../commercial-docs/19-modules/entitlements)

