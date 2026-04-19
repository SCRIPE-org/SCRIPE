---
title: "Editions & Plans"
description: "Define, manage, and version your SaaS product plans using NEXORA's powerful Editions engine."
category: "commercial-modules"
order: 2
last_updated: "2026-03-02"
lang: "en"
slug: "commercial/entitlements-editions"
health_score: 60
health_grade: "Good"
---

# Editions & Plans

Define, manage, and version your SaaS product plans using NEXORA's powerful Editions engine.

Editions are the building blocks of your SaaS pricing strategy. Each edition bundles a specific set of feature values (Boolean toggles, numeric limits, string configurations) into a named plan that can be assigned to tenants via subscriptions.

## What Are Editions?

An Edition is a named plan (e.g., 'Basic', 'Pro', 'Enterprise') that defines a specific combination of feature values. When a tenant subscribes to an edition, they automatically gain access to exactly the features that edition defines — not more, not less.

<!-- Edition Example: Pro Plan -->
```json
{
  "name": "Pro",
  "scope": "System",
  "isDefault": false,
  "overflowEditionId": "enterprise-id",
  "features": [
    { "feature": "MaxUsers",     "value": "50" },
    { "feature": "ApiAccess",    "value": "true" },
    { "feature": "StorageGB",    "value": "100" },
    { "feature": "CustomDomain", "value": "true" },
    { "feature": "Priority",     "value": "Standard" }
  ]
}
```

## System vs Retail Editions

| commercial.entEditions.tblScopeH1 | commercial.entEditions.tblScopeH2 | commercial.entEditions.tblScopeH3 |
| --- | --- | --- |
| commercial.entEditions.tblScopeR1C1 | commercial.entEditions.tblScopeR1C2 | commercial.entEditions.tblScopeR1C3 |
| commercial.entEditions.tblScopeR2C1 | commercial.entEditions.tblScopeR2C2 | commercial.entEditions.tblScopeR2C3 |

## Overflow Policies

When a tenant exceeds their edition's limits, the overflow policy determines the behavior. This creates natural upsell paths without breaking the user experience.

### arrow-up Suggest Upgrade

When limits are reached, the system returns an upgrade suggestion pointing to the overflow edition — creating a seamless upsell path.

### alert-triangle Hard Block

Strictly enforce the limit. Commands are rejected with a clear error message indicating the feature is at capacity for the current plan.

## Versioning & Rollouts

Edition versions allow you to modify plan features without disrupting existing subscribers. Create a new version with updated feature values, then choose your rollout strategy.

| commercial.entEditions.tblRollH1 | commercial.entEditions.tblRollH2 | commercial.entEditions.tblRollH3 |
| --- | --- | --- |
| commercial.entEditions.tblRollR1C1 | commercial.entEditions.tblRollR1C2 | commercial.entEditions.tblRollR1C3 |
| commercial.entEditions.tblRollR2C1 | commercial.entEditions.tblRollR2C2 | commercial.entEditions.tblRollR2C3 |
| commercial.entEditions.tblRollR3C1 | commercial.entEditions.tblRollR3C2 | commercial.entEditions.tblRollR3C3 |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/editions` | [List all editions] | Required | `Editions.View` |
| `POST` | `/api/editions` | [Create new edition] | Required | `Editions.Create` |
| `PUT` | `/api/editions/{id}` | [Update edition] | Required | `Editions.Update` |
| `DELETE` | `/api/editions/{id}` | [Delete edition] | Required | `Editions.Delete` |
| `POST` | `/api/editions/{id}/features` | [Set edition features] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions` | [Create edition version] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions/{vId}/apply` | [Apply version (rollout)] | Required | `Editions.Update` |

> [!TIP]
> Editions are never deleted from the database — they are soft-deleted to preserve subscription history and audit trails. Active subscriptions prevent edition deletion entirely.

---

## See Also

- [Entitlements Overview](../../commercial-docs/19-modules/entitlements)
- [Subscription Management](../../commercial-docs/19-modules/entitlements)
- [Commercial Licensing & ROI](../../commercial-docs/17-pricing)

