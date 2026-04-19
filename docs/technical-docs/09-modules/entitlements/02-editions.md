---
title: "Editions"
description: "Named subscription plans with feature bundles, overflow policies, versioning, and rollout strategies."
category: "modules"
order: 2
last_updated: "2026-03-02"
lang: "en"
slug: "modules/editions"
health_score: 90
health_grade: "Excellent"
---

# Editions

Named subscription plans with feature bundles, overflow policies, versioning, and rollout strategies.

Editions are named plans (e.g. Basic, Pro, Enterprise) that bundle feature values together. Each tenant subscribes to an edition, which determines their feature access. Editions support versioning with controlled rollout strategies for safe deployment of changes.

## Edition Entity

An Edition is a named plan that bundles feature values. System editions are created by platform admins; retail editions are created by reseller tenants for their child tenants.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Display name (e.g. 'Pro', 'Enterprise') |
| Description | string? | Human-readable description of the plan |
| IsSystemEdition | bool | true = created by platform admin, false = retail edition |
| CreatedByTenantId | Guid? | If retail edition, the tenant that created it |
| OverflowPolicy | enum | What happens on downgrade: Block, Warn, Allow |
| IsActive | bool | Whether the edition can be subscribed to |
| Price | decimal? | Optional pricing for display purposes |
| BillingCycle | string? | Monthly, Annual, Lifetime, Custom |
| MaxTenants | int? | Maximum tenants that can subscribe (-1 = unlimited) |
| SortOrder | int | Display order in edition list |
| CreatedAt | DateTime | When the edition was created |
| UpdatedAt | DateTime? | When the edition was last modified |

<!-- Edition Entity -->
```csharp
public class Edition : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsSystemEdition { get; set; } = true;
    public Guid? CreatedByTenantId { get; set; }
    public OverflowPolicy OverflowPolicy { get; set; } = OverflowPolicy.Warn;
    public bool IsActive { get; set; } = true;
    public decimal? Price { get; set; }
    public string? BillingCycle { get; set; }
    public int? MaxTenants { get; set; }
    public int SortOrder { get; set; }

    // Navigation properties
    public ICollection<EditionFeature> Features { get; set; } = [];
    public ICollection<EditionVersion> Versions { get; set; } = [];
    public ICollection<TenantSubscription> Subscriptions { get; set; } = [];
}
```

## System vs Retail Editions

NEXORA supports two types of editions: System editions created by platform admins visible to all tenants, and Retail editions created by reseller tenants for their child tenants only.

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> Tenant administrators only see system editions plus their own retail editions. During drill-down, the system admin sees only the drilled-down tenant's visible editions (system + that tenant's retail). This ensures edition isolation between reseller tenants.

## Overflow Policy

When a tenant downgrades to an edition with lower limits, their existing resources may exceed the new limits. The OverflowPolicy determines what happens:

| Policy | Behavior | When to Use |
| --- | --- | --- |
| Block | Prevents downgrade if any feature would overflow. Returns 409 Conflict with details. | Strict enforcement — tenant must clean up first |
| Warn | Allows the downgrade but logs a warning. Existing resources above the new limit continue to work, but new ones are blocked. | Soft enforcement — graceful transition period |
| Allow | Silently allows the downgrade. No restrictions on existing resources. | Lenient — existing resources are grandfathered |

<!-- OverflowPolicy Enum -->
```csharp
public enum OverflowPolicy
{
    /// <summary>Block downgrade if any resource exceeds the new limit</summary>
    Block = 0,
    
    /// <summary>Allow downgrade but warn; existing resources grandfathered</summary>
    Warn = 1,
    
    /// <summary>Silently allow downgrade; no enforcement on existing data</summary>
    Allow = 2,
}
```

## Edition Features

Each edition contains a set of EditionFeature records that map features to their values within that plan. Features not explicitly set in an edition fall back to the Feature.DefaultValue.

| Property | Type | Description |
| --- | --- | --- |
| EditionId | Guid | FK to the parent Edition |
| FeatureId | Guid | FK to the Feature being configured |
| Value | string | The feature value for this edition (interpreted by Feature.ValueType) |

<!-- EditionFeature Entity -->
```csharp
public class EditionFeature
{
    public Guid EditionId { get; set; }
    public Edition Edition { get; set; } = null!;
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Interpreted as: bool (Boolean), int (Numeric), or string (String)
}
```

> [!TIP]
> Features not explicitly set in an edition fall back to Feature.DefaultValue. You only need to configure features that differ from the global default.

## Edition Versions

Edition Versions provide a versioning and rollout system for feature changes. Instead of modifying features directly, admins can create a new version (snapshot), choose a rollout strategy, and publish it.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Version identifier |
| EditionId | Guid | FK to parent Edition |
| VersionNumber | int | Auto-incrementing version number (1, 2, 3...) |
| FeaturesSnapshot | JSON | Complete snapshot of all feature values at this version |
| ChangeNotes | string? | Description of what changed |
| RolloutStrategy | enum | How to deploy: Immediate, Gradual, Manual |
| Status | enum | Draft, Published, RolledBack |
| PublishedAt | DateTime? | When the version was published |
| PublishedBy | Guid? | Who published the version |
| CreatedAt | DateTime | When the version was created |

```mermaid
graph LR
    draft["Draft"]
    %% draft: Created, not applied
    pub["Published"]
    %% pub: Applied to subscribers
    rb["Rolled Back"]
    %% rb: Reverted to previous
    draft -->|"Publish"| pub
    pub -->|"Rollback"| rb
```

## Rollout Strategies

When publishing an edition version, admins choose how the changes are deployed to subscribed tenants:

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## Apply Now vs Save as Version

NEXORA provides two ways to update edition features, each suited for different scenarios:

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> Use 'Apply Now' for urgent fixes and small changes. Use 'Save as Version' for major plan updates that need staged rollout and audit trail.

## API Endpoints

The Editions controller exposes 11 endpoints for managing editions, their features, and version lifecycle:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | List all editions (paginated, filterable) | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | Get edition details by ID | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | Create a new edition | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | Update edition metadata | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | Soft-delete an edition | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | List features configured for this edition | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | Set/update features for this edition | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | Apply feature changes immediately (no versioning) | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | List all versions for this edition | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | Create a new draft version with feature snapshot | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | Publish a draft version with chosen rollout strategy | JWT | `editions.update` |

---

## See Also

- [Entitlements Overview](../../technical-docs/09-modules/entitlements)
- [Subscriptions](../../technical-docs/09-modules/entitlements)
- [Features](../../technical-docs/09-modules/entitlements)

