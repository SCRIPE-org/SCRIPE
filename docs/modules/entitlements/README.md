# Entitlements Module

The Entitlements module is the **commercial engine** of NEXORA. It manages editions (subscription plans), feature gating, subscription lifecycle, trials, quotas, and the retail/reseller model.

## Architecture

```
Entitlements/
├── Entitlements.Domain/
│   ├── Entities/         # Edition, Feature, TenantSubscription, etc.
│   ├── Interfaces/       # Repository contracts
│   └── Events/           # SubscriptionChangedEvent, etc.
├── Entitlements.Application/
│   ├── Commands/         # Edition, Feature, Subscription, Version handlers
│   ├── Queries/          # GetEditions, GetFeatures, GetSubscriptionStatus
│   ├── DTOs/
│   └── Abstractions/     # IFeatureCache, IOverflowPolicyExecutor
└── Entitlements.Infrastructure/
    ├── Services/         # FeatureChecker, FeatureCache, QuotaCounterService
    ├── Persistence/      # EF Core, repositories, seeders
    └── BackgroundJobs/   # SubscriptionReconciliationJob, EditionRolloutJob, TrialNotificationJob
```

## The 3-Layer Feature Model

```
┌──────────────────────────────────────────────────────┐
│ Layer 1: MODULE ACCESS (Boolean)                      │
│   Identity.Enabled, ERP.Enabled, Chat.Enabled         │
│   → Controls: entire module visibility + API access    │
├──────────────────────────────────────────────────────┤
│ Layer 2: FEATURE TOGGLES (Boolean/String)             │
│   ERP.Invoicing, ERP.AdvancedReporting                │
│   → Controls: granular sub-features within a module    │
├──────────────────────────────────────────────────────┤
│ Layer 3: QUOTAS & LIMITS (Numeric)                    │
│   Identity.MaxAdminsPerTenant, ERP.MaxInvoicesPerMonth │
│   → Controls: resource usage limits per tenant/pool    │
└──────────────────────────────────────────────────────┘
```

61 features are auto-seeded across Identity, Communication, and Entitlements modules.

## Core Components

### Editions
- **Plan definitions** mapping feature name → value
- **Edition scoping** — tenant admins see system + own retail editions
- **Iron Law** — child edition features ≤ parent edition features (enforced in `EditionConstraintValidator`)
- **Overflow policies** — Block, GracefulFreeze, SoftDeactivate

### Feature Overrides
- Per-tenant feature value overrides for custom deals
- Resolution order: TenantFeatureOverride → EditionFeature → Feature.DefaultValue

### Subscriptions (8 Lifecycle Handlers)
| Handler | Purpose |
|---------|---------|
| AssignEdition | Assign initial edition to tenant |
| ChangeEdition | Switch to different plan |
| RenewSubscription | Extend subscription period |
| ConvertTrial | Convert trial to paid |
| SuspendSubscription | Temporarily suspend |
| ResumeSubscription | Reactivate suspended (with auto-restore) |
| CancelSubscription | Cancel with cascade to children |
| RevokeSubscription | Force-revoke by system admin |

### Edition Versioning & Rollout
| Strategy | Behavior |
|----------|----------|
| Immediate | Apply now (emergency only) |
| AtRenewal | Apply on next subscription renewal |
| Scheduled | Apply at specific date/time |
| Staged | Canary rollout by percentage |

Version lifecycle: Draft → Pending → Rolling → Completed/Canceled

### Trial System
- **TrialSnapshot** — captures pre-trial resource counts
- **Trial abuse prevention** — trial-once-per-edition validation
- **6-stage notification timeline** — Welcome → Midpoint → 3DaysLeft → LastDay → Expired → ReEngagement
- **TrialNotificationJob** — daily background service (3 AM UTC)

### Pooled Quotas
- **QuotaCounter** entity with atomic reservation (no race conditions)
- **Dual checks** — per-tenant limit + pooled tree limit
- **AdminPoolMode** — shared (parent+children count), separate (children only), per_child (no pool)
- **QuotaCounterProvisioner** — provisions counters on edition assign/change

### Overflow & Downgrade
- **OverflowPolicyExecutor** — executes policies during downgrades
- **OverflowResourceDeactivator** — LIFO deactivation of excess resources
- **DowngradeImpactValidator** — pre-validates downgrade impact
- **Cascading child suspension** — parent suspend cascades to all descendants

## Domain Entities

| Entity | Purpose |
|--------|---------|
| `Feature` | Feature definition (name, type, module, default value) |
| `Edition` | Plan with overflow policy, versioning, retail scoping |
| `EditionFeatureValue` | Edition ↔ Feature value junction |
| `EditionVersion` | Version snapshot with rollout strategy |
| `TenantSubscription` | Tenant ↔ Edition binding with lifecycle status |
| `TenantFeatureOverride` | Per-tenant feature value override |
| `TrialSnapshot` | Pre-trial resource count snapshot |
| `TrialNotification` | De-duplicated trial notification records |
| `QuotaCounter` | Atomic usage counter (Used, Reserved, Max) |

## Domain Events

| Event | Trigger |
|-------|---------|
| `SubscriptionChangedEvent` | Edition assigned/changed — triggers tenant permission sync |
| `SubscriptionExpiredEvent` | Subscription expired (trial or paid) |
| `OverflowDetectedEvent` | Resource overflow detected during downgrade |
| `TenantPermissionsChangedEvent` | Permission sync completed |

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET/POST/PUT/DELETE | `/api/v1/editions` | Edition CRUD |
| PUT | `/api/v1/editions/{id}/features` | Set edition feature values |
| POST | `/api/v1/editions/{id}/features/apply` | Direct apply features |
| GET/POST | `/api/v1/editions/{id}/versions` | Version management |
| POST | `/api/v1/editions/{id}/versions/{vid}/publish` | Publish version |
| GET/POST/PUT/DELETE | `/api/v1/features` | Feature CRUD |
| GET/POST/PUT/DELETE | `/api/v1/feature-overrides` | Override CRUD |
| POST | `/api/v1/subscriptions/assign` | Assign edition |
| POST | `/api/v1/subscriptions/change` | Change edition |
| POST | `/api/v1/subscriptions/suspend` | Suspend |
| POST | `/api/v1/subscriptions/resume` | Resume |
| POST | `/api/v1/subscriptions/cancel` | Cancel |
| GET | `/api/v1/subscriptions/downgrade-impact` | Pre-validate downgrade |

## Integration with Identity

Entitlements connects to Identity through:
1. **`SubscriptionChangedEvent`** → Identity's handler syncs `TenantPermission` rows based on enabled modules
2. **`IFeatureChecker`** (Core interface) → `FeatureCheckBehavior` MediatR pipeline enforces feature gates
3. **`IQuotaCounterService`** (Core interface) → Identity's create/delete handlers fire `OnResourceCreated/DeletedAsync`

The modules **never** import from each other directly.

## Related Docs
- [Identity Module](../identity/README.md) — Permission and tenant management
- [Feature Analysis Plan](../../new_feature_analysis_plan.md) — Complete system analysis
