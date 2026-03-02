# 🔬 NEXORA Edition & Feature Toggle System — Complete Analysis

> This is a **pure analysis** — not a plan. It examines every scenario, every edge case, every quota type, and applies the concept concretely to the existing Identity module so you can see exactly what this system IS, what it controls, and how every piece fits together. Roadmap effort estimates (e.g. "1 day", "2 days") are rough sizing only — not a committed implementation schedule.

## 🟢 Implementation Status (as of March 2026)

| Layer | Status | Details |
|-------|--------|---------|
| **Layer 1: Module Access** | ✅ Implemented | 61 features seeded, `IRequireFeature` pipeline enforces module-level toggles |
| **Layer 2: Feature Toggle Controls** | ✅ Implemented | 34 commands/queries + 8 handler-level checks = 42 enforcement points |
| **Layer 3: Quota/Limit Controls** | ✅ Implemented | `TenantQuotaService` enforces 5 quota types, all feature names corrected, serializable transactions for race conditions |
| **Layer 4: Bundles** | ❌ Removed | Analyzed but NOT implemented — 3-layer model covers all requirements |
| **Editions CRUD** | ✅ Implemented | Full CRUD for Editions, Features, EditionFeatureValues + frontend UI |
| **Edition Scoping** | ✅ Implemented | Tenant-aware edition listing: tenant admins see system + own retail editions via `ICurrentUser` scoping in `GetEditionsQueryHandler` |
| **Feature Overrides** | ✅ Implemented | Per-tenant feature value overrides with host panel UI + frontend |
| **Feature Seeder** | ✅ Implemented | 61 features auto-seeded across Identity, Communication, Entitlements modules |
| **FeatureCheckBehavior** | ✅ Implemented | MediatR pipeline, localized error messages (en/ar) |
| **Subscription Lifecycle** | ✅ Implemented | 8 handlers (Assign, Change, Renew, Convert, Suspend, Resume, Cancel, Revoke) + ReconciliationJob |
| **Trial Snapshots** | ✅ Implemented | `TrialSnapshot` entity captures resource counts at trial start via `ITenantResourceCountProvider` |
| **Trial Abuse Prevention** | ✅ Implemented | Trial-once-per-edition validation in both Assign and Change handlers |
| **Downgrade/Overflow Detection** | ✅ Implemented | `OverflowDetectedEvent` published on trial expiry fallback, resources grandfathered |
| **Auto-Restore on Subscribe** | ✅ Implemented | `RestoreFromDowngradeAsync` in ResumeSubscription handler |
| **Subscription Merge Logic** | ✅ Implemented | `FeatureChecker.MergeSubscriptionFeatures` — Boolean=OR, Numeric=MAX |
| **Domain Events** | ✅ Implemented | `SubscriptionChangedEvent`, `SubscriptionExpiredEvent`, `OverflowDetectedEvent`, `TenantPermissionsChangedEvent` |
| **EditionConstraintValidator** | ✅ Implemented | Iron Law: child ≤ parent for all feature types |
| **Frontend Integration** | ✅ Implemented | Editions, Features, Overrides fully integrated. Subscriptions fully integrated with all 8 lifecycle actions (Assign, Change, Suspend, Resume, Cancel, Convert, Revoke, Resync) |
| **Pooled Quotas & Counter Infrastructure** | ✅ Implemented | `QuotaCounter` entity + `IQuotaCounterRepository` (atomic reservation) + `IQuotaCounterService` (Core abstraction) + `QuotaCounterService` (Entitlements real impl) + `NoOpQuotaCounterService` (Core default). Dual per-tenant + pooled checks. All 5 create handlers and 4 delete handlers fire `OnResourceCreated/DeletedAsync` callbacks. |
| **Cached Quota Dashboard** | ✅ Implemented | `TenantQuotaService.GetQuotaStatusAsync` returns pooled fields (`PooledAdminsUsed/Max`, `PooledRolesUsed/Max`, etc.) with 30-second `IMemoryCache` TTL. Cache invalidated on create/delete. |
| **Hierarchy Controls** | ✅ Implemented | `Tenancy.MaxDepth` enforced in `CreateTenantCommandHandler`, `Tenancy.RetailerEditions` gate in `CreateEditionCommandHandler` with auto-`CreatedByTenantId` scoping |
| **Downgrade Pre-Validation** | ✅ Implemented | `DowngradeImpactValidator` compares tenant resource counts vs target edition limits; enforced in `ChangeEditionCommandHandler`; `GET /subscription/downgrade-impact` API endpoint |
| **Retail Model** | ✅ Implemented | Iron Law enforced at edition creation (child ≤ parent), `Tenancy.MaxRetailEditions` quota enforced, feature seeded across all tiers |
| **Cascading Child Suspension** | ✅ Implemented | Parent suspend/cancel cascades to ALL descendant tenants. Resume only reactivates children with `ParentSuspended` or `ParentCanceled` type (safety guard for independently suspended children) |
| **Redis Distributed Cache** | ✅ Implemented | Hybrid L1/L2 caching: `ICacheService` with `MemoryCacheService` (L1) + `RedisCacheService` (L2), toggled via `Cache:Mode` in appsettings.json. `FeatureCache`/`AdminPermissionCache` use `IMemoryCache` as L1 — seamless with Redis L2. |
| **AdminPoolMode** | ✅ Implemented | 3 features seeded: `Identity.AdminPoolMode` (String: shared/separate/per_child), `Identity.TotalAdminPool` (Numeric), `Identity.TotalTenantPool` (Numeric). Configured per-tier: Free/Standard=per_child/0/0, Enterprise=shared/20000/1000. |
| **Pooled Quotas Provisioner** | ✅ Implemented | `IQuotaCounterProvisioner` + `QuotaCounterProvisioner` (179 lines) with AdminPoolMode logic. Wired into `AssignEditionCommandHandler`, `ChangeEditionCommandHandler`, and `SubscriptionReconciliationJob` (fallback path). Feature names matched exactly to `FeatureSeeder.cs`. |
| **Trial Notification Timeline** | ✅ Implemented | `TrialNotification` entity + `ITrialNotificationRepository` + `TrialNotificationJob` (BackgroundService, daily 3AM UTC). 6-stage pipeline: Welcome(Day 0), Midpoint(Day 7), 3DaysLeft(Day 11), LastDay(Day 13), Expired(Day 14), ReEngagement(Day 47). De-duplication via unique `(SubscriptionId, Stage)` index. Uses `IEmailSender.SendTemplatedEmailAsync`. Localized EN+AR (33 keys). |
| **Overflow Policy Auto-Execution** | ✅ Implemented | `OverflowPolicy` enum (Block/GracefulFreeze/SoftDeactivate) on `Edition` entity. `IOverflowPolicyExecutor` + `OverflowPolicyExecutor` execute policies during downgrades. `IOverflowResourceDeactivator` + `OverflowResourceDeactivator` (Identity module) handles LIFO deactivation of excess admins/roles/user groups. `ChangeEditionCommandHandler` now uses executor instead of blocking. Frontend: Select dropdown in Edition detail with per-policy hints. Localized EN+AR. |
| **Edition Versioning & Rollout** | ✅ Implemented | `EditionVersion` entity with feature snapshot JSON. 4 rollout strategies: `Immediate` (apply now), `AtRenewal` (on subscription renewal), `Scheduled` (at date/time), `Staged` (canary %). 5 statuses: Draft→Pending→Rolling→Completed/Canceled. `EditionRolloutJob` background service (5-min interval) processes scheduled rollouts. 4 API endpoints (GET/CREATE/PUBLISH/CANCEL versions). Frontend: `VersionsTab.tsx` version history with create/publish/cancel actions. Localized EN+AR. Migration: `EditionVersions` table. |
| **AdminPoolMode Select UI** | ✅ Implemented | `FeatureControl` component in `EditionDetailView` now renders a `Select` dropdown for known enum features (e.g. `Identity.AdminPoolMode` → shared/separate/per_child) instead of a plain text input. Extensible via `ENUM_FEATURE_OPTIONS` map. |

---

## Chapter 1: The Concept — Applied to Your Existing Identity Module

Let's forget abstractions. Let's look at what NEXORA has **right now** and see exactly how Editions would change the real-world experience.

### Your Current Identity Module Has These Controllable Resources

| Resource | Where It Lives Today | Current Limit Mechanism |
|----------|---------------------|------------------------|
| Admins per tenant | [Admin](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Admin.cs#9-115) entity, filtered by `TenantId` | `TenantSettings.MaxAdmins` (hardcoded per tenant) |
| Roles per tenant | [Role](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Role.cs#8-67) entity, filtered by `TenantId` | `TenantSettings.MaxRoles` (hardcoded per tenant) |
| Sub-tenants per tenant | [Tenant](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Tenant.cs#9-41) entity, filtered by `ParentTenantId` | `TenantSettings.MaxSubTenants` (hardcoded per tenant) |
| Permissions available | [TenantPermission](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/TenantPermission.cs#12-33) junction table | Manually selected at tenant creation |
| Audit log retention | `TenantSettings.AuditRetentionDays` | Hardcoded per tenant |
| Password policies | `TenantSettings.PasswordMinLength`, etc. | Hardcoded per tenant |
| 2FA requirement | `TenantSettings.Require2FA` | Hardcoded per tenant |
| User groups | `UserGroup` entity | No limit currently |
| Menu customization | `TenantMenuOverride`, `RoleMenuItem` | Available to all |

### What's Wrong With This Today?

When you create a tenant, you manually set `MaxAdmins = 50`, `MaxRoles = 10`, `MaxSubTenants = 5`. Then you manually pick 60 permissions. Then you set `AuditRetentionDays = 90`.

**Problem 1**: If you have 500 tenants on the same "Basic" plan and you want to change `MaxAdmins` from 50 to 100 for all of them, you have to update 500 [TenantSettings](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/TenantSettings.cs#9-110) rows manually.

**Problem 2**: If you build a new "Chat" module tomorrow with 8 new permissions and you want all "Pro" tenants to get it, you have to find every "Pro" tenant and add 8 [TenantPermission](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/TenantPermission.cs#12-33) rows to each one.

**Problem 3**: You have no way to say "This tenant can create sub-tenants that can also create sub-sub-tenants, but only 2 levels deep." There's no hierarchy depth control.

**Problem 4**: You have no way to say "This tenant bought 20,000 admin slots total — they can distribute those across their sub-tenants however they want." There's no pooled quotas.

### How Editions Fix Every Single One of These

With Editions, you define **one** plan called "Basic":

```
Edition: "Basic"
├── Identity.MaxAdminsPerTenant = 50
├── Identity.MaxRolesPerTenant = 10
├── Identity.MaxSubTenants = 5
├── Identity.MaxHierarchyDepth = 1
├── Identity.AuditRetentionDays = 30
├── Identity.Require2FA = false
├── Identity.CanRetail = false
├── Chat.Enabled = false
├── ERP.Enabled = true
└── ERP.MaxInvoicesPerMonth = 500
```

Now when you create 500 tenants on "Basic", you just select the Edition. All settings are inherited.  
**When you want to change `MaxAdminsPerTenant` from 50 to 100 for all Basic tenants?**  
One update to the Edition definition. Rollout is controlled via **Edition Versioning + Rollout Policy** (see Chapter 29B): Immediate (emergency only), AtRenewal (safe default), Staged (canary %), or Scheduled (future date). An **Impact Report** is generated before publish showing affected tenants and any reconciliation needed.

---

## Chapter 2: The Four Layers of Control

The Edition system introduces **four distinct layers** of what can be controlled. Understanding these layers is the key to understanding the whole system.

### Layer 1: Module Access (Boolean Features)

These are simple on/off switches that control whether an entire module is available.

```
┌─────────────────────────────────────────────────────────┐
│  "Can this tenant USE this module at all?"               │
│                                                          │
│  Identity.Enabled     = true   (always true, core)      │
│  ERP.Enabled          = true                             │
│  Chat.Enabled         = false  ← Module completely hidden│
│  AdvancedReports.Enabled = false                         │
│  HR.Enabled           = true                             │
└─────────────────────────────────────────────────────────┘
```

**What happens when `Chat.Enabled = false`?**
- Backend: Any API call to a Chat endpoint → `403 Feature Not Available`
- Frontend: The Chat menu item disappears from the sidebar
- Permissions: All `chat.*` permissions are invisible when creating roles

### Layer 2: Feature-Level Controls (Granular Boolean/String Features)

Within an enabled module, you can control specific sub-features.

```
┌─────────────────────────────────────────────────────────┐
│  ERP Module (Enabled = true)                             │
│                                                          │
│  ERP.Invoicing         = true                            │
│  ERP.Purchasing        = true                            │
│  ERP.AdvancedReporting = false  ← Sub-feature disabled   │
│  ERP.BulkImport        = false                           │
│  ERP.APIAccess         = true                            │
│  ERP.ExportFormat      = "csv"  ← String value           │
│                          (basic gets csv, pro gets all)   │
└─────────────────────────────────────────────────────────┘
```

**What happens when `ERP.AdvancedReporting = false`?**  
The tenant can use ERP normally, but the "Advanced Reports" tab doesn't appear. The specific permissions `erp_reports.advanced_view` and `erp_reports.advanced_export` are invisible.

### Layer 3: Quota/Limit Controls (Numeric Features)

These are numeric values that enforce usage limits.

```
┌─────────────────────────────────────────────────────────────────┐
│  QUOTA TYPES (all numeric, all per-edition)                      │
│                                                                  │
│  ┌─── PER-TENANT LIMITS ───────────────────────────────────┐    │
│  │ Identity.MaxAdminsPerTenant        = 50                  │    │
│  │ Identity.MaxRolesPerTenant         = 10                  │    │
│  │ Identity.MaxUserGroupsPerTenant    = 5                   │    │
│  │ Identity.MaxDirectChildTenants     = 10                  │    │
│  │ ERP.MaxInvoicesPerMonth            = 500                 │    │
│  │ Chat.MaxChannelsPerTenant          = 20                  │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─── POOLED / TOTAL LIMITS (across tenant + all children) ─┐   │
│  │ Identity.TotalAdminPool            = 20000               │    │
│  │ Identity.TotalTenantPool           = 1000                │    │
│  │ Audit.TotalExportQuota             = 200000              │    │
│  │ ERP.TotalOrdersPool                = 1000000             │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Layer 4: ~~Bundle / Package Controls~~ (REMOVED — Not Implemented)

> **⚠️ DESIGN DECISION**: After analysis, Permission Bundles were **not implemented**. The 3-layer model above (Module Access + Feature Controls + Quota Controls) fully covers all requirements without the additional complexity of bundles. Permissions are managed independently via TenantPermission and the role system. Features and quotas are managed via Editions. This dual-gate approach (Permission + Feature) is already enforced at the command/query level.

```
┌─── HIERARCHY CONTROLS ──────────────────────────────────┐
│  │ Identity.MaxHierarchyDepth         = 3                   │    │
│  │ Identity.CanRetail                 = true                │    │
│  │ Identity.CanCreateCustomPlans      = true                │    │
│  │ Identity.MaxRetailEditions         = 5                   │    │
└──────────────────────────────────────────────────────────┘    │
                                                                │
┌─── CONFIGURATION LIMITS ────────────────────────────────┐    │
│  │ Identity.AuditRetentionDays        = 90                  │    │
│  │ Identity.PasswordMinLength         = 8                   │    │
│  │ Identity.SessionTimeoutMinutes     = 30                  │    │
│  │ Storage.MaxFileUploadMB            = 25                  │    │
│  │ API.RateLimitPerMinute             = 100                 │    │
└──────────────────────────────────────────────────────────┘    │
                                                                │
SPECIAL VALUE: -1 = UNLIMITED (no limit enforced)               │
└──────────────────────────────────────────────────────────────┘
```

---

## Chapter 3: Per-Tenant Limits vs. Pooled Limits vs. Per-Level Limits

This is the most complex part. Let me use your exact example to explain every type.

### Scenario: TechDistributor buys the "Enterprise Reseller" Edition

```
Edition: "Enterprise Reseller"
├── Identity.MaxAdminsPerTenant     = 200    (each tenant max 200 admins)
├── Identity.TotalAdminPool         = 20000  (total across ALL tenants + children)
├── Identity.MaxDirectChildTenants  = -1     (unlimited direct children)
├── Identity.TotalTenantPool        = 1000   (total tenants in entire tree)
├── Identity.MaxHierarchyDepth      = 3      (children of children of children, max)
├── Identity.CanRetail              = true
├── Identity.CanCreateCustomPlans   = true
├── Identity.MaxRetailEditions      = 10
├── Identity.AdminPoolMode          = "shared"  ← KEY: see below
├── Audit.TotalExportQuota          = 200000
└── ...all ERP, Chat modules enabled...
```

### The Admin Pool Problem — Your Exact Scenario

TechDistributor created 200 child tenants. Each tenant got 1 auto-created admin. That's already 200 admins consumed.

**Question: Does TechDistributor's own admins count against the 20,000 pool?**

This is where `AdminPoolMode` comes in — a **configurable option per Edition**:

| AdminPoolMode | Behavior |
|--------------|----------|
| `"shared"` | TechDistributor's own admins + ALL children's admins count toward the 20,000 pool |
| `"separate"` | TechDistributor gets its own `MaxAdminsPerTenant = 200` independently. The 20,000 pool is ONLY for children |
| `"per_child"` | No pool. Each child tenant gets exactly `MaxAdminsPerTenant` admins. TechDistributor cannot redistribute |

```
SHARED MODE (AdminPoolMode = "shared"):
┌────────────────────────────────────────────────────────┐
│  TechDistributor (Enterprise Reseller)                  │
│  Own admins: 50                                         │
│  Pool: 20,000 total                                     │
│  Used: 50 (own) + 200 (auto-created) = 250              │
│  Remaining: 19,750                                      │
│                                                          │
│  ├── Customer A:  30 admins   ├── Customer B: 100 admins│
│  ├── Customer C:  20 admins   ├── Customer D: 50 admins │
│  │   ├── Sub-C1:  5 admins    │                          │
│  │   └── Sub-C2:  3 admins    │                          │
│  ...                                                     │
│  Total used: 50 + 200 + 30 + 100 + 20 + 50 + 5 + 3     │
│            = 458 / 20,000                                │
└────────────────────────────────────────────────────────┘

SEPARATE MODE (AdminPoolMode = "separate"):
┌────────────────────────────────────────────────────────┐
│  TechDistributor: 50/200 (own limit, independent)       │
│  Children Pool: 20,000 total                             │
│  Used by children: 200 + 30 + 100 + 20 + 50 + 5 + 3   │
│                  = 408 / 20,000                          │
└────────────────────────────────────────────────────────┘
```

### What Happens When the Pool Is Exhausted?

```
TechDistributor tries to create a new tenant (Tenant #201).
CreateTenantHandler checks:
1. TotalTenantPool: 201 / 1000 → ✅ OK
2. TotalAdminPool: 20,000 / 20,000 → ❌ BLOCKED!
   (because creating a tenant auto-creates 1 admin)
   
Error: "Cannot create tenant. Your admin pool is exhausted 
(20,000/20,000 used). Free up admin slots or upgrade your plan."
```

### Per-Child Admin Limit (Extra Control Layer)

Even within a shared pool, TechDistributor might want to prevent one child from hogging all the admins:

```
TechDistributor creates "Customer A" with configuration:
{
  maxAdminsForThisChild: 100   ← child-specific override
}

Customer A tries to create admin #101:
Handler checks:
1. Per-child limit: 101 / 100 → ❌ BLOCKED!
   (even though the parent pool still has 15,000 remaining)

Error: "Maximum admin limit for this tenant reached (100). 
Contact your provider to increase your limit."
```

This means two levels of enforcement:
1. **Per-child limit** (set by parent when creating the child) — prevents one child from consuming too much
2. **Total pool limit** (from the Edition) — prevents the entire tree from exceeding the subscription

---

## Chapter 4: Hierarchy Depth Control

### MaxHierarchyDepth — Per Level or Total?

**Answer: Total**, measured from the tenant that owns the Edition.

```
MaxHierarchyDepth = 3

TechDistributor (Level 0 — the root of this Edition)
├── Customer A (Level 1) ✅
│   ├── Branch A1 (Level 2) ✅
│   │   ├── Department A1-1 (Level 3) ✅
│   │   │   └── Sub-Dept A1-1-1 (Level 4) ❌ BLOCKED!
│   │   └── Department A1-2 (Level 3) ✅
│   └── Branch A2 (Level 2) ✅
├── Customer B (Level 1) ✅
└── Customer C (Level 1) ✅
```

**How it's enforced**: When [CreateTenantCommandHandler](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Commands/Tenant/CreateTenantCommandHandler.cs#21-297) runs, it calculates:
```
newTenantLevel = parent.HierarchyLevel + 1
editionOwnerLevel = getEditionOwnerLevel(parent)
relativeDepth = newTenantLevel - editionOwnerLevel
if (relativeDepth > MaxHierarchyDepth) → BLOCKED
```

### MaxDirectChildTenants — Per Individual Tenant

This controls how many **direct** children a single tenant can have (not total in tree):

```
MaxDirectChildTenants = 10

TechDistributor
├── Customer 1  ├── Customer 2  ├── ... ├── Customer 10 ✅
└── Customer 11 ❌ BLOCKED! (direct children limit reached)

But Customer 1 can still create its own children:
Customer 1
├── Branch 1A  ├── Branch 1B  ├── ... ├── Branch 1-10 ✅
└── Branch 1-11 ❌ BLOCKED! (Customer 1's own direct limit)
```

### TotalTenantPool — Total Across Entire Tree

```
TotalTenantPool = 1000

TechDistributor
├── 500 direct children
│   ├── 300 of them have sub-children (600 total grandchildren)
│   Total: 500 + 600 = 1100 ❌ WOULD BE BLOCKED AT #1000

The 1001st tenant creation anywhere in the tree → BLOCKED
```

---

## Chapter 5: The Retail/Reseller Model — Complete Analysis

### What "Retail" Means

A tenant with `CanRetail = true` can:
1. Create custom Editions (with their own branding/naming)
2. Assign those custom Editions to their child tenants
3. Control exactly which features and quotas their children get

### The Constraint Rules (The Iron Laws)

```mermaid
graph TD
    NEXORA["🏢 NEXORA Platform<br>Defines 'Enterprise Reseller' Edition"]
    
    subgraph "Iron Law: Child ≤ Parent"
        TD["🏬 TechDistributor<br>Enterprise Reseller Edition<br>MaxAdminsPerTenant=200<br>Chat=true, HR=true"]
        
        subgraph "TD's Custom Plans"
            TDP1["📋 TD-Starter<br>MaxAdminsPerTenant=10<br>Chat=false, HR=false"]
            TDP2["📋 TD-Business<br>MaxAdminsPerTenant=50<br>Chat=true, HR=false"]
            TDP3["📋 TD-Premium<br>MaxAdminsPerTenant=200<br>Chat=true, HR=true"]
        end
        
        TDP_INVALID["❌ TD-SuperMax<br>MaxAdminsPerTenant=500<br>REJECTED!<br>Exceeds parent's 200"]
    end
    
    NEXORA -->|"Subscribes"| TD
    TD -->|"Creates"| TDP1
    TD -->|"Creates"| TDP2
    TD -->|"Creates"| TDP3
    TD -->|"Tries to create"| TDP_INVALID
```

### Rule 1: Boolean Feature — Child Cannot Enable What Parent Doesn't Have

```
Parent Edition: Chat.Enabled = false
Child trying:   Chat.Enabled = true → ❌ REJECTED

Parent Edition: Chat.Enabled = true
Child trying:   Chat.Enabled = false → ✅ OK (can disable what parent has)
Child trying:   Chat.Enabled = true → ✅ OK (can match parent)
```

### Rule 2: Numeric Feature — Child Cannot Exceed Parent

```
Parent Edition: MaxAdminsPerTenant = 200
Child trying:   MaxAdminsPerTenant = 500 → ❌ REJECTED (exceeds parent)
Child trying:   MaxAdminsPerTenant = 50  → ✅ OK
Child trying:   MaxAdminsPerTenant = -1  → ❌ REJECTED (unlimited > 200)

Special case:
Parent Edition: MaxAdminsPerTenant = -1 (unlimited)
Child trying:   MaxAdminsPerTenant = -1  → ✅ OK (unlimited ≤ unlimited)
Child trying:   MaxAdminsPerTenant = 999999 → ✅ OK (any number ≤ unlimited)
```

### Rule 3: Pooled Quotas — Children Share From Parent's Pool

```
Parent has: TotalAdminPool = 20,000
Parent creates TD-Starter with: TotalAdminPool = 500
Parent creates TD-Business with: TotalAdminPool = 2000

These child pool sizes are NOT independent.
They all eat from the parent's 20,000 pool.

If TD-Starter tenants consume 500 and TD-Business tenants consume 2000:
Parent pool used = 500 + 2000 + parent's own admins = 2500 + X
```

### Rule 4: Retail Editions Are Scoped to the Creator

```
TechDistributor creates "TD-Starter" edition.
AnotherCompany CANNOT see or use "TD-Starter".

TD-Starter has: CreatedByTenantId = TechDistributor.Id
Visibility: Only TechDistributor and its children can use it.
```

### Rule 5: Nested Retailers (Retailers of Retailers)

```
Can a retailer's child also be a retailer?

NEXORA (System)
└── TechDistributor (Enterprise Reseller, CanRetail = true)
    └── SubDistributor (TD-Premium, CanRetail = ???)

This depends on whether TD-Premium has CanRetail = true.
If TechDistributor's own Edition has CanRetail = true AND
TechDistributor's TD-Premium plan sets CanRetail = true,
then SubDistributor CAN also create their own custom plans.

But SubDistributor's plans are constrained by TD-Premium's features,
which are already constrained by Enterprise Reseller's features.
This is recursive, unlimited depth, always shrinking.
```

---

## Chapter 6: Every Possible Quota Type (Comprehensive Catalog)

### Identity Module Quotas (What Exists + What We Add)

| Quota Name | Type | Description | Currently in TenantSettings? | Notes |
|-----------|------|-------------|------------------------------|-------|
| `Identity.MaxAdminsPerTenant` | Per-tenant numeric | Max admins in a single tenant | ✅ `MaxAdmins` | Move from TenantSettings to Feature |
| `Identity.MaxRolesPerTenant` | Per-tenant numeric | Max roles in a single tenant | ✅ `MaxRoles` | Move from TenantSettings to Feature |
| `Identity.MaxDirectChildTenants` | Per-tenant numeric | Max direct sub-tenants | ✅ `MaxSubTenants` | Move from TenantSettings to Feature |
| `Identity.MaxUserGroupsPerTenant` | Per-tenant numeric | Max user groups | ❌ Not limited | **NEW** |
| `Identity.MaxPermissionsPerRole` | Per-tenant numeric | Max permissions per role | ❌ Not limited | **NEW** (prevents overly broad roles) |
| `Identity.TotalAdminPool` | Pooled numeric | Total admins across entire tree | ❌ Not available | **NEW** — the big one |
| `Identity.TotalTenantPool` | Pooled numeric | Total tenants in entire tree | ❌ Not available | **NEW** |
| `Identity.MaxHierarchyDepth` | Tree numeric | Max levels of sub-tenants | ❌ Not available | **NEW** |
| `Identity.AdminPoolMode` | Config string | "shared" or "separate" or "per_child" | ❌ Not available | **NEW** |
| `Identity.AuditRetentionDays` | Config numeric | Days to keep audit logs | ✅ `AuditRetentionDays` | Move to Feature |
| `Identity.PasswordMinLength` | Config numeric | Min password length | ✅ `PasswordMinLength` | Move to Feature |
| `Identity.PasswordRequireUppercase` | Config boolean | Require uppercase in password | ✅ | Move to Feature |
| `Identity.PasswordRequireNumber` | Config boolean | Require number in password | ✅ | Move to Feature |
| `Identity.PasswordRequireSpecial` | Config boolean | Require special char | ✅ | Move to Feature |
| `Identity.PasswordExpiryDays` | Config numeric | Days until password expires | ✅ | Move to Feature |
| `Identity.LoginLockoutThreshold` | Config numeric | Failed attempts before lock | ✅ | Move to Feature |
| `Identity.LoginLockoutMinutes` | Config numeric | Lockout duration | ✅ | Move to Feature |
| `Identity.Require2FA` | Config boolean | Force 2FA for all admins | ✅ | Move to Feature |
| `Identity.CanRetail` | Boolean | Can create custom plans for children | ❌ | **NEW** |
| `Identity.CanCreateCustomPlans` | Boolean | Can create branded Editions | ❌ | **NEW** |
| `Identity.MaxRetailEditions` | Numeric | Max number of custom plans | ❌ | **NEW** |
| `Identity.CanImpersonate` | Boolean | Can impersonate child tenant admins | ❌ | **NEW** (Dual-gate: typically set via Bundle) |
| `Identity.CanManageMenus` | Boolean | Can customize navigation menus | ❌ | **NEW** (Dual-gate: typically set via Bundle) |
| `Identity.CanExportAudit` | Boolean | Can export audit logs | ❌ | **NEW** (Dual-gate: typically set via Bundle) |
| `Identity.CanViewAnalytics` | Boolean | Can access analytics dashboard | ❌ | **NEW** (Dual-gate: typically set via Bundle) |

### Future Module Quotas (When You Build New Modules)

| Quota Name | Type | Module | Description |
|-----------|------|--------|-------------|
| `ERP.Enabled` | Boolean | ERP | Module access |
| `ERP.MaxInvoicesPerMonth` | Per-tenant numeric | ERP | Monthly invoice limit |
| `ERP.MaxProductsPerTenant` | Per-tenant numeric | ERP | Product catalog limit |
| `ERP.TotalOrdersPool` | Pooled numeric | ERP | Total orders across tree |
| `ERP.CanBulkImport` | Boolean | ERP | Bulk import feature |
| `ERP.CanExportPDF` | Boolean | ERP | PDF export capability |
| `ERP.APIAccess` | Boolean | ERP | API access for integrations |
| `ERP.MaxAPICallsPerDay` | Per-tenant numeric | ERP | API rate limit |
| `Chat.Enabled` | Boolean | Chat | Module access |
| `Chat.MaxChannelsPerTenant` | Per-tenant numeric | Chat | Channel limit |
| `Chat.MaxMessageHistory` | Config numeric | Chat | Days of message retention |
| `Chat.FileSharing` | Boolean | Chat | Can share files in chat |
| `Chat.MaxFileSizeMB` | Config numeric | Chat | Max file upload size |
| `HR.Enabled` | Boolean | HR | Module access |
| `HR.MaxEmployeesPerTenant` | Per-tenant numeric | HR | Employee record limit |
| `HR.LeaveManagement` | Boolean | HR | Leave tracking sub-feature |
| `HR.PayrollIntegration` | Boolean | HR | Payroll sub-feature |
| `Storage.MaxFileSizeMB` | Config numeric | Core | File upload size limit |
| `Storage.TotalStorageGB` | Pooled numeric | Core | Total storage across tree |
| `API.RateLimitPerMinute` | Config numeric | Core | Global API rate limiting |
| `Webhooks.Enabled` | Boolean | Core | Webhook functionality |
| `Webhooks.MaxSubscriptions` | Per-tenant numeric | Core | Max webhook subscriptions |

---

## Chapter 7: TenantSettings → Features Migration

### What Happens to TenantSettings?

[TenantSettings](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/TenantSettings.cs#9-110) currently holds quotas + security + branding. With Editions:

| TenantSettings Field | Migration Strategy |
|---------------------|-------------------|
| `MaxAdmins` | → Feature `Identity.MaxAdminsPerTenant`. **The field stays** in TenantSettings as a **runtime cache/override**. The Feature is the source of truth from the Edition, but TenantSettings can override it (for "Custom Deal" scenarios). |
| `MaxRoles` | → Feature `Identity.MaxRolesPerTenant`. Same strategy. |
| `MaxSubTenants` | → Feature `Identity.MaxDirectChildTenants`. Same. |
| `PasswordMinLength` | → Feature `Identity.PasswordMinLength`. Same. |
| `PasswordRequireUppercase` | → Feature. Same. |
| `PasswordRequireNumber` | → Feature. Same. |
| `PasswordRequireSpecial` | → Feature. Same. |
| `PasswordExpiryDays` | → Feature. Same. |
| `LoginLockoutThreshold` | → Feature. Same. |
| `LoginLockoutMinutes` | → Feature. Same. |
| `Require2FA` | → Feature. Same. |
| `AuditRetentionDays` | → Feature. Same. |
| `AuditEnabled` | → Feature `Identity.AuditEnabled`. Same. |
| `LogoUrl` | **STAYS in TenantSettings**. Branding is tenant-specific, not Edition-controlled. |
| `PrimaryColor` | **STAYS in TenantSettings**. Same reason. |
| `CompanyName` | **STAYS in TenantSettings**. Same reason. |

### The Override Resolution Order

```
When the system needs "MaxAdminsPerTenant" for Tenant X:

1. Check TenantFeatureOverride for Tenant X → Found? Return it.
   (This is the "Custom Deal" override — sales rep gave them extra.)

2. Check TenantSettings.MaxAdmins for Tenant X → Found & not null/-1? Return it.
   (This is the per-tenant fine-tuning within the plan.)

3. Check EditionFeature for Tenant X's Edition → Found? Return it.
   (This is the standard plan value.)

4. Check Feature.DefaultValue → Return it.
   (This is the global fallback.)
```

---

## Chapter 8: The Retail Tenant Flow — Complete Walkthrough

### Step 1: NEXORA System Admin Creates Global Editions

```
POST /api/v1/editions
{
  "name": "Enterprise Reseller",
  "features": [
    { "name": "Identity.CanRetail", "value": "true" },
    { "name": "Identity.CanCreateCustomPlans", "value": "true" },
    { "name": "Identity.MaxRetailEditions", "value": "10" },
    { "name": "Identity.TotalAdminPool", "value": "20000" },
    { "name": "Identity.TotalTenantPool", "value": "1000" },
    { "name": "Identity.MaxHierarchyDepth", "value": "3" },
    { "name": "Identity.MaxAdminsPerTenant", "value": "200" },
    { "name": "ERP.Enabled", "value": "true" },
    { "name": "Chat.Enabled", "value": "true" },
    { "name": "HR.Enabled", "value": "true" }
  ]
}
```

### Step 2: Create TechDistributor Tenant on That Edition

```
POST /api/v1/tenants
{
  "name": "TechDistributor",
  "code": "TECHDIST",
  "editionId": "enterprise-reseller-id"
}

System does:
1. Creates tenant
2. Reads Edition → auto-populates TenantPermissions 
   (all permissions for ERP, Chat, HR, Identity)
2b. Reads Edition Bundles → expands permission rules
   (grants specific granular permissions, sets granular features)
3. Creates TECHDIST_SUPER_ADMIN role with all those permissions
4. Creates admin user: techdist_admin / P@ssw0rd
```

### Step 3: TechDistributor Admin Creates Custom Plans

TechDistributor admin logs in and navigates to "My Plans":

```
POST /api/v1/retail-editions
{
  "name": "TD-Starter",
  "displayNameEn": "TechDist Starter Plan",
  "displayNameAr": "خطة تيك ديست المبتدئة",
  "features": [
    { "name": "Identity.MaxAdminsPerTenant", "value": "10" },
    { "name": "Identity.MaxDirectChildTenants", "value": "0" },
    { "name": "ERP.Enabled", "value": "true" },
    { "name": "Chat.Enabled", "value": "false" },
    { "name": "HR.Enabled", "value": "false" }
  ]
}

Validation:
✅ MaxAdminsPerTenant 10 ≤ parent's 200
✅ Chat.Enabled false ≤ parent's true (disabling is always OK)
✅ HR.Enabled false ≤ parent's true
✅ MaxDirectChildTenants 0 ≤ parent's (not set, so no constraint)
```

### Step 4: TechDistributor Creates a Child Tenant on TD-Starter

```
POST /api/v1/tenants
{
  "name": "SmallBiz Inc",
  "code": "SMALLBIZ",
  "editionId": "td-starter-id"
}

Validation:
1. CanRetail check: ✅ parent has Identity.CanRetail = true
2. TotalTenantPool: 1/1000 → ✅
3. TotalAdminPool: 1/20000 (1 auto-created admin) → ✅ 
4. MaxHierarchyDepth: Level 1 ≤ 3 → ✅
5. Edition constraint validation: TD-Starter features ≤ parent's features → ✅ (already validated at plan creation)

System does:
1. Creates SmallBiz tenant under TechDistributor
2. Reads TD-Starter Edition → auto-populates TenantPermissions
   (only ERP permissions, NO Chat, NO HR)
3. Creates SMALLBIZ_SUPER_ADMIN with ERP permissions only
4. Creates admin: smallbiz_admin / P@ssw0rd
```

### Step 5: SmallBiz Tries to Create a Sub-Tenant

```
SmallBiz admin tries: POST /api/v1/tenants { ... }

Validation:
MaxDirectChildTenants: 0 → ❌ BLOCKED!
"Your plan does not allow creating sub-tenants."
```

---

## Chapter 9: Edge Cases and Security Scenarios

### Edge Case 1: Downgrade an Edition (With Quota Overflow)

TechDistributor is on "Enterprise Reseller". NEXORA admin changes them to "Basic".

```
BEFORE (Enterprise Reseller):
  MaxAdminsPerTenant = 200, TotalAdminPool = 20000
  MaxDirectChildTenants = -1 (unlimited)
  TotalTenantPool = 1000
  Chat.Enabled = true, HR.Enabled = true
  CanRetail = true

AFTER (Basic):
  MaxAdminsPerTenant = 50, TotalAdminPool = NONE (no pooling on Basic)
  MaxDirectChildTenants = 5
  TotalTenantPool = 10
  Chat.Enabled = false, HR.Enabled = false
  CanRetail = false

CURRENT REALITY:
  TechDistributor has: 150 admins, 200 child tenants, uses Chat + HR
  Children have: 8,000 admins total across all children
```

#### Step-by-Step: What Happens on Downgrade

```
PHASE 1: PRE-DOWNGRADE VALIDATION
  System calculates the full impact BEFORE applying anything:
  
  ✗ MaxAdminsPerTenant: 150 > 50   → 100 excess admins on THIS tenant
  ✗ MaxDirectChildTenants: 200 > 5 → 195 excess child tenants
  ✗ TotalTenantPool: 200 > 10      → 190 excess total tenants
  ✗ Chat.Enabled: true→false       → Chat data exists
  ✗ HR.Enabled: true→false         → HR data exists
  ✗ CanRetail: true→false          → Has retail editions + retail tenants
  
  System generates a "Downgrade Impact Report" shown to the admin:
  ┌─────────────────────────────────────────────────────────┐
  │  ⚠️ DOWNGRADE IMPACT REPORT                            │
  │                                                          │
  │  This downgrade will affect:                             │
  │  • 100 admin accounts will be deactivated (excess)      │
  │  • 195 child tenants will be suspended/soft-deleted      │
  │  • Chat module access will be removed                    │
  │  • HR module access will be removed                      │
  │  • 3 retail editions will be retired                     │
  │  • 8,000+ admin accounts across children affected        │
  │                                                          │
  │  Policy: [GRACE_PERIOD: 30 days] / [IMMEDIATE] / [BLOCK]│
  │                                                          │
  │  [Cancel]  [Apply with 30-day Grace]  [Apply Immediately]│
  └─────────────────────────────────────────────────────────┘
```

```
PHASE 2: APPLY THE DOWNGRADE (using chosen policy)

(2a) If GRACE PERIOD (30 days):
  → Edition changes immediately in DB
  → TenantSubscription gets: GracePeriodEndsAt = now + 30 days
  → During grace: all features STILL WORK (old limits honored)
  → Frontend shows banner: "Your plan was downgraded. You have 30 days
    to reduce usage or upgrade. After that, excess resources will be
    automatically deactivated."
  → Daily email countdown: "25 days remaining..."
  → After 30 days: execution runs (same as IMMEDIATE below)

(2b) If IMMEDIATE:
  → Proceed to Phase 3
  
(2c) If BLOCK:
  → Reject the downgrade entirely
  → Admin must manually reduce resources first, then retry
```

```
PHASE 3: EXECUTE DOWNGRADE RECONCILIATION
  (Runs immediately or after grace period)

STEP 3.1: Handle THIS Tenant's Quota Overflow
  
  Admins: 150 existing, limit now 50
    → Sort by CreatedAt DESC (newest first)
    → Apply OverflowPolicy (configured on the target Edition):
      • GracefulFreeze → 100 newest admins become read-only
      • SoftDeactivate → 100 newest admins IsActive = false
      • Ignore → allow 150 to stay, but block new creates
    → EXCEPTION: Protected admins (IsProtected = true) are NEVER deactivated
    → EXCEPTION: The last SuperAdmin can NEVER be deactivated

STEP 3.2: Handle Excess Child Tenants (THE BIG ONE)

  200 children exist, MaxDirectChildTenants = 5
  TotalTenantPool = 10

  Which 195 tenants get affected?
  
  SELECTION ORDER (configurable):
  A) "Newest First" (default) — sort by Tenant.CreatedAt DESC
  B) "Smallest First" — sort by child count ASC, then admin count ASC
  C) "Inactive First" — sort by last activity date ASC
  D) "Manual" — mark downgrade as pending, admin picks which to keep

  For the 195 excess tenants:
    → Apply TenantOverflowPolicy:
      • "Suspend" (recommended) → Tenant.IsSuspended = true
        - Admins can still LOG IN but see "Your tenant is suspended" 
        - All API calls return 403 except /me and /logout
        - Data is preserved, nothing deleted
        - Parent admin can choose to reactivate (if within limits)
          or delete
      
      • "SoftDelete" → Tenant is soft-deleted (cascade)
        - All admins, roles, permissions → soft-deleted
        - Tagged: "DowngradeOverflow:{editionChangeId}"
        - Recoverable within retention window
        - Auto-restored if parent upgrades back
      
      • "Block" → Tenant.IsActive = false
        - Complete lockout, no login possible
        - Data preserved

STEP 3.3: Handle Excess Tenants' OWN Resources BEFORE Suspending Them

  CRITICAL: Before suspending/deleting the 195 excess child tenants,
  we must also reconcile THEIR children (if they have any).
  
  This is a BFS (breadth-first) operation:
  
  Level 0: TechDistributor (downgraded)
    → 200 children, keep 5, excess 195
    
  For the 5 KEPT tenants:
    → Re-validate their editions against new parent limits
    → If their retail edition has features > parent's new plan → CAP them
    → Their OWN admins checked against new MaxAdminsPerTenant
    → If any of THEIR children now violate limits → continue BFS cascade
    
  For the 195 EXCESS tenants:
    → Suspend/SoftDelete (per policy)
    → Their children are automatically included in the action
    → A suspended parent = all children are implicitly suspended
    → No need to individually process suspended tenant's children

STEP 3.4: Handle Feature Rollback (Chat, HR disabled)

  Chat.Enabled: true → false
    → Apply Chat rollback policy: "Preserve"
    → Chat data stays in DB for all tenants in tree
    → Chat API returns 403
    → Frontend hides Chat menu
    → No deletion needed
    
  HR.Enabled: true → false
    → Same as Chat: "Preserve" policy
    
  Permissions cascade:
    → Remove all chat.* and hr.* permissions from TenantPermissions
    → BFS cascade: remove from ALL child tenants' TenantPermissions
    → BFS cascade: remove from ALL roles in ALL affected tenants
    → (This uses the EXISTING UpdateTenantPermissionsCommandHandler!)

STEP 3.5: Handle Retail Edition Retirement

  CanRetail: true → false
    → TechDistributor's retail editions (TD-Starter, TD-Business, TD-Premium):
      - Mark all as "Retired" (IsRetired = true, RetiredAt = now)
      - No new tenants can be assigned to them
      - EXISTING tenants on these plans are NOT immediately affected
        (they keep their current features until manually migrated)
      - But since the parent itself is downgraded, the Iron Law
        Child ≤ Parent forces re-validation of all retail edition 
        features anyway (Step 3.3)
```

### Edge Case 2: Parent Downgrades While Children Have Higher Features (Full Flow)

```
SCENARIO: TechDistributor (Enterprise) → downgraded to Pro
  Pro has: MaxAdminsPerTenant=25, Chat=true, HR=false, MaxDirectChildTenants=10

TechDistributor's current state:
  Own admins: 80
  Child tenants: 50
  Retail editions: TD-Starter, TD-Business, TD-Premium
  
  TD-Premium has: MaxAdmins=200, HR=true, Chat=true
  Customer A is on TD-Premium with 180 admins and uses HR

FULL CASCADE FLOW:

STEP 1: TechDistributor itself
  Admins: 80 > 25 → 55 excess → OverflowPolicy applied
  Children: 50 > 10 → 40 excess → TenantOverflowPolicy applied (suspend 40)

STEP 2: Re-validate retail editions against new parent limits
  TD-Premium:
    MaxAdmins=200 vs parent's new 25 → CAPPED to 25
    HR=true vs parent's false → CAPPED to false
    Chat=true vs parent's true → OK
  
  TD-Business:
    MaxAdmins=50 vs parent's 25 → CAPPED to 25
    → Everything else OK
    
  TD-Starter:
    MaxAdmins=10 vs parent's 25 → OK (already lower)
    → No changes needed

STEP 3: For the 10 KEPT child tenants, apply the capped retail editions
  
  Customer A (was on TD-Premium, now TD-Premium is capped):
    Old effective: MaxAdmins=200, HR=true
    New effective: MaxAdmins=25, HR=false
    
    Customer A has 180 admins:
      → 180 > 25 → 155 excess → OverflowPolicy applied to Customer A
    
    Customer A used HR:
      → HR rollback policy: "Preserve" (data stays, API blocked)
    
    Customer A's permissions:
      → Remove all hr.* permissions from Customer A's TenantPermissions
      → Remove from ALL roles in Customer A's tenant
      → If Customer A has child tenants → BFS continues to them too

STEP 4: For the 40 SUSPENDED child tenants
  → Entire tenant tree suspended implicitly
  → No individual resource reconciliation needed (they're suspended)
  → If parent upgrades back → tenants un-suspended automatically
  → THEIR resources are preserved as-is (frozen in time)

STEP 5: Audit & Notifications
  → Audit log: full downgrade report with every change
  → Email to TechDistributor admin: impact summary
  → Email to each affected child tenant admin: "Your provider has
    changed plans. Your limits have been updated. Contact your 
    provider for more information."
  → In-app notification for all affected admin accounts
```

```
THE TIMING QUESTION: What order do we process?

1. FIRST: Apply new Edition to the parent tenant
2. SECOND: Reconcile parent's OWN quota overflows (admins, etc.)
3. THIRD: Select which child tenants to keep vs suspend
4. FOURTH: For KEPT children, re-validate their retail editions
5. FIFTH: For KEPT children, reconcile THEIR quota overflows
6. SIXTH: BFS continue to grandchildren, great-grandchildren...
7. LAST: Retire retail editions, cascade permissions, send notifications

This is always TOP-DOWN, never bottom-up.
Parent is resolved first, then children, then grandchildren.
Each level only processes AFTER its parent level is stable.
```

### Edge Case 3: Pool Exhaustion Mid-Operation

```
TechDistributor has 19,999/20,000 admin pool used.
Customer A tries to create 5 admins in bulk.

Admin 1: 20,000/20,000 → ✅ (last slot)
Admin 2: 20,001/20,000 → ❌ BLOCKED

The bulk operation should be ATOMIC:
Either all 5 succeed or none do.
  → Pre-check: if (currentUsage + requestedCount > limit) → REJECT ALL
```

### Edge Case 4: Concurrent Tenant Creation

```
Two operators simultaneously try to use the last pool slot.

Operator A: Check pool → 19,999/20,000 → start creating...
Operator B: Check pool → 19,999/20,000 → start creating...
Both succeed? → 20,001/20,000! VIOLATION!

Solution: Optimistic concurrency with retry.
1. Check pool (soft check)
2. Create admin
3. Re-count pool (hard check with DB lock)
4. If over limit → rollback + return error
```

### Edge Case 5: Retail Edition Deletion

```
TechDistributor deletes "TD-Starter" edition.
But 50 tenants are currently on TD-Starter.

Options:
A) BLOCK: "Cannot delete edition with active tenants."
B) MIGRATE: Force all 50 tenants to a fallback edition first.
C) SUSPEND: Mark edition as "retired". No new tenants can use it.
   Existing tenants keep it until manually migrated.
```

### Edge Case 6: Feature Added to System After Edition Created

```
NEXORA adds a new module "Inventory" with feature "Inventory.Enabled".
The FeatureSeeder adds it on next startup with DefaultValue = "false".

All existing Editions: Inventory.Enabled is NOT set.
Resolution: Feature.DefaultValue = "false" → no tenant gets it.
Admin must explicitly add Inventory.Enabled = "true" to editions 
that should include it.
```

### Edge Case 7: Permission Created Without RequiredModule Tag

```
A developer adds a new permission "inventory.view" but forgets to 
tag it with RequiredModule = "Inventory".

Result: ALL tenants can see this permission, regardless of their Edition.

Mitigation: The CLI tool should ENFORCE that every new permission
generated for a module MUST have RequiredModule set to the module name.
Additionally, a startup health check (FeatureIntegrityChecker in 
Entitlements) queries all Permissions where RequiredModule IS NULL
and throws in production. See Chapter 29A CI Enforcement.
```

---

## Chapter 9B: Permission Bundles (Combo Features)

> **Additive concept.** Bundles do NOT replace modules, features, or permissions. They are a convenience packaging layer that groups permissions + optional feature overrides into named sets. The core architecture (Identity owns permissions, Entitlements owns features) is unchanged.

### What Is a Bundle?

A Bundle (also called "Combo Feature" or "Permission Package") is a **named collection of permissions** with optional associated **feature toggle overrides**. It is NOT a module, NOT a feature, and NOT in the permission table itself.

```
┌─────────────────────────────────────────────────────────────────┐
│  Bundle ≠ Module. Bundle ≠ Feature. Bundle ≠ Permission.        │
│                                                                  │
│  A bundle is a SHORTCUT:                                         │
│  "When you assign this Edition to a tenant, also grant/deny      │
│   these specific permissions and set these feature toggles."     │
│                                                                  │
│  Example: Packages.SeifPack                                      │
│  ├── Grants: [admins.*, tenants.view, tenants.drill_down]        │
│  ├── Denies: [admins.cascade_delete]                             │
│  └── Features: { "Identity.Impersonation.Enabled": "true",       │
│                   "Identity.CascadeDelete.Enabled": "false" }    │
└─────────────────────────────────────────────────────────────────┘
```

### Ownership Boundary

| Aspect | Owner | Reason |
|--------|-------|--------|
| Bundle entity itself | **Entitlements** | It's a commercial/packaging concept |
| BundlePermissionRule (grant/deny codes) | **Entitlements** | Uses string codes, NOT FK to Permission |
| BundleFeatureRule (feature name + value) | **Entitlements** | References features by name |
| EditionBundle junction | **Entitlements** | Links editions to bundles |
| Permission resolution (code → ID) | **Identity** | Identity owns the Permission table |
| TenantPermission materialization | **Identity** | Identity owns TenantPermission rows |

Bundles reference permissions by **string code** (`"admins.view"`, `"admins.*"`) — never by foreign key. This preserves the module boundary: Entitlements never holds a FK to Identity's Permission table.

### Data Model

```
Bundle (Entitlements.Domain.Entities)
├── Id (Guid)
├── Name (string, unique): "Packages.SeifPack"
├── Description (string?)
├── Scope (string): "system" | "reseller"
├── CreatedByTenantId (Guid?): null = system, non-null = retailer-scoped
├── IsSystem (bool): managed by BundleSeeder, not editable via API
├── IsRetired (bool): if true, no new editions can reference it
│
├── PermissionRules → BundlePermissionRule[]
│   ├── PermissionCode (string): "admins.view", "admins.*" (wildcard)
│   └── Mode (string): "grant" | "deny"
│
├── FeatureRules → BundleFeatureRule[]
│   ├── FeatureName (string): "Identity.Impersonation.Enabled"
│   └── Value (string): "true" / "false"
│
└── EditionBundles → EditionBundle[]
    ├── EditionId (Guid)
    └── BundleId (Guid)
```

**Key points:**
- `CreatedByTenantId` allows **retailer-scoped bundles**: a reseller can create their own package visible only to themselves and their children.
- `PermissionCode` uses the `resource.action` format. Wildcard `"admins.*"` matches all permissions where `Resource == "admins"`.
- `Mode = "deny"` **always trumps** `Mode = "grant"` when two bundles in the same Edition conflict.

### Apply / Sync Rules

Bundle expansion happens at **provisioning time** — never at runtime. The flow:

```
1. Tenant subscribes to Edition (or Edition changes)

2. Entitlements computes EffectiveFeatures (from EditionFeatures, merged across subscriptions)

3. Entitlements reads EditionBundles for the Edition
   → For each Bundle, collects:
     - All grant permission codes
     - All deny permission codes
     - All feature overrides
   → Aggregates across all bundles (deny trumps grant across bundles)

4. Entitlements emits SubscriptionChangedEvent with:
   - EffectiveFeatures (existing)
   - BundleExpansions (NEW: list of pre-expanded grant/deny codes + feature overrides)

5. Identity's SubscriptionChangedEventHandler receives the event:
   a) Module permission sync (existing): SyncPermissionsForModulesAsync
   b) Bundle permission sync (NEW):     SyncBundlePermissionsAsync
      → Resolves string codes to Permission IDs
      → Grants: add to TenantPermissions (idempotent, resurrects soft-deleted)
      → Denies: remove from TenantPermissions

6. EffectivePermissions for the tenant = 
     (Base permissions from RequiredModule gating)
   ∪ (Permissions from enabled bundles)
   − (Permissions denied by bundles)

7. BFS cascade to roles if needed (via existing UpdateTenantPermissionsCommandHandler)
```

### Runtime Enforcement (Defense in Depth)

Bundles do NOT appear in the runtime check stack. By provisioning time, everything is materialized:

```
Request: POST /api/admins/{id}/impersonate

LAYER 1: JWT Authentication → adminId, tenantId
LAYER 2: Permission Check (Identity)
  → Does admin have "admins.impersonate" in RolePermissions?
  → If no → 403 "You don't have permission"
LAYER 3: Feature Check (Entitlements)
  → Is "Identity.Impersonation.Enabled" = true for this tenant?
  → If no → 403 "Impersonation is not available on your plan"
LAYER 4: Quota Check (if applicable)
LAYER 5: Business logic executes

BOTH Layer 2 AND Layer 3 must pass. If a bundle grants
"admins.impersonate" but the Edition has
"Identity.Impersonation.Enabled = false", the request is
still BLOCKED at Layer 3. This is the safety net.
```

### How Bundles Relate to RequiredModule

`RequiredModule` and Bundles are **orthogonal, not competing**:

| Mechanism | Purpose | When Applied |
|-----------|---------|-------------|
| `RequiredModule` on Permission | Controls which permissions are **visible** based on module access | Module permission sync (Layer 1 of provisioning) |
| Bundle PermissionRules | Controls which permissions are **granted/denied** as a package | Bundle permission sync (Layer 2 of provisioning) |

**Health check rule:** A bundle MUST NOT include permissions whose `RequiredModule` is disabled in the tenant's effective features. If `Chat.Enabled = false` for the tenant, any `chat.*` permission codes in the bundle are **auto-stripped** during resolution. The resolver logs a warning but does not fail.

```
// During SyncBundlePermissionsAsync:
foreach grantCode in bundle.GrantCodes:
  resolvedPermission = FindByCode(grantCode)
  if resolvedPermission.RequiredModule != null:
    if !EffectiveFeatures[resolvedPermission.RequiredModule + ".Enabled"]:
      SKIP this permission (log warning)
      continue
  // else: grant it
```

### Conflict and Safety Handling

**1. Deny trumps grant (across bundles):**
If Edition has Bundle A (grants `admins.impersonate`) and Bundle B (denies `admins.impersonate`), the permission is **denied**. This is deterministic and order-independent.

**2. Module gating supersedes bundles:**
If `Chat.Enabled = false`, no bundle can grant `chat.*` permissions. The resolver auto-strips them.

**3. Manual TenantPermission overrides:**
If a system admin manually assigns a permission via `PUT /api/tenants/{id}/permissions`, that permission is NOT touched by bundle sync. **Manually assigned permissions are preserved.** The bundle sync only adds/removes permissions that were bundle-assigned.

**Precedence order (highest wins):**
```
1. Manual TenantPermission (admin explicitly assigned) → PRESERVED
2. Bundle grant/deny → APPLIED
3. RequiredModule gating → BASELINE
```

**4. Audit trail:**
Every bundle assignment change is logged with:
- Who assigned/removed the bundle
- Which permissions were added/removed as a result
- Which feature overrides were applied

**5. Iron Law for retailer bundles:**
A retailer's custom bundle cannot grant permissions that the retailer's own tenant doesn't have. This follows the same `Child ≤ Parent` constraint as retail editions.

```
Retailer TechDistributor has: admins.view, admins.create, admins.update
  → TechDistributor creates "TD-BasicPack" bundle
  → TD-BasicPack tries to grant: admins.impersonate
  → ❌ REJECTED: TechDistributor doesn't have admins.impersonate
```

### Example: Full Bundle Lifecycle

```
1. NEXORA admin defines Edition "Enterprise Reseller":
   Features: [Identity.Enabled=true, Chat.Enabled=true, ...]
   Bundles:  [Packages.AdminFull]

2. Tenant "TechCo" subscribes to "Enterprise Reseller"

3. Entitlements computes:
   EffectiveFeatures = { Identity.Enabled: true, Chat.Enabled: true, ... }
   BundleExpansions = [{
     BundleName: "Packages.AdminFull",
     GrantPermissionCodes: ["admins.*"],
     DenyPermissionCodes: [],
     FeatureOverrides: {
       "Identity.Impersonation.Enabled": "true",
       "Identity.BulkOperations.Enabled": "true",
       "Identity.DrillDown.Enabled": "true"
     }
   }]

4. SubscriptionChangedEvent fired

5. Identity handles:
   a) Module sync: adds all Identity.*, Chat.* permissions
   b) Bundle sync: adds all admins.* permissions
      (already covered by module sync, so idempotent)
      Special value: impersonation, bulk ops, drill-down
      → These specific permissions are now in TenantPermissions

6. TechCo admin creates a role "Power Admin" and assigns:
   admins.view, admins.create, admins.impersonate
   → Works because admins.impersonate is in TenantPermissions

7. Power Admin tries to impersonate:
   → Permission check: ✅ (has admins.impersonate in role)
   → Feature check: ✅ (Identity.Impersonation.Enabled = true)
   → Impersonation proceeds
```

---

## Chapter 10: The CLI Tool Integration

### Current `nexora new-module` Generates

```
src/Modules/{ModuleName}/
├── {Module}.Application/
│   ├── Commands/
│   ├── Queries/
│   └── DTOs/
├── {Module}.Domain/
│   ├── Entities/
│   └── Interfaces/
└── {Module}.Infrastructure/
    └── Persistence/
```

### After Edition System, `nexora new-module` Should ALSO Generate

```diff
 src/Modules/{ModuleName}/
 ├── {Module}.Application/
 │   ├── Commands/
 │   ├── Queries/
 │   └── DTOs/
 ├── {Module}.Domain/
 │   ├── Entities/
 │   └── Interfaces/
 └── {Module}.Infrastructure/
     └── Persistence/

+ALSO TOUCHES:
+├── {Module}.Infrastructure/Persistence/Seeding/PermissionSeeder.cs
+│   └── All new permissions get: RequiredModule = "{ModuleName}"
+│
+├── {Module}.Infrastructure/features.json
+│   └── Feature("{ModuleName}.Enabled", boolean, default: false)
+│   └── Entitlements.FeatureSeeder auto-discovers on startup
+│
+└── Frontend:
+    └── Module view wrapped in <FeatureGuard feature="{ModuleName}">

### The `nexora new-feature` Command Update

When generating a new CRUD feature within a module:

```bash
nexora new-feature ERP Invoice
```

This currently generates permissions like:
```
P("erp_invoice", "view", ...)
P("erp_invoice", "create", ...)
P("erp_invoice", "update", ...)
P("erp_invoice", "delete", ...)
```

After the Edition system, it should also generate:
```diff
-P("erp_invoice", "view", ...)
+P("erp_invoice", "view", ..., requiredModule: "ERP")
```

And optionally generate a quota feature:
```
Feature("ERP.MaxInvoicesPerMonth", numeric, default: -1)
```

### The `nexora new-bundle` Command (Optional)

Bundles can be created via the admin UI/API without CLI support. However, the CLI can scaffold a bundle definition:

```bash
nexora new-bundle "SeifPack"
```

This generates a bundle definition file listing permissions, which the `BundleSeeder` auto-discovers on startup. **CLI is NOT required for correctness** — bundles work entirely through the admin UI and API. The CLI is a developer convenience for creating system bundles during development.

### Note on "Systems" vs "Modules" (Why `new-system` is not needed)

You might wonder: *Should the CLI have a `nexora new-system` command to create things like an "ERP" which contains multiple modules (HR, Accounting, Inventory)?*

**No. The code should remain flat.**

In Clean Architecture and Domain-Driven Design, "HR" and "Inventory" are independent bounded contexts (Modules). "ERP" is just a **Marketing / Logical Grouping**. 

If you tightly couple HR and Inventory into a physical `src/Systems/ERP/` folder, you ruin your ability to sell HR as a standalone product later.

**The Solution:**
1. **Physical Architecture (The Code):** Keep it flat. Generate `HR`, `Inventory`, and `Accounting` as completely independent modules using `nexora new-module`.
2. **Logical Architecture (The Business):** Use the **Edition System** to group them.
   - Want to sell standalone HR? Create Edition "HR Pro" (`HR.Enabled=true`, `Inventory.Enabled=false`).
   - Want to sell full ERP? Create Edition "ERP Enterprise" (`HR.Enabled=true`, `Inventory.Enabled=true`, `Accounting.Enabled=true`).
3. **Frontend Routing:** Give the illusion of a unified system in Next.js by using folders: `app/(modules)/erp/hr/page.tsx` and `app/(modules)/erp/inventory/page.tsx`.

The Edition System is your dynamic "System Builder". The CLI only needs to build independent Modules.

---

## Chapter 11: What Makes This Better Than Salesforce, ABP, and Azure

| Capability | Salesforce | ABP Commercial | Azure CSP | NEXORA (Proposed) |
|-----------|-----------|---------------|-----------|-------------------|
| Edition → Tenant | ✅ | ✅ | ✅ (manual) | ✅ |
| Retail/Reseller with custom branded plans | ❌ (not built-in) | ❌ | ✅ (CSP program, but external) | ✅ **Built directly into the platform** |
| Pooled quotas across tenant tree | ❌ | ❌ | ✅ (quota groups) | ✅ **With configurable pool modes** |
| Per-child limit within pool | ❌ | ❌ | ❌ | ✅ **Unique to NEXORA** |
| Recursive retail (resellers of resellers) | ❌ | ❌ | 🟡 (2-tier CSP only) | ✅ **Unlimited depth** |
| Automatic permission pool from Edition | ❌ | ❌ (manual) | ❌ | ✅ **Auto-populates TenantPermissions** |
| Cascade downgrade enforcement | ❌ | ❌ | ❌ | ✅ **BFS cascade already exists** |
| Feature + Permission synergy | ❌ (separate systems) | 🟡 (partially linked) | ❌ | ✅ **RequiredModule on Permission (Core metadata)** |
| CLI auto-tagging new modules | ❌ | ❌ | ❌ | ✅ **nexora new-module generates feature defs** |
| AdminPoolMode (shared/separate/per_child) | ❌ | ❌ | ❌ | ✅ **Unique configuration flexibility** |

---

## Chapter 12: The Feature Value Types — Complete Catalog

| ValueType | Storage | Example | Resolver Method | Comparison for Retail Validation |
|-----------|---------|---------|-----------------|--------------------------------|
| `Boolean` | `"true"` / `"false"` | `Chat.Enabled` | `IsEnabledAsync(tenantId, name)` † | Child false ≤ Parent true ✅, Child true > Parent false ❌ |
| `Numeric` | `"50"`, `"-1"` | `MaxAdmins` | `GetLimitAsync(tenantId, name)` † | -1 means unlimited. Unlimited > any number. |
| `String` | `"csv"`, `"all"` | `ExportFormats` | `GetValueAsync(tenantId, name)` | String comparison depends on business rules |
| `StringList` | `"csv,pdf"` | `AllowedFormats` | `GetListValueAsync(tenantId, name)` | Child list must be subset of parent list |
| `Json` | `'{"max":50}'` | Complex config | `GetJsonValueAsync<T>(tenantId, name)` | Deep comparison per schema |

> † `IsEnabledAsync` and `GetLimitAsync` are the two methods guaranteed by the Core `IFeatureChecker` contract. `GetValueAsync`, `GetListValueAsync`, and `GetJsonValueAsync` are convenience helpers on `FeatureResolver` (Entitlements module) and are not part of the Core interface.

### The `-1` Convention (Unlimited)

```
Feature: Identity.MaxAdminsPerTenant
Value: "-1"

This means: NO LIMIT ENFORCED.

When the handler checks:
int maxAdmins = await _featureChecker.GetLimitAsync(tenantId, "Identity.MaxAdminsPerTenant");
if (maxAdmins != -1 && currentCount >= maxAdmins) → BLOCKED

When max == -1, the quota comparison check is skipped and no limit is enforced.
```

---

## Chapter 13: Security Model — Who Can Do What

| Actor | Can Create Global Editions | Can Create Retail Editions | Can Assign Edition to Tenant | Can Override Feature per Tenant |
|-------|--------------------------|---------------------------|-----------------------------|---------------------------------|
| System SuperAdmin | ✅ | ✅ | ✅ (any tenant) | ✅ (any tenant) |
| Tenant Admin (non-retailer) | ❌ | ❌ | ❌ | ❌ |
| Tenant Admin (retailer) | ❌ | ✅ (within parent limits) | ✅ (for their children only) | ✅ (for their children only, within limits) |
| End User | ❌ | ❌ | ❌ | ❌ |

### New Permissions Needed

```
editions.view               — View available editions
editions.create             — Create new editions (system admin only)
editions.update             — Modify edition features
editions.delete             — Delete/retire editions
editions.assign             — Assign an edition to a tenant
retail_editions.view        — View own retail editions (retailer only)
retail_editions.create      — Create retail editions (retailer only)
retail_editions.update      — Modify retail edition features
retail_editions.delete      — Delete retail editions
features.view               — View all available features
features.override           — Override feature values for a tenant
```

---

## Chapter 14: Example Edition Configurations

### Basic Plan ($29/mo)
```yaml
Identity.MaxAdminsPerTenant: 5
Identity.MaxRolesPerTenant: 3
Identity.MaxDirectChildTenants: 0
Identity.MaxUserGroupsPerTenant: 2
Identity.AuditRetentionDays: 30
Identity.CanRetail: false
Identity.Require2FA: false
Identity.CanExportAudit: false
Identity.CanViewAnalytics: false
ERP.Enabled: true
ERP.MaxInvoicesPerMonth: 100
ERP.CanBulkImport: false
ERP.APIAccess: false
Chat.Enabled: false
HR.Enabled: false
Webhooks.Enabled: false
Storage.MaxFileSizeMB: 5
API.RateLimitPerMinute: 30
```

### Professional Plan ($99/mo)
```yaml
Identity.MaxAdminsPerTenant: 25
Identity.MaxRolesPerTenant: 10
Identity.MaxDirectChildTenants: 5
Identity.MaxUserGroupsPerTenant: 10
Identity.AuditRetentionDays: 90
Identity.CanRetail: false
Identity.Require2FA: false
Identity.CanExportAudit: true
Identity.CanViewAnalytics: true
ERP.Enabled: true
ERP.MaxInvoicesPerMonth: 1000
ERP.CanBulkImport: true
ERP.APIAccess: true
ERP.MaxAPICallsPerDay: 5000
Chat.Enabled: true
Chat.MaxChannelsPerTenant: 10
Chat.FileSharing: true
Chat.MaxFileSizeMB: 10
HR.Enabled: false
Webhooks.Enabled: true
Webhooks.MaxSubscriptions: 5
Storage.MaxFileSizeMB: 25
API.RateLimitPerMinute: 100
```

### Enterprise Reseller Plan ($999/mo)
```yaml
Identity.MaxAdminsPerTenant: 200
Identity.MaxRolesPerTenant: -1
Identity.MaxDirectChildTenants: -1
Identity.MaxUserGroupsPerTenant: -1
Identity.TotalAdminPool: 20000
Identity.TotalTenantPool: 1000
Identity.MaxHierarchyDepth: 3
Identity.AdminPoolMode: shared
Identity.AuditRetentionDays: 365
Identity.CanRetail: true
Identity.CanCreateCustomPlans: true
Identity.MaxRetailEditions: 10
Identity.Require2FA: true
Identity.CanExportAudit: true
Identity.CanViewAnalytics: true
Identity.CanImpersonate: true # Typically enabled via a Package bundle like Packages.AdminFull
Audit.TotalExportQuota: 200000
ERP.Enabled: true
ERP.MaxInvoicesPerMonth: -1
ERP.CanBulkImport: true
ERP.APIAccess: true
ERP.MaxAPICallsPerDay: -1
Chat.Enabled: true
Chat.MaxChannelsPerTenant: -1
Chat.FileSharing: true
Chat.MaxFileSizeMB: 100
HR.Enabled: true
HR.MaxEmployeesPerTenant: -1
Webhooks.Enabled: true
Webhooks.MaxSubscriptions: -1
Storage.MaxFileSizeMB: 100
Storage.TotalStorageGB: 500
API.RateLimitPerMinute: -1
```

---

## Chapter 15: Summary — What This System Gives NEXORA

1. **One Click Onboarding**: Select an Edition → tenant is fully configured
2. **Safe Mass Updates**: Change an Edition → rollout via versioning + policy (Immediate/AtRenewal/Staged/Scheduled) with mandatory impact report gate before publish (Ch 29B)
3. **Revenue Tiers**: Different prices with feature gates built into APIs
4. **White-Label Reseller Platform**: Tenants create branded plans for customers
5. **Zero-Code Module Gating**: CLI auto-tags features → Edition-controlled module access
6. **Pooled Resource Management**: Total pools across entire tenant trees
7. **Flexible Override System**: Per-tenant custom deals
8. **Cascade Safety**: Downgrade → BFS cascade cleans up using existing handlers
9. **Unlimited Depth Retail**: Resellers of resellers, each constrained by parent
10. **Free Trials for Any Plan**: Configurable trial periods with auto-fallback
11. **Upgrade Trials**: "Try Premium" while keeping Pro base, with seamless revert
12. **Module-Level Trials**: Trial individual modules without full plan upgrade
13. **Concurrent Trial Stacking**: Multiple trials merge with "take the best" logic
14. **Smart Resource Reconciliation**: GracefulFreeze/SoftDeactivate/SoftDelete on trial end
15. **Auto-Restore on Subscribe**: Resources tagged during reconciliation are auto-restored
16. **Trial Abuse Prevention**: Cooldowns, max attempts, payment method requirements
17. **Better Than Everyone**: No other platform (Salesforce, ABP, Azure) offers stacked trials with automatic resource reconciliation and auto-restore

---

# 🔄 PART II: Trial & Subscription Lifecycle

---

## Chapter 16: The Subscription & Trial Data Model

Before explaining trials, we need to understand what data structures support them.

### The `TenantSubscription` Entity (NEW)

Every tenant can have **multiple subscriptions** — one active base subscription, plus zero or more trial/add-on subscriptions running concurrently.

```
TenantSubscription
├── Id (Guid)
├── TenantId (Guid)
├── EditionId (Guid) — the plan this subscription is for
├── Type (enum):
│   ├── "Base"        — the tenant's primary subscription
│   ├── "Trial"       — a temporary trial (full plan or module add-on)
│   └── "AddOn"       — a purchased add-on module
├── Status (enum):
│   ├── "Active"      — currently in effect
│   ├── "Trialing"    — in trial period
│   ├── "PastDue"     — payment failed, in grace period
│   ├── "Suspended"   — suspended (grace expired or admin action)
│   ├── "Canceled"    — canceled by user
│   └── "Expired"     — trial ended without conversion
├── StartDate (DateTime)
├── EndDate (DateTime, nullable) — null = indefinite subscription
├── TrialEndsAt (DateTime, nullable) — when the trial period expires
├── GracePeriodEndsAt (DateTime, nullable) — after trial/payment failure
├── AutoRenew (bool) — auto-charge at period end?
├── FallbackEditionId (Guid, nullable) — what to fall back to on expiry
├── FallbackBehavior (enum):
│   ├── "Downgrade"   — switch to FallbackEditionId
│   ├── "Suspend"     — suspend the tenant (login only, no features)
│   ├── "Block"       — block all access entirely
│   └── "FreeEssentials" — fall to a system-wide free plan
├── StripeSubscriptionId (string, nullable) — for payment integration
├── CreatedByTenantId (Guid, nullable) — if a retailer gave this trial
└── Navigation: Tenant, Edition, FallbackEdition
```

### How Multiple Subscriptions Merge (The "Effective Features" Calculation)

A tenant can have multiple active subscriptions at the same time. The system merges them:

```
Tenant "AcmeCorp" has:
1. Base Subscription → "ERP Pro" (ERP.Enabled=true, Chat.Enabled=false, MaxAdmins=25)
2. Trial Subscription → "Premium System" (ERP.Enabled=true, Chat.Enabled=true, MaxAdmins=200)
   TrialEndsAt: 2024-03-15

EFFECTIVE FEATURES (merge rule: TAKE THE BEST):
├── ERP.Enabled = true    (both have it)
├── Chat.Enabled = true   (trial has it, base doesn't → grant during trial)
├── MaxAdmins = 200       (trial has higher → use higher during trial)
└── ... all other features from highest subscription
```

### Merge Rules

| Feature Type | Merge Strategy |
|-------------|----------------|
| Boolean | `OR` — if ANY active subscription has `true`, the feature is true |
| Numeric | `MAX` — take the highest value from all active subscriptions |
| String | Priority: Trial > AddOn > Base (trial wins if exists) |
| `-1` (unlimited) | `-1` always wins (unlimited beats any number) |

---

## Chapter 17: Free Trial Scenarios — Every Possible Case

### Scenario A: New Customer Signs Up for a Free Trial of "Pro"

```mermaid
stateDiagram-v2
    [*] --> Trialing: Signs up for Pro trial
    Trialing --> Active: Subscribes before trial ends
    Trialing --> GracePeriod: Trial ends, didn't subscribe
    GracePeriod --> Active: Subscribes during grace
    GracePeriod --> Fallback: Grace expires
    Fallback --> Downgraded: FallbackEditionId exists
    Fallback --> Suspended: No fallback, FallbackBehavior=Suspend
    Fallback --> Blocked: No fallback, FallbackBehavior=Block
    Downgraded --> Active: Later subscribes to Pro
    Suspended --> Active: Later subscribes
```

```
Step 1: Customer signs up
  → TenantSubscription {
      Type: "Trial",
      Status: "Trialing",
      EditionId: "Pro",
      TrialEndsAt: now + 14 days,
      GracePeriodEndsAt: null (set when trial ends),
      FallbackEditionId: "Free-Essentials",
      FallbackBehavior: "Downgrade"
    }

Step 2: During trial
  → Customer gets ALL Pro features (Chat, ERP, 25 admins, etc.)
  → Frontend shows: "Trial: 7 days remaining" banner
  → System sends: email at 3 days before expiry

Step 3a: Customer subscribes before trial ends
  → TenantSubscription.Status = "Active"
  → TenantSubscription.TrialEndsAt = null (no longer relevant)
  → TenantSubscription.StripeSubscriptionId = "sub_xxx"
  → Nothing else changes. Seamless transition.

Step 3b: Trial ends, customer didn't subscribe
  → Background job detects TrialEndsAt < now
  → Sets GracePeriodEndsAt = now + 3 days (configurable)
  → Status = "PastDue"
  → Frontend shows: "Your trial has expired. Subscribe within 3 days
     to keep your data, or you'll be moved to the Free plan."
  → Email notification sent

Step 4: Grace period expires
  → Background job runs TrialReconciliation
  → Reads FallbackBehavior = "Downgrade"
  → Reads FallbackEditionId = "Free-Essentials"
  → EXECUTES THE DOWNGRADE (see Chapter 19 for exactly what happens)
```

### Scenario B: Existing Pro Customer Trials "Premium" (Upgrade Trial)

This is the complex one you described — you're already a paying Pro customer, and you want to "test drive" Premium for 2 weeks.

```
Current state:
  Base Subscription: "ERP Pro" (Active, Chat=false, MaxAdmins=25)

Customer clicks "Try Premium for 14 days":
  → NEW TenantSubscription {
      Type: "Trial",
      Status: "Trialing",
      EditionId: "Premium System",  ← the upgraded plan
      TrialEndsAt: now + 14 days,
      FallbackEditionId: null,  ← null means "revert to base only"
      FallbackBehavior: "Downgrade"
    }

During the 14-day trial:
  Effective features = MERGE(Pro, Premium) = Premium wins on everything
  Customer sees: Chat module (Premium has it), 200 admin limit, etc.
  Frontend banner: "Premium Trial: 10 days remaining"

After trial ends (didn't subscribe):
  → Trial subscription status → "Expired"
  → Trial subscription is DEACTIVATED (not deleted — kept for history)
  → FallbackEditionId is null → system reverts to base subscription only
  → Effective features = Pro ONLY
  → RESOURCE CONFLICT RESOLUTION RUNS (see Chapter 19)
```

### Scenario C: Pro ERP Customer Trials "CRM Pro" Module (Cross-Module Trial)

```
Current:
  Base: "ERP Pro" (ERP.Enabled=true, CRM.Enabled=false)

Customer clicks "Try CRM Pro for 14 days":
  → NEW TenantSubscription {
      Type: "Trial",
      EditionId: "CRM Pro Add-On",  ← a module-level edition
      TrialEndsAt: now + 14 days,
      FallbackBehavior: "Downgrade"
    }

During trial:
  Effective = MERGE(ERP Pro, CRM Pro Add-On)
  → ERP.Enabled = true (from base)
  → CRM.Enabled = true (from trial)
  → Customer uses both ERP and CRM

After trial, didn't subscribe:
  → Trial expires
  → CRM.Enabled = false (only base remains)
  → ALL CRM data created during trial → handled by reconciliation
```

### Scenario D: Pro ERP + CRM Trial + ALSO Trials "Premium System"

```
Subscriptions stack:
1. Base: "ERP Pro" (Active)
2. Trial: "CRM Pro Add-On" (Trialing, 5 days left)
3. Trial: "Premium System" (Trialing, 12 days left)

Effective features = MERGE(ERP Pro, CRM Pro Add-On, Premium System)
  → Everything Premium has + CRM from the add-on trial

Day 5: CRM trial expires first
  → CRM add-on deactivated
  → But Premium System ALSO has CRM.Enabled = true!
  → Effective: still has CRM (from Premium trial)

Day 12: Premium trial expires
  → Premium trial deactivated
  → Effective: only "ERP Pro" base remains
  → NOW CRM.Enabled = false (neither base nor any trial has it)
  → Full reconciliation runs for CRM resources
```

---

## Chapter 18: The Trial Configuration Model

### Edition-Level Trial Settings

Each Edition can have trial configuration:

```
Edition
├── ... existing fields ...
├── TrialDays (int, nullable) — null = no trial available
├── TrialGraceDays (int) — default 3
├── TrialAutoSubscribe (bool) — if true + payment method on file → auto-charge
├── TrialFallbackEditionId (Guid, nullable) — default fallback plan
├── TrialFallbackBehavior (enum) — default behavior on trial end
├── TrialMaxPerTenant (int) — how many times can a tenant trial this? (default: 1)
├── TrialRequiresPaymentMethod (bool) — require CC before starting trial?
└── TrialCooldownDays (int) — days before same tenant can trial again
```

### Example Configurations

```yaml
# Pro Plan — generous trial
Pro:
  TrialDays: 14
  TrialGraceDays: 3
  TrialAutoSubscribe: false
  TrialFallbackEditionId: "free-essentials-id"
  TrialFallbackBehavior: Downgrade
  TrialMaxPerTenant: 1
  TrialRequiresPaymentMethod: false
  TrialCooldownDays: 90

# Premium Plan — requires commitment
Premium:
  TrialDays: 7
  TrialGraceDays: 0  ← NO grace, immediate fallback
  TrialAutoSubscribe: true  ← auto-charges if CC on file
  TrialFallbackEditionId: null  ← reverts to whatever base they have
  TrialFallbackBehavior: Downgrade
  TrialMaxPerTenant: 2  ← can trial twice (maybe they weren't ready first time)
  TrialRequiresPaymentMethod: true  ← must add CC before trial starts
  TrialCooldownDays: 180  ← 6 months before re-trial

# CRM Add-On — module-level trial
CRM Pro Add-On:
  TrialDays: 21  ← longer for complex module
  TrialGraceDays: 7
  TrialAutoSubscribe: false
  TrialFallbackBehavior: Downgrade  ← just removes the module
  TrialMaxPerTenant: 1
  TrialRequiresPaymentMethod: false
```

---

## Chapter 19: Resource Conflict Resolution on Trial End (The Nuclear Chapter)

This is the hardest problem. When a trial ends and the tenant falls back to a lower plan, what happens to all the resources they created using the trial's higher features and quotas?

### Problem Category 1: Quota Overflow

```
During Premium trial (MaxAdmins = 200):
  Tenant created 150 admins

After fallback to Pro (MaxAdmins = 25):
  150 admins exist, but limit is now 25
  WHAT DO WE DO WITH 125 EXCESS ADMINS?
```

### Resolution Strategy: Configurable "OverflowPolicy"

```
OverflowPolicy (per-feature, configurable on Edition):
├── "GracefulFreeze"  — excess resources become READ-ONLY
├── "SoftDeactivate"  — excess resources are soft-deactivated (newest first)
├── "SoftDelete"      — excess resources are soft-deleted (recoverable)
├── "HardBlock"       — block ALL actions until tenant reduces manually
└── "Ignore"          — allow the excess to exist, just prevent NEW creates
```

#### GracefulFreeze (Recommended Default)

```
150 admins exist, limit is 25.
System sorts admins by CreatedAt (newest first).
The 125 newest admins are marked "Frozen":
  → They can still LOG IN (read-only access)
  → They CANNOT create, update, or delete anything
  → Frontend shows them a banner: "Your account is frozen. 
    Contact your admin to upgrade or remove excess users."
  
The tenant admin sees: "125 admin accounts are frozen.
  Upgrade to Pro+ or delete excess admins to restore full access."

NO DATA IS LOST. Everything is recoverable.
```

#### SoftDeactivate

```
150 admins exist, limit is 25.
System marks 125 newest admins as IsActive = false.
  → They CANNOT log in at all
  → Their data remains intact
  → Tenant admin can manually choose which 25 to keep active
  → Or upgrade to restore all
```

#### SoftDelete (With Auto-Restore)

```
150 admins exist, limit is 25.
System soft-deletes 125 newest admins.
  → They go to RecycleBin (your existing soft-delete system!)
  → Standard retention applies (e.g., 90 days before hard delete)
  → If tenant subscribes within retention window → AUTO-RESTORE

The auto-restore trigger:
  When subscription changes from Expired → Active:
    1. Check RecycleBin for items with Tag = "TrialExpiry:{subscriptionId}"
    2. Auto-restore all of them
    3. Notify tenant: "Your {count} items have been restored!"
```

### Problem Category 2: Feature Rollback (Module Access Removed)

```
During Premium trial:
  Tenant had Chat.Enabled = true
  Created 50 chat channels, 5000 messages

After fallback to Pro (Chat.Enabled = false):
  WHAT HAPPENS TO THE CHAT DATA?
```

#### Resolution: Feature-Level Rollback Policy

```
Feature-Level Rollback Policies:

Chat.Enabled:
  OnDisable: "Preserve"
  → All chat data stays in DB (channels, messages)
  → Chat API returns 403 "Feature not available"
  → Frontend hides Chat menu
  → If they subscribe later, ALL data reappears instantly
  → No deletion, no restoration needed

Identity.CanRetail (Tenant making sub-tenants):
  OnDisable: "CascadeSoftDelete"
  → All child tenants created during the trial are soft-deleted
  → Their admins, roles, permissions → soft-deleted (cascade)
  → RecycleBin tag: "TrialExpiry:{subscriptionId}"
  → If subscribes → AUTO-RESTORE entire tenant tree

ERP.AdvancedReporting:
  OnDisable: "Preserve"
  → Saved report configs stay in DB
  → Report endpoints return 403
  → Subscribe again → reports available instantly
```

### Problem Category 3: The Tenant Sub-Tree Problem (Your Exact Scenario)

```
Pro ERP plan has: Identity.CanRetail = false, MaxDirectChildTenants = 0
Premium plan has: Identity.CanRetail = true, MaxDirectChildTenants = 100

During Premium trial:
  Tenant creates 15 child tenants, each with admins, roles, data

After fallback to Pro:
  Identity.CanRetail = false
  MaxDirectChildTenants = 0
  But 15 child tenants EXIST!
```

#### Resolution: The Trial Snapshot + Reconciliation System

```
When a trial starts, the system takes a "Pre-Trial Snapshot":
{
  subscriptionId: "trial-xyz",
  tenantId: "acme-corp",
  snapshotAt: "2024-03-01",
  resourceCounts: {
    admins: 20,
    roles: 5,
    childTenants: 0,
    chatChannels: 0,
    invoices: 340
  }
}

When the trial ends, the Reconciliation Job compares:
  Current state:  { admins: 85, childTenants: 15, chatChannels: 50 }
  Pre-trial snap: { admins: 20, childTenants: 0,  chatChannels: 0  }
  Base plan max:  { admins: 25, childTenants: 0,  chatChannels: 0  }

  Admins:
    Pre-trial: 20, current: 85, base limit: 25
    20 ≤ 25 → original admins are safe
    85 - 20 = 65 trial-created admins → apply OverflowPolicy
    Result: 5 original + 20 base-allowed = 25 kept active
            60 excess → SoftDeactivated (tagged for auto-restore)

  Child Tenants:
    Pre-trial: 0, current: 15, base allows: 0
    ALL 15 were created during trial
    result: ALL 15 → CascadeSoftDelete (with tag for auto-restore)

  Chat Channels:
    Pre-trial: 0, current: 50, base allows: 0
    Chat.Enabled = false on base → "Preserve" policy
    Data stays, API blocked, no deletion
```

---

## Chapter 20: The TrialReconciliation Background Job

### What It Does

Runs every minute (or configurable interval). Checks for subscriptions where:
- `Status = "Trialing"` AND `TrialEndsAt < now`
- `Status = "PastDue"` AND `GracePeriodEndsAt < now`

### The Reconciliation Flow

```
For each expired subscription:

1. CHECK AUTO-SUBSCRIBE
   If TrialAutoSubscribe = true AND tenant has payment method:
     → Charge the payment method (via Stripe)
     → If charge succeeds: Status = "Active" → DONE, no reconciliation
     → If charge fails: continue to fallback

2. SET GRACE PERIOD (if not already set)
   If GracePeriodEndsAt is null:
     → GracePeriodEndsAt = now + TrialGraceDays
     → Status = "PastDue"
     → Send notification to tenant admin
     → WAIT (don't reconcile yet)

3. GRACE EXPIRED → EXECUTE FALLBACK
   
   3a. Determine target state:
       If FallbackEditionId exists → target = FallbackEdition features
       Else if other active subscriptions exist → target = MERGE(remaining)
       Else if FallbackBehavior = "FreeEssentials" → target = Free plan
       Else if FallbackBehavior = "Suspend" → target = minimal (login only)
       Else if FallbackBehavior = "Block" → target = nothing

   3b. Take pre-trial snapshot difference
   
   3c. For each feature where current > target:
       → Apply the feature's OverflowPolicy / RollbackPolicy
       
   3d. Update TenantPermissions (remove permissions for disabled features)
       → Use EXISTING UpdateTenantPermissionsCommandHandler BFS cascade!
       
   3e. Update subscription status:
       → Trial subscription: Status = "Expired"
       → If Suspend: Tenant.IsSuspended = true
       → If Block: Tenant.IsActive = false

4. SEND NOTIFICATIONS
   → Email to tenant admin with summary of changes
   → In-app notification with "Subscribe to restore" CTA
   → Audit log entry with full reconciliation details

5. TAG AFFECTED RESOURCES
   → All soft-deleted/deactivated resources tagged with:
     TrialExpiryTag = "trial:{subscriptionId}"
   → Used for auto-restore if they subscribe later
```

### Auto-Restore When They Subscribe

```
Tenant subscribes to Premium after trial expired:

1. New subscription created: Status = "Active"
2. System checks for TrialExpiryTags:
   SELECT * FROM RecycleBin 
   WHERE Tag LIKE 'trial:%' AND TenantId = @tenantId

3. For each tagged resource:
   → Restore from RecycleBin
   → Reactivate if SoftDeactivated
   → Unfreeze if GracefulFrozen

4. Recalculate TenantPermissions based on new effective features
5. Invalidate feature cache
6. Notify tenant: "Welcome back! {X} resources have been restored."
```

---

## Chapter 21: Trial Edge Cases (The Final Frontier)

### Edge Case T1: Tenant on Trial Creates Sub-Tenants Who Also Start Trials

```
AcmeCorp trials Premium (CanRetail = true)
  → Creates "SmallBiz" child tenant on a retail plan
    → SmallBiz itself trials "AdvancedReporting Add-On"

AcmeCorp's trial expires:
  → CanRetail reverts to false
  → SmallBiz must be soft-deleted (created during trial)
  → SmallBiz's OWN trial is force-expired first
  → Then SmallBiz is soft-deleted with its trial state saved
  → If AcmeCorp subscribes → SmallBiz restored WITH its trial state
```

### Edge Case T2: Two Overlapping Trials With Conflicting Quotas

```
Tenant has:
  Base: Pro (MaxAdmins = 25)
  Trial A: Premium (MaxAdmins = 200), expires Day 10
  Trial B: Enterprise (MaxAdmins = 500), expires Day 20

Day 1-10: MaxAdmins = MAX(25, 200, 500) = 500
Tenant creates 300 admins

Day 10: Trial A expires
  → Effective: MAX(25, 500) = 500 → still 500 (Enterprise trial still active)
  → NO reconciliation needed (no overflow)

Day 20: Trial B expires
  → Effective: 25 (Pro base only)
  → 300 admins vs limit of 25 → RECONCILIATION RUNS
  → 275 excess admins handled per OverflowPolicy
```

### Edge Case T3: Trial of Module That Has Pooled Quotas

```
Retailer on Enterprise (TotalAdminPool = 20,000)
Trials "Mega Enterprise" (TotalAdminPool = 50,000)

During trial:
  Creates 30,000 admins across children (within 50,000 pool)

Trial ends, back to 20,000 pool:
  30,000 admins vs 20,000 pool → 10,000 excess

Resolution:
  Sort all children by newest-first
  Start deactivating newest admins from newest children
  Until total pool usage ≤ 20,000
  Tag all deactivated: "trial:{subscriptionId}"
```

### Edge Case T4: Retailer Gives Trial of Their Custom Plan

```
TechDistributor (Enterprise Reseller) creates a retail plan "TD-Trial":
  TrialDays: 14
  Features: ERP + Chat

TechDistributor creates child tenant "NewClient" on TD-Trial as trial:
  → TenantSubscription {
      Type: "Trial",
      CreatedByTenantId: TechDistributor.Id,  ← retailer-initiated trial
      EditionId: "TD-Trial",
      TrialEndsAt: now + 14 days,
      FallbackBehavior: "Suspend"  ← TD chose to suspend, not delete
    }

After 14 days:
  NewClient is suspended (can only log in)
  TechDistributor sees: "NewClient trial expired. Convert or remove?"
  TechDistributor can: assign permanent plan, extend trial, or delete tenant
```

### Edge Case T5: Prevent Trial Abuse

```
Tenant "Freeloader" trials Pro, creates 1000 invoices.
Trial expires, falls to Free (0 invoice access).
Waits 90 days (cooldown).
Trials Pro AGAIN, creates 1000 more invoices.
Repeat forever.

Prevention mechanisms:
1. TrialMaxPerTenant = 1 → can only trial ONCE (ever)
2. TrialCooldownDays = 365 → 1 year between trials
3. TrialRequiresPaymentMethod = true → serious users only
4. TrialDataCarry = false (configurable per edition):
   If false, trial-created data is PURGED (not just soft-deleted) 
   after retention period, even if they trial again later.
   New trial = clean slate.
5. Backend flag: Tenant.HasTrialedEditions = ["Pro", "Premium"]
   → If "Pro" is in the list AND TrialMaxPerTenant reached → BLOCKED
```

### Edge Case T6: Notification Timeline

```
Day 0:  Trial starts
Day 1:  Welcome email with "Getting Started" guide
Day 7:  (midpoint) "How's your trial going?" email with feature highlights
Day 11: "3 days remaining" banner + email (matches Stripe's trial_will_end webhook)
Day 13: "Last day!" urgent notification
Day 14: Trial expires
        "Your trial has expired. Subscribe to keep using {features}" 
Day 14-17: Grace period (3 days)
        "Grace period: {X} days remaining to subscribe"
Day 17: Grace expires → fallback executed
        "Your account has been downgraded to {FallbackPlan}"
Day 47: (30 days post-expiry)
        "We miss you! Here's a 20% discount on {TrialedPlan}" (optional re-engagement)
```

---

# 🏗️ PART III: Architectural Validation & Hardening

> All claims about the existing Identity module and its current services (hierarchy, BFS cascade, guardian rules, permission cache, quota service) are validated against the codebase. Entitlements, editions, subscriptions, trials, and rollout policies are proposed designs and not yet implemented. Each claim is labeled ✅ (confirmed by code), ⚠️ (recommended), or ❌ (missing) in the matrices below.

---

## Chapter 22: Reality Check Matrix — Analysis vs. Actual Code

### Identity Domain Entities

| Component | Analysis Claim | Status | Where in Code |
|-----------|---------------|--------|---------------|
| `Tenant` entity | Hierarchical org with `ParentTenantId`, `HierarchyLevel`, `HierarchyPath` | ✅ Implemented | [Tenant.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Tenant.cs) |
| `TenantSettings` | Quotas + security + branding | ✅ Implemented | [TenantSettings.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/TenantSettings.cs) |
| `Permission` entity | Resource/Action/Category/IsSystem/DefaultScope | ✅ Implemented | [Permission.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Permission.cs) |
| `Permission.RequiredModule` | Core metadata tag linking permission to a module | ❌ Not yet implemented | — (Planned in Phase 0, see Ch 29A) |
| `TenantPermission` | Junction with audit trail (AssignedBy/At) | ✅ Implemented | [TenantPermission.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/TenantPermission.cs) |
| `Role` | Scoped with `IsTenantSuperAdmin`, `IsDefaultRole`, `IsPermissionLocked`, `Priority` | ✅ Implemented | [Role.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Role.cs) |
| `RolePermission` | ABAC-ready with `ScopeOverride`, `RestrictedFieldsJson` | ✅ Implemented | [RolePermission.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/RolePermission.cs) |
| `Tenant.EditionId` | Links tenant to a plan | ❌ Missing | — (**CORRECT**: it belongs in Entitlements, not Identity) |

### Services & Infrastructure

| Component | Analysis Claim | Status | Where in Code |
|-----------|---------------|--------|---------------|
| Quota enforcement | Per-tenant MaxAdmins/MaxRoles/MaxSubTenants with parent inheritance | ✅ Implemented | [TenantQuotaService.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantQuotaService.cs) (179 lines) |
| Pooled quotas (TotalAdminPool) | Cross-tree counting | ❌ Missing | Future Entitlements concern |
| AdminPoolMode | shared/separate/per_child | ❌ Missing | Future Entitlements concern |
| Permission cascade (BFS) | Nuke-and-re-insert + BFS cascade through children + roles | ✅ Implemented | [UpdateTenantPermissionsCommandHandler.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Commands/Tenant/UpdateTenantPermissionsCommandHandler.cs) |
| Guardian service | 9 rules protecting admins/roles from dangerous ops | ✅ Implemented | [TenantGuardianService.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantGuardianService.cs) (393 lines) |
| Permission cache | In-memory with sliding/absolute expiry + global eviction | ✅ Implemented | [AdminPermissionCache.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/AdminPermissionCache.cs) (291 lines) |
| Hierarchy service | Materialized path + O(1) ancestor check + 5-min cache | ✅ Implemented | [TenantHierarchyService.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantHierarchyService.cs) |
| Domain events | TenantCreated, AdminCreated, RoleCreated, PermissionCreated | ✅ Implemented | [IdentityEvents.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Events/IdentityEvents.cs) |
| Role audit events | 5 rich audit records for role changes | ✅ Implemented | [RoleEvents.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Events/RoleEvents.cs) |
| Soft delete + RecycleBin | Recoverable deletions with cleanup job | ✅ Implemented | `ISoftDeletable` + [HardDeleteCleanupJob.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/BackgroundJobs/HardDeleteCleanupJob.cs) |
| MediatR pipeline | Validation + Logging + Caching behaviors | ✅ Implemented | [Core.Application/Behaviors/](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Core/Core.Application/Behaviors/) |
| Restricted fields auth | ABAC field-level access via authorization filter | ✅ Implemented | [RestrictedFieldsAuthorizationFilter.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Filters/RestrictedFieldsAuthorizationFilter.cs) |
| Seeder infrastructure | Permissions, roles, admins, menus seeded on startup | ✅ Implemented | [Persistence/Seeding/](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/) |
| Distributed cache | Redis or multi-instance cache | ❌ Missing | In-memory only. Acceptable today, needed at scale. |

### Entitlements / SaaS Components (All Expected to be Missing)

| Component | Status | Risk if Ignored | Minimal Safe Path |
|-----------|--------|-----------------|-------------------|
| `Feature` entity | ❌ Missing | No module gating. All permissions visible to all tenants. | Add to Entitlements module |
| `Edition` entity | ❌ Missing | No subscription tiers. Single-plan platform. | Add to Entitlements module |
| `EditionFeature` junction | ❌ Missing | Can't map features to plans. | Add to Entitlements module |
| `TenantSubscription` entity | ❌ Missing | No trial/subscription lifecycle. | Add to Entitlements module |
| `TenantFeatureOverride` | ❌ Missing | No per-tenant custom deals. | Add to Entitlements module |
| `IFeatureChecker` service | ❌ Missing | No runtime feature evaluation. | Define in Core, implement in Entitlements |
| Feature cache | ❌ Missing | N+1 DB queries on feature checks. | Same pattern as `AdminPermissionCache` |
| Trial reconciliation job | ❌ Missing | No automated trial expiry handling. | Background job in Entitlements |
| Downgrade reconciliation | ❌ Missing | No automated resource cleanup on plan change. | Calls Identity's existing public commands |

> **Verdict**: Identity is **surgically clean** — zero SaaS/commercial logic. All entitlement concerns are correctly absent. The existing code is the strongest possible foundation.

---

## Chapter 23: Boundary Contract — Identity vs. Entitlements

### Two Bounded Contexts, Strictly Isolated

```
┌──────────────────────────────────────┐    ┌────────────────────────────────────┐
│        IDENTITY MODULE               │    │    ENTITLEMENTS MODULE (Future)     │
│     (Security Boundary)              │    │    (Commercial Boundary)           │
│                                      │    │                                    │
│  Owns:                               │    │  Owns:                             │
│  • Tenant (who they are)             │    │  • Edition (what they bought)      │
│  • Admin (authenticated user)        │    │  • Feature (toggleable feature)   │
│  • Role (permission bundle)          │    │  • TenantSubscription (plan)      │
│  • Permission (action right)         │    │  • EditionFeature (junction)      │
│  • TenantPermission (pool)           │    │  • TenantFeatureOverride          │
│  • TenantSettings (security cfg)     │    │  • TrialSnapshot                  │
│  • UserGroup (GBAC)                  │    │                                    │
│  • RefreshToken, OTP, 2FA            │    │  Reads (never writes):             │
│                                      │    │  • Tenant (by ID only)            │
│  Never knows about:                  │    │  • Permission (for tagging)       │
│  • Editions, Subscriptions           │    │  • Counts (admins, roles, etc.)   │
│  • Trials, Feature toggles           │    │                                    │
│  • Quotas beyond TenantSettings      │    │  Integration:                      │
│                                      │    │  • Publishes domain events         │
│  Publishes:                          │    │  • Calls Identity commands for     │
│  • TenantCreatedEvent                │    │    cascade operations              │
│  • AdminCreatedEvent                 │    │                                    │
│  • PermissionsRevokedEvent           │    │  Exposes:                          │
│                                      │    │  • IFeatureChecker                 │
│  Exposes:                            │    │  • IEditionService                 │
│  • ITenantRepository (read-only)     │    │  • ISubscriptionService            │
│  • Count methods for quotas          │    │  • IQuotaEnforcementService        │
└──────────────────────────────────────┘    └────────────────────────────────────┘
                    │                                          │
                    └───────── @core/contracts/ ───────────────┘
                       (Shared interfaces + events in Core)
```

### The 6 Inviolable Rules

| # | Rule | Why It Must Never Be Violated |
|---|------|-------------------------------|
| 1 | **Identity MUST NEVER reference Entitlements** | Creates circular dependency. Identity must operate standalone. |
| 2 | **Entitlements MUST NEVER write to Identity tables directly** | Bypasses domain invariants (Guardian rules, audit logging). |
| 3 | **`Tenant` MUST NEVER have an `EditionId` field** | Editions are mutable commercial concerns. `TenantSubscription` in Entitlements owns this mapping. |
| 4 | **`Permission` MAY have `RequiredModule` as shared Core metadata** | A nullable string set by each module's seeder, read by Entitlements, ignored by Identity's business logic. See Chapter 29A for full justification. |
| 5 | **`TenantSettings` quotas remain as override layer** | Entitlements reads them but never modifies them. Edition features provide primary source; TenantSettings provides the override. |
| 6 | **Feature checks MUST NOT be embedded in Identity handlers** | Identity only checks permissions and quotas. Feature checks run as MediatR pipeline behavior via `IFeatureChecker`. |

### How Entitlements Connects Without Coupling

```
PATTERN 1: Shared Core Interfaces
  Core.Application defines:
    public interface IFeatureChecker {
        Task<bool> IsEnabledAsync(Guid tenantId, string featureName);
        Task<int> GetLimitAsync(Guid tenantId, string featureName);
    }
  
  Entitlements.Infrastructure implements it.
  Identity never references it.
  Host API registers it in DI.

PATTERN 2: Domain Events
  Core.Domain defines shared events:
    EditionChangedEvent(Guid tenantId, Guid oldEditionId, Guid newEditionId)
  
  Entitlements publishes them.
  Identity subscribes via event handler → calls UpdateTenantPermissionsCommand.
  No direct dependency. Clean event-driven integration.

PROOF: Identity operates standalone:
  If Entitlements module is not deployed:
  1. TenantSettings quotas still work (hardcoded per-tenant, as today)
  2. Permissions are manually assigned (as today)
  3. No IFeatureChecker registered → behavior is a no-op
  4. Everything works exactly as it does RIGHT NOW
```

---

## Chapter 24: Hyper-Scale Architectural Audit

### Audit Dimension 1: Cross-Tenant Isolation

```
CURRENT STATE:
  ✅ All entities have TenantId. Queries filter by tenant.
  ✅ TenantHierarchyService validates cross-tenant access.
  ⚠️ No EF Core global query filter for TenantId.
  
RISK: Without a global query filter, a bug in any new query handler
  could accidentally return cross-tenant data. A single missed 
  .Where(x => x.TenantId == ...) = data breach.

RECOMMENDATION (Phase 0):
  Add an EF Core IModelCustomizer that auto-applies:
    .HasQueryFilter(x => x.TenantId == _currentTenantId)
  Disabled only for super-admin cross-tenant operations.
  
IMPACT: Eliminates entire class of multi-tenancy bugs forever.
```

### Audit Dimension 2: Permission Evaluation Performance

```
CURRENT STATE:
  ✅ Cache hit: In-memory HashSet<string>.Contains() — O(1)
  ✅ Cache miss: DB round-trip → full reload into cache
  ✅ Invalidation: Per-admin + global eviction via CancellationToken
  ⚠️ In-memory only (not distributed)

RISK: With multiple API instances behind a load balancer,
  permission changes on Instance A won't reach Instance B
  for up to 30 minutes (absolute expiry).

MITIGATION (Phase 3, when needed):
  Option A: Replace IMemoryCache with IDistributedCache (Redis)
  Option B: Add Redis pub/sub channel for invalidation signals
  
  The IAdminPermissionCache interface is clean enough to 
  swap implementations without touching any consumers.
```

### Audit Dimension 3: Concurrency & Race Conditions

```
CURRENT STATE:
  ✅ Permission cascade: BFS within single SaveChangesAsync transaction
  ⚠️ Quota checks: soft check (count → compare → create)
  
THE RACE:
  Thread A: CanCreateAdminAsync → count=49, max=50 → ✅ allowed
  Thread B: CanCreateAdminAsync → count=49, max=50 → ✅ allowed
  Both create → count=51, max=50 → QUOTA VIOLATED!

FIX (Phase 0):
  DEFAULT: Reservation Tokens + Counter Rows + Outbox
    See Chapter 29D for full 8-step flow.
    Zero race conditions. Zero leaked side-effects.
  
  FALLBACK: Serializable COUNT-based check within transaction
    Use ONLY when QuotaCounter infrastructure is not yet deployed.
    Creates row-level contention under load.
```

### Audit Dimension 4: Idempotency

```
CURRENT STATE:
  ✅ PermissionSeeder: idempotent (upsert by Resource+Action)
  ✅ RoleAndAdminSeeder: idempotent (check-before-create)
  ⚠️ Command handlers: NOT idempotent by default

RISK: Network retry on CreateTenantCommand → duplicate tenant.

FIX (Phase 1):
  Add IdempotencyKey to critical commands:
    public record CreateTenantCommand {
      Guid? IdempotencyKey { get; init; }
      // ...
    }
  Handler checks: if (key exists in DB) return existing result.
```

### Audit Dimension 5: Audit Logging Robustness

```
CURRENT STATE:
  ✅ AuditableEntity: CreatedBy/At, ModifiedBy/At on ALL entities
  ✅ TenantGuardianService: logs blocked actions to audit trail
  ✅ Role audit events: 5 rich audit records (assignment, removal, sync, etc.)
  ✅ AuditLog entity: append-only (no soft delete)
  ✅ Interceptor-based: automatic, can't be bypassed

VERDICT: Excellent. One of the strongest audit systems reviewed.
```

### Audit Dimension 6: Emergency Security

```
CURRENT STATE:
  ✅ Admin deactivation: SetAdminActiveCommandHandler → instant
  ✅ Refresh token revocation: RefreshToken can be revoked in DB
  ✅ Global cache flush: AdminPermissionCache.InvalidateAll()
  ⚠️ JWT blacklist: JWTs valid until expiry (~15 min)

RISK: Compromised JWT remains valid for up to 15 minutes.

ACCEPTABLE TODAY: Short-lived tokens (15 min) + refresh tokens
  provide reasonable security. JWT blacklist (Redis set) would
  reduce the window to seconds, but adds complexity.

FUTURE (if needed): Add JWT ID (jti) to a Redis blacklist on
  emergency revocation. Check jti on each request via middleware.
```

### Audit Dimension 7: Schema Evolution & Zero-Downtime Migration

```
CURRENT STATE:
  ✅ EF Core migrations in Identity.Infrastructure/Migrations/
  ✅ Multi-DB support: SQL Server, Oracle, PostgreSQL
  ✅ Adding new tables/columns is always safe (additive migration)

KEY INSIGHT:
  The TenantSettings migration plan (Chapter 7) is SAFE because
  it proposes keeping TenantSettings as an override layer.
  No breaking schema change. No data loss. Can be done with
  zero downtime using additive migrations.

  Entitlements module gets its OWN DbContext and own migrations.
  It never touches Identity's migration history.
```

### Audit Dimension 8: Event-Driven Extensibility

```
CURRENT STATE:
  ✅ 6 domain events: TenantCreated, AdminCreated, RoleCreated,
     PermissionCreated, AdminRoleAssigned, UserRegistered
  ✅ Via MediatR INotification (in-process)
  ⚠️ No external event bus (Kafka, RabbitMQ)
  
MISSING EVENTS (needed for Entitlements integration):
  • TenantPermissionsChangedEvent  — when BFS cascade runs
  • TenantSettingsChangedEvent     — when quotas change

FINE FOR NOW: In-process MediatR events are sufficient until
  the system needs to span multiple services. When needed,
  add MassTransit or similar outbox pattern on top of existing events.
```

---

## Chapter 25: Clean Entitlements Module Design (Reference Architecture)

### Physical Structure

```
src/Modules/Entitlements/
├── Entitlements.Domain/
│   ├── Entities/
│   │   ├── Feature.cs
│   │   │   ├── Name (string): "Chat.Enabled", "Identity.MaxAdmins"
│   │   │   ├── Type (enum): Boolean, Numeric, String
│   │   │   ├── DefaultValue (string): "false", "50", "basic"
│   │   │   ├── Module (string): "Chat", "Identity", "ERP"
│   │   │   ├── OverflowPolicy (enum): GracefulFreeze, SoftDeactivate, etc.
│   │   │   └── RollbackPolicy (enum): Preserve, CascadeSoftDelete
│   │   │
│   │   ├── Edition.cs
│   │   │   ├── Name, Description, IsSystem, IsRetired
│   │   │   ├── CreatedByTenantId (nullable → retailer-created)
│   │   │   ├── TrialDays, TrialGraceDays, TrialAutoSubscribe
│   │   │   ├── TrialFallbackEditionId, TrialFallbackBehavior
│   │   │   ├── TrialMaxPerTenant, TrialCooldownDays
│   │   │   └── TrialRequiresPaymentMethod
│   │   │
│   │   ├── EditionFeature.cs (EditionId + FeatureId + Value)
│   │   │
│   │   ├── Bundle.cs (name, scope)
│   │   ├── BundlePermissionRule.cs (code, grant/deny mode)
│   │   ├── BundleFeatureRule.cs (feature name, value)
│   │   ├── EditionBundle.cs (EditionId + BundleId)
│   │   │
│   │   ├── TenantSubscription.cs (tenantId, editionId, type, status, 
│   │   │   trial dates, grace period, fallback config, stripe IDs)
│   │   │
│   │   ├── TenantFeatureOverride.cs (tenantId + featureId + value)
│   │   │
│   │   └── TrialSnapshot.cs (subscriptionId, tenantId, 
│   │       resourceCounts JSON, snapshotAt)
│   │
│   ├── Interfaces/
│   │   ├── IFeatureRepository.cs
│   │   ├── IEditionRepository.cs
│   │   └── ISubscriptionRepository.cs
│   │
│   └── Events/
│       ├── EditionChangedEvent.cs
│       ├── TrialStartedEvent.cs
│       ├── TrialExpiredEvent.cs
│       └── SubscriptionChangedEvent.cs
│
├── Entitlements.Application/
│   ├── Commands/
│   │   ├── Edition/ (CRUD, assign to tenant)
│   │   ├── Feature/ (CRUD)
│   │   ├── Subscription/ (start trial, convert, cancel)
│   │   └── Reconciliation/ (trial expiry, downgrade)
│   ├── Queries/
│   │   ├── GetEffectiveFeaturesQuery.cs
│   │   ├── GetEditionsQuery.cs
│   │   └── GetSubscriptionStatusQuery.cs
│   └── Services/
│       └── IEditionConstraintValidator.cs
│
└── Entitlements.Infrastructure/
    ├── Services/
    │   ├── FeatureChecker.cs       (implements IFeatureChecker from Core)
    │   ├── FeatureCache.cs         (same pattern as AdminPermissionCache)
    │   └── ReconciliationService.cs
    ├── BackgroundJobs/
    │   ├── TrialExpirationJob.cs
    │   └── GracePeriodJob.cs
    └── Persistence/
        └── EntitlementsDbContext.cs (SEPARATE from IdentityDbContext)
```

### How Permission + Feature Checks Compose at Runtime

```
Request: POST /api/chat/channels (create a chat channel)

LAYER 1: JWT Authentication
  → Extracts AdminId, TenantId from token
  → If no valid token → 401 Unauthorized

※ NOTE: Bundles do not appear in this runtime stack. Bundle expansion happens at
  provisioning time. By the time a request hits Layer 2, Bundle grants/denies are
  already materialized as TenantPermission rows and Feature toggles.

LAYER 2: Permission Check (Identity)
  → AdminPermissionCache.GetPermissionsAsync(adminId)
  → Checks if admin has "chat.create" permission
  → If no → 403 "You don't have permission to create channels"

LAYER 3: Feature Check (Entitlements)
  → FeatureChecker.IsEnabledAsync(tenantId, "Chat.Enabled")
  → Resolves: TenantFeatureOverride > TenantSubscription > EditionFeature > DefaultValue
  → If disabled → 403 "Chat is not available on your current plan"

LAYER 4: Quota Check (Entitlements + Identity data)
  → QuotaService.CanCreateAsync(tenantId, "Chat.MaxChannels")
  → Gets limit from feature resolution (e.g., 50)
  → Counts current channels from Chat module's DB
  → If at limit → 400 "You've reached your channel limit (50/50)"

LAYER 5: Business Logic
  → CreateChannelCommand executes normally
  → 201 Created

IMPLEMENTATION:
  Layers 2-4 are MediatR pipeline behaviors:
  1. PermissionCheckBehavior (exists, uses [HasPermission] attribute)
  2. FeatureCheckBehavior (NEW, uses [RequiresFeature] attribute)
  3. QuotaCheckBehavior (NEW, uses [EnforcesQuota] attribute)
```

### Where Quotas Are Counted (Critical Design Decision)

```
TODAY (Identity only):
  TenantQuotaService reads TenantSettings.MaxAdmins → counts admins
  Simple and correct.

FUTURE (with Entitlements):
  Quota resolution splits into two responsibilities:
  
  1. LIMIT RESOLUTION (Entitlements owns this):
     → Check TenantFeatureOverride for "Identity.MaxAdmins"
     → If not found: merge all active TenantSubscriptions → MAX(limits)
     → If not found: check Edition's EditionFeature value
     → If not found: use Feature.DefaultValue
     → Result: "MaxAdmins = 200"
  
  2. USAGE COUNTING (Identity owns this):
     → IAdminRepository.CountByTenantIdAsync(tenantId)
     → Identity exposes read-only count methods
     → Result: "CurrentAdmins = 150"
  
  3. COMPARISON (Entitlements orchestrates):
     → if (150 < 200) → Result.Success()
     → if (150 >= 200) → Error.QuotaExceeded

  Identity counts. Entitlements resolves limits. They compose.
```

### Structural Corruption Prevention (Trial Safety)

```
THE DANGER: A trial grants CanRetail=true. Tenant creates 15 sub-tenants.
  Trial expires. CanRetail=false. Sub-tree must be safely unwound.

THE INVARIANT: Resources created during a trial MUST be tagged.

HOW IT WORKS:
  When trial starts:
    → TrialSnapshot records pre-trial resource counts
    → Identity has NO knowledge it's "in a trial"
    → All Identity operations proceed normally

  When trial ends:
    → Entitlements reads TrialSnapshot
    → Entitlements calculates excess over fallback plan
    → Entitlements calls Identity's PUBLIC APIs:
      a. SetAdminActiveCommand (deactivate excess admins)
      b. SuspendTenantCommand (suspend excess child tenants)
      c. UpdateTenantPermissionsCommand (revoke excess permissions)
    → ALL go through Guardian service (rules enforced)
    → ALL produce audit logs (compliance maintained)
    → NO direct DB manipulation (invariants preserved)

  Identity's invariants are NEVER violated, even during automated
  reconciliation. The Guardian service protects the last super admin
  even when Entitlements tries to deactivate admins.
```

---

## Chapter 26: Competitive Architectural Edges

| # | Common Platform Weakness | NEXORA's Edge | How It's Built |
|---|--------------------------|---------------|----------------|
| 1 | **Tight coupling** (ABP.io bundles permissions + features) | Separate bounded contexts. Permission = Identity, Feature = Entitlements. | Module boundary + shared Core interfaces |
| 2 | **Monolithic policy check** (Salesforce evaluates everything in one pass, slow) | Layered evaluation: Auth → Permission → Feature → Quota. Each layer has independent cache. | MediatR pipeline behaviors |
| 3 | **Permission drift** (permissions added without feature tags, creating uncontrolled access) | CLI enforces tagging. Runtime validates at startup. | `nexora new-module` + FeatureSeeder startup check |
| 4 | **Brittle migrations** (ABP.io requires app restart to change editions) | Editions are data, not schema. Feature changes = DB row updates, not migrations. | Data-driven design |
| 5 | **Slow hierarchy checks** (Azure RBAC recursive CTEs for complex hierarchies) | Materialized `HierarchyPath` for O(1) ancestor checks. Pre-computed cache. | String `Contains()` on materialized path |
| 6 | **No trial stacking** (no platform supports concurrent trial subscriptions with merge) | Boolean=OR, Numeric=MAX merge rules across multiple active subscriptions | Multi-row `TenantSubscription` design |
| 7 | **No trial resource recovery** (most platforms lose data on trial expiry) | Pre-trial snapshot + tagged soft-delete + auto-restore on subscribe | `TrialSnapshot` + `ISoftDeletable` + RecycleBin tagging |
| 8 | **No recursive retail** (Azure CSP is 2-level only: Microsoft → Partner → Customer) | Unlimited depth with Iron Law constraint at every level | Recursive validation + BFS cascade on downgrade |

---

## Chapter 27: Technical Hardening Roadmap

### Phase 0: Pre-Entitlements Hardening (DONE!)

| Priority | Task | Effort | Why |
|----------|------|--------|-----|
| P0 | Add `RequiredModule` nullable string to `Permission` via `Core.Domain` shared property | 1 day | Foundation for feature gating. Each module's seeder tags its permissions. Identity ignores this field. See Chapter 29A. |
| P0 | Update `PermissionSeeder` to tag all existing permissions by module | 1 day | Required data for any feature checking. |
| P1 | Add EF Core global query filter for `TenantId` | 2 days | Eliminate cross-tenant data leak risk class forever. |
| P1 | Add optimistic concurrency to quota checks | 1 day | Fix race condition in `TenantQuotaService`. |
| P2 | Add `IFeatureChecker` interface to `Core.Application` | 0.5 day | Creates the seam. Default impl returns `true` (feature flags disabled). |
| P2 | Add `FeatureCheckBehavior` to MediatR pipeline | 1 day | No-op when Entitlements isn't deployed. |
| P2 | Add missing domain events (`TenantPermissionsChanged`, `TenantSettingsChanged`) | 0.5 day | Extension points for Entitlements to subscribe to. |

### Phase 1: Entitlements Module — Core Entities (DONE!)

| Priority | Task | Effort |
|----------|------|--------|
| P0 | Scaffold Entitlements module (`nexora new-module Entitlements`) | 0.5 day |
| P0 | Implement `Feature`, `Edition`, `EditionFeature` entities + CRUD | 3 days |
| P0 | Implement `FeatureChecker` service with `FeatureCache` | 2 days |
| P0 | Implement Edition assignment via `TenantSubscription` (Base type only) | 2 days |
| P1 | Auto-populate `TenantPermissions` on edition assignment (event-driven) | 2 days |
| P1 | Edition constraint validation (Child ≤ Parent Iron Law) | 2 days |
| P1 | `FeatureSeeder` to register features on startup | 0.5 day |

### Phase 2: Subscription Lifecycle (DONE!)

| Priority | Task | Effort |
|----------|------|--------|
| P0 | Full `TenantSubscription` with trial support (Type, Status, dates) | 3 days |
| P0 | Subscription merge logic (Boolean=OR, Numeric=MAX) | 2 days |
| P1 | `TrialExpirationJob` background job | 2 days |
| P1 | `TrialSnapshot` + pre-trial snapshot on trial start | 1 day |
| P1 | Downgrade reconciliation with OverflowPolicy execution | 4 days |
| P2 | Trial abuse prevention (cooldowns, max attempts, TrialDataCarry) | 1 day |
| P2 | Auto-restore on subscribe (RecycleBin tag → restore) | 1 day |

### Phase 3: Advanced Features (~18 days)

| Priority | Task | Effort |
|----------|------|--------|
| P1 | Pooled quotas (TotalAdminPool, TotalTenantPool) | 3 days |
| P1 | AdminPoolMode (shared/separate/per_child) | 2 days |
| P1 | Retail edition CRUD for reseller tenants | 3 days |
| P2 | Stripe integration for subscriptions + payment webhooks | 5 days |
| P2 | Distributed cache (Redis) for permission + feature caches | 2 days |
| P3 | Notification timeline system for trials | 3 days |

### Total Estimated Effort

```
Phase 0: ~7 days   (hardening existing Identity)
Phase 1: ~12 days  (core Entitlements module)
Phase 2: ~14 days  (subscription lifecycle)
Phase 3: ~18 days  (advanced features)
─────────────────
Total:   ~51 days  (10-11 weeks for the complete system)
```

---

## Chapter 28: The 20-Year Architecture Verdict

> "If this architecture had to survive 20+ years of evolution and extreme scale, would it hold without fundamental redesign?"

### Assessment

| Guarantee | Current Status | Will It Hold? |
|-----------|---------------|---------------|
| Identity and Entitlements are separate bounded contexts | ✅ Confirmed by code audit | **YES** — if the 6 Inviolable Rules are enforced |
| Entities are pure data classes (anemic model) | ✅ All 19 entities are pure data | **YES** — logic lives in services, schema evolves safely |
| Permission evaluation is cached and O(1) | ✅ `HashSet<string>.Contains()` | **YES** — cache layer can swap (memory → Redis → tiered) |
| Hierarchy is materialized path, not recursive CTE | ✅ `HierarchyPath` string | **YES** — O(1) reads, O(n) writes. Correct for read-heavy |
| Cascade operations use BFS, not recursion | ✅ BFS in `UpdateTenantPermissionsCommandHandler` | **YES** — no stack overflow on deep hierarchies |
| Audit trail is append-only and interceptor-based | ✅ `AuditableEntityInterceptor` | **YES** — new entities automatically audited |
| Feature checks are a pipeline behavior | ❌ Not yet built | **WILL HOLD** — if implemented as MediatR behavior |
| Module boundaries enforced via interfaces | ✅ Architecture supports it | **WILL HOLD** — if Boundary Contract respected |

### One Long-Term Concern

`TenantSettings` currently mixes security (password policies) with commercial (MaxAdmins) with branding (LogoUrl). Over 20 years, this creates ownership confusion.

**Long-term split (non-urgent, can be done gradually):**
```
TenantSettings (today, 15 fields)
  ↓ split into ↓

TenantSecurityPolicy (stays in Identity):
  PasswordMinLength, PasswordRequireUppercase, PasswordRequireNumber,
  PasswordRequireSpecial, PasswordExpiryDays, LoginLockoutThreshold,
  LoginLockoutMinutes, Require2FA

TenantBranding (stays in Identity):
  LogoUrl, PrimaryColor, CompanyName

TenantQuotaOverrides (moves to Entitlements):
  MaxAdmins, MaxRoles, MaxSubTenants → become TenantFeatureOverride rows
  AuditRetentionDays, AuditEnabled → become Features

Migration path: backward-compatible views on TenantSettings table,
  new code reads from split tables, old code reads from views.
  Zero downtime. Zero breaking changes.
```

### Final Verdict

The architecture **holds**. The foundations (materialized hierarchy, BFS cascade, Guardian service, permission cache, domain events, clean entity design) are the right abstractions. The Entitlements module can be built as a clean addition without touching Identity's internals. No fundamental redesign is needed — only additive construction on top of proven patterns.

---

# 🔍 PART IV: Architectural Verification & Contradiction Resolution

> Resolves every contradiction, corrects every overconfident claim, and hardens the analysis with code-proven answers.

---

## Chapter 29: Verification Answers (A–G)

### A) RequiredFeature → RequiredModule Contradiction — RESOLVED

**The Contradiction (now fixed everywhere)**:
- Rule 4 in Chapter 23 (old): "Permission MUST NEVER have RequiredFeature in Identity domain"
- Roadmap Phase 0 in Chapter 27 (old): "Add RequiredFeature column to Permission"

**Analysis of All Three Options**:

| Aspect | Option A: Mapping in Entitlements | Option B: Shared metadata in Core | Option C: Direct in Identity |
|--------|-----------------------------------|----------------------------------|------------------------------|
| Boundary purity | ✅ Perfect — Identity untouched | ⚠️ Core gains a field Identity reads | ❌ Identity leaks commercial concepts |
| Seeder complexity | ❌ Two seeders must stay in sync | ⚠️ One seeder, but needs Core awareness | ✅ Single seeder, simple |
| JOIN cost at scale | ⚠️ Requires JOIN or pre-cached mapping lookup (mitigable by loading mapping into memory at startup, but adds operational complexity) | ✅ No JOIN — data is on the row | ✅ No JOIN |
| Migration risk | ✅ Additive table in Entitlements | ⚠️ Additive column in Core entity | ⚠️ Column in Identity entity |
| CI enforcement gap | ⚠️ Mapping could drift from permissions | ⚠️ Same risk | ⚠️ Same risk |
| Operational simplicity | ❌ Most complex (two-table sync, mapping cache invalidation) | ✅ Balanced | ✅ Simplest |
| Coupling direction | ✅ Zero coupling | ⚠️ Thin Core→Identity coupling | ❌ Identity→Entitlements coupling |

**FINAL DECISION: Option B — Shared Metadata in Core**

Justification:
1. `Permission` entity already inherits from `Core.Domain.Primitives.Entity<T>`. Adding a nullable `RequiredModule` string column to the base `Entity<T>` or to a `Core.Domain.Abstractions.IModuleTaggable` interface keeps Identity unaware of "features" — it just stores a tag it doesn't interpret.
2. The Entitlements module reads this tag. Identity never reads it, never queries by it, never uses it in any business logic.
3. Option A's JOIN can be mitigated by loading the mapping into memory at startup (same as permission cache pattern). However, this introduces operational complexity: two tables to keep in sync, a separate cache to invalidate, and a startup dependency on Entitlements' table being present. Option B eliminates all of this by co-locating the tag on the row.
4. This is how Microsoft's own `Claim` type works — the claim has a `Type` string that the issuer sets, but the identity system doesn't interpret it.

**Updated Rule 4 (replaces old Rule 4 in Chapter 23)**:
```
RULE 4 (CORRECTED):
  Permission MAY have a RequiredModule column (nullable string).
  
  WHERE IT IS DEFINED: Core.Domain (shared infrastructure)
  WHO WRITES IT: PermissionSeeder (at startup, from code definitions)
  WHO READS IT: Entitlements module (for feature gating)
  WHO IGNORES IT: Identity's business logic (never queries by it, 
    never uses it in any handler, never references it in Guardian/Quota)
  
  This is METADATA, not business logic. Like a database column comment.
```

**Updated Roadmap Phase 0 (replaces old P0 task in Chapter 27)**:
```
BEFORE:  Add RequiredFeature to Permission (Identity)
AFTER:   Add RequiredModule nullable string to Permission 
         via Core.Domain shared property
         PermissionSeeder tags it. Identity ignores it.
```

**CI Enforcement (preventing dev forgetfulness)**:
```
1. Startup health check (FeatureIntegrityChecker in Entitlements):
   On app startup, query all Permissions where RequiredModule IS NULL.
   If any exist → log WARNING in dev, throw in production.
   
2. CLI enforcement (nexora new-module):
   When generating permissions, RequiredModule is ALWAYS set.
   Template: P("chat", "view", ..., requiredModule: "Chat")
   
3. Integration test (CI pipeline):
   Assert: PermissionSeeder.GetDefinitions().All(p => p.RequiredModule != null)
```

---

### B) Edition Changes Safety — ❌ NOT IMPLEMENTED

**Code confirmation**: There is no edition versioning, rollout policy, or impact reporting in the current codebase. These are entirely analysis-level proposals.

**Safe, Enterprise-Grade Edition Change Model (NEW)**:

```
EDITION VERSIONING:
  Edition table gains:
    Version (int): incremented on every modification
    PublishedAt (DateTime?): null = draft, set = live
    IsRetired (bool): retired editions can't be assigned
    ParentEditionId (Guid?): for creating "Basic v2" from "Basic v1"
  
  EditionChangeLog table (NEW in Entitlements):
    EditionId, Version, ChangedBy, ChangedAt, 
    ChangeType (FeatureAdded/Removed/ValueChanged),
    FeatureId, OldValue, NewValue

ROLLOUT POLICIES (enum on Edition or per-change):
  Immediate:  Apply to all tenants now (risky, for emergency only)
  AtRenewal:  Apply when tenant's subscription renews
  Staged:     Apply to X% of tenants per day (canary rollout)
  Scheduled:  Apply at a specific future date

  Implementation:
    TenantSubscription gains:
      EffectiveEditionVersion (int): the version tenant is currently on
      TargetEditionVersion (int): where tenant should migrate to
      RolloutPolicy (enum): how to get there
    
    A background job (EditionRolloutJob) processes:
      SELECT * FROM TenantSubscriptions 
      WHERE EffectiveEditionVersion < TargetEditionVersion
      AND RolloutPolicy = 'staged'
      ORDER BY RANDOM() LIMIT {batchSize}

IMPACT REPORT — MANDATORY PUBLISH GATE:
  Any edition change that reduces a Hard Quota or disables a Structural
  feature CANNOT be published without ALL of the following:
  
  1. Impact Report generated (read-only query):
     Before publishing Edition v2, admin sees:
       "This change affects 342 tenants:"
       "  - 340 will gain Chat.Enabled = true (upgrade, safe)"
       "  - 2 will lose Identity.MaxAdmins reduced from 200 to 100"
       "    WARNING: 1 of these tenants has 150 admins (over new limit)"
       "    → Reconciliation required."
  
  2. Explicit admin confirmation (UI checkbox + reason text):
     Admin must acknowledge each conflict and provide reason.
     EditionChangeLog records: ConfirmedBy, ConfirmedAt, Reason.
  
  3. Reconciliation policy selection per conflict:
     Admin selects for each over-limit tenant:
       GracefulFreeze: Block new creates, allow existing to function
       SoftDeactivate: Disable excess resources (reversible)
       SoftDelete: Soft-delete excess (recoverable for 30 days)
       Suspend: Suspend tenant until manual cleanup
       Exempt: Grant tenant a TenantFeatureOverride (custom deal)
  
  4. Only THEN can PublishEditionVersion be called:
     PublishEditionVersionCommand requires:
       EditionId, Version, ConfirmationToken (from step 2),
       ReconciliationPolicies (from step 3), RolloutPolicy
     
     If any required field is missing → command rejected.
  
  For SAFE changes (additions, limit increases):
     Impact report is generated but confirmation is auto-approved.
     No reconciliation needed. RolloutPolicy still required.
  
  Implementation:
    ImpactReportQuery reads all affected TenantSubscriptions,
    cross-references current usage counts, and classifies each
    tenant as: Safe (upgrade), AtRisk (downgrade within limits),
    or Conflict (resources exceed new limits).
    Conflict tenants MUST have a reconciliation policy assigned.
```

---

### C) HierarchyPath Correctness — ✅ VERIFIED SAFE + FIXED

> **March 2026 Update**: The `GetSubtreeAsync` concern noted below has been **FIXED**. Updated to use `$"/{rootTenantId}/"` with slash delimiters for consistency with `IsDescendantOrSameAsync`.

**Confirmed by code** ([TenantHierarchyService.cs:40](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantHierarchyService.cs#40), [TenantRepository.cs:125-138](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/TenantRepository.cs#125-138)):

```
FORMAT: "/{guid}/{guid}/{guid}/"
  Example: "/a1b2c3d4-.../e5f6g7h8-.../i9j0k1l2-.../"
  
  Root tenant: "/{rootId}/"
  Child:       "/{rootId}/{childId}/"
  Grandchild:  "/{rootId}/{childId}/{grandchildId}/"

ANCESTOR CHECK (IsDescendantOrSameAsync):
  targetPath.Contains($"/{parentTenantId}/")
  
  WHY THIS IS SAFE:
  GUIDs are 36 characters (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx).
  A GUID can NEVER be a substring of another GUID wrapped in delimiters.
  "/a1b2c3d4-.../" can never accidentally match inside "/a1b2c3d4e5-.../"
  because the slash delimiter prevents partial matching.
  
  FALSE POSITIVE RISK: ZERO (mathematically impossible with GUID + slash wrapping)

DESCENDANT QUERY (GetDescendantsAsync):
  .Where(t => t.HierarchyPath.StartsWith(hierarchyPath) 
           && t.HierarchyPath != hierarchyPath)
  → Translates to SQL: WHERE HierarchyPath LIKE '/rootId/childId/%'
  → Also safe: StartsWith on a complete path segment prevents partial matches.

DB INDEXES (confirmed in EntityConfigurations.cs:221-223):
  builder.HasIndex(t => t.HierarchyPath);                    // Simple index
  builder.HasIndex(t => new { t.IsDeleted, t.HierarchyPath }); // Composite
  
  SQL Server: LIKE 'prefix%' uses the index efficiently (left-anchored).
  Oracle: Same behavior with B-tree indexes on VARCHAR2.
  PostgreSQL: Same with text_pattern_ops if needed.

MAX DEPTH CALCULATION:
  HierarchyPath.MaxLength = 1000 characters
  Each GUID segment = 37 chars (36 + 1 slash)
  Max depth ≈ 1000 / 37 ≈ 27 levels
  Practically unlimited for any real-world hierarchy.

ONE CONCERN (GetSubtreeAsync at line 77):
  Uses .Contains(rootTenantId.ToString()) WITHOUT slash delimiters.
  This is technically less safe than the /{id}/ pattern, but unlikely
  to cause false positives because GUIDs are unique. However, for 
  hyper-scale correctness, this should be updated to use
  .Contains($"/{rootTenantId}/") for consistency.
```

---

### D) Quota Counting & Pooled Quotas — ⚠️ TIER 1 DONE, TIERS 2-3 ROADMAP

> **March 2026 Update**: Tier 1 (per-tenant hard quotas) is now implemented via serializable transactions in `TenantQuotaService`. Tier 2 (pooled quotas with `QuotaCounter` table) and Tier 3 (cached counters for dashboards) remain roadmap items blocked on the Retail Model (Phase 3).

**Confirmed by code** ([TenantQuotaService.cs:32-60](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantQuotaService.cs#32-60)):

```
CURRENT REALITY:
  1. CanCreateAdminAsync → awaits _adminRepository.CountByTenantIdAsync()
     → This is a live SELECT COUNT(*) FROM Admins WHERE TenantId = @id
  2. No caching of counts
  3. No concurrency protection (no locks, no optimistic concurrency)
  4. No ledger or event-driven counters
  
  Race condition confirmed: two concurrent creates can both pass the check.
```

**🚨 KEY INVARIANT: No Irreversible Side-Effects Before Quota Commit**

```
The "post-create recount + delete" pattern is UNSAFE because:
  • AuditableEntityInterceptor fires on SaveChanges → audit log written
  • AdminCreatedEvent publishes → downstream handlers run (emails, webhooks)
  • Notifications may be sent → cannot un-send
  
If the entity is then deleted for quota violation, those side-effects
have already escaped. This violates the invariant:

  "No irreversible side-effects SHALL be emitted until quota is committed."
```

**Quota Classification: Hard vs Soft**

```
HARD QUOTAS (strong consistency, must never be exceeded):
  • MaxAdmins per tenant
  • MaxRoles per tenant
  • MaxSubTenants per tenant
  • TotalAdminPool (shared across tree)
  • TotalTenantPool (shared across tree)
  → Violation = blocked. No grace. No eventual correction.

SOFT QUOTAS (eventual consistency acceptable):
  • Storage limits (may briefly exceed during upload)
  • API rate limits (enforced via sliding window)
  • AuditRetentionDays (background job cleans up)
  → Brief overshoot is operationally harmless.
```

**Quota Accounting Strategy for Hyper-Scale (NEW)**:

```
TIER 1: PER-TENANT HARD QUOTAS (current + fix)
  
  Strategy: Reservation Tokens + Counter Rows + Outbox (DEFAULT PATH)
  
  DEFAULT for all Hard Quotas:
    1. QuotaReservation.ReserveSlot(tenantId, "admin") → reserves 1 slot
       → Atomic: UPDATE QuotaCounter SET reserved = reserved + 1
                 WHERE tenantId = @id AND (used + reserved) < max
       → If no rows affected → quota full → reject IMMEDIATELY
       → Zero race conditions. O(1) check. No recount.
    2. BEGIN TRANSACTION
    3. INSERT new admin (entity staged in DbContext)
    4. Write domain events to OutboxMessages table (same tx)
    5. COMMIT → entity + outbox messages persisted atomically
    6. QuotaReservation.Confirm(token) → reserved--, used++
    7. Background OutboxDispatcher publishes events AFTER commit
       → AuditLog, AdminCreatedEvent, Notifications
    8. If handler fails before commit → QuotaReservation.Release(token)
       → reserved-- (30 sec TTL auto-release as safety net)
  
  Requires QuotaCounter table: (TenantId, ResourceType, Used, Reserved, Max)
  
  FALLBACK for low-throughput cases (< 10 creates/sec per tenant):
    Serializable isolation COUNT-based check within transaction:
    1. BEGIN TRANSACTION (Serializable on Admins WHERE TenantId = @id)
    2. SELECT COUNT(*) → if >= max → ROLLBACK
    3. INSERT new admin + outbox messages
    4. COMMIT → outbox dispatches events
    Simpler to implement but creates row-level contention under load.
    Use ONLY when QuotaCounter infrastructure is not yet deployed.

TIER 2: POOLED HARD QUOTAS (future, for hyper-scale)
  
  Problem: TotalAdminPool=20,000 across a tree of 500 tenants.
  Naive approach: SUM(COUNT(*)) across 500 tenants → 500 DB queries.
  
  Strategy: Pre-computed Usage Counters (STRONG consistency)
  
  QuotaCounter table (in Entitlements):
    TenantId, ResourceType ("admin"), Used (int), Reserved (int), Max (int)
    PoolRootTenantId (nullable → links to tree root for pool aggregation)
  
  On admin create:
    → Same reservation token pattern, but checks TWO counters:
      a. Per-tenant counter: (used + reserved) < perTenantMax
      b. Pool counter: SUM(used + reserved) WHERE PoolRootTenantId = @root < poolMax
    → Both checks in a single transaction (serializable on counter rows)
    → If either fails → reject immediately
  
  Counter maintenance:
    → On admin create/delete: atomic UPDATE to counter row
    → Background reconciliation job (every 5 min): recount from source tables
      and correct any drift (self-healing)
  
  Consistency model:
    → STRONG for both per-tenant and pooled quotas
    → Counter rows are lightweight (one row per tenant per resource type)
    → Contention is per-tenant, not global (acceptable)

TIER 3: SOFT QUOTAS + CACHED COUNTERS (for dashboards)
  
  Problem: Dashboard shows "150/200 admins used" on every page load.
  Hitting the DB on every dashboard render is wasteful.
  
  Strategy: Cache quota status for 30 seconds
    → Read from QuotaCounter table (not live COUNT)
    → Cache in memory: $"quota_status_{tenantId}"
    → Invalidated on admin/role/tenant create/delete events
    → Dashboard reads are O(1); mutations go through reservation flow
  
  Soft quotas (storage, API rate) use eventual consistency:
    → Rate limiter middleware (sliding window, no DB)
    → Storage: background job checks and warns/blocks on overshoot
```

---

### E) Subscription Merge Rules — Feature Classification (NEW)

**Classification of feature types with merge safety**:

```
TYPE 1: PURE GATE (Boolean)
  Examples: Chat.Enabled, Analytics.Enabled, Webhooks.Enabled
  Merge rule: OR (if ANY subscription enables it → enabled)
  Trial safety: ✅ Safe — disabling on trial end is instant and clean
  Reconciliation: Disable the feature flag. No resource cleanup needed.

TYPE 2: NUMERIC LIMIT
  Examples: Identity.MaxAdmins, Chat.MaxChannels, Storage.MaxGB
  Merge rule: MAX (take the highest limit across subscriptions)
  Trial safety: ⚠️ Requires reconciliation if resources exceed fallback
  Reconciliation: Count resources, apply OverflowPolicy if over limit

TYPE 3: STRUCTURAL CAPABILITY (NEW CATEGORY — SPECIAL HANDLING)
  Examples:
    Identity.CanRetail (can create child tenants that can resell)
    Identity.MaxHierarchyDepth (how deep the tree can go)
    Identity.AdminPoolMode (shared/separate/per_child)
    Identity.TotalAdminPool (pooled quota across tree)
  
  Merge rule: CANNOT use simple OR/MAX — needs STRUCTURAL MERGE:
    CanRetail: OR is UNSAFE for trials!
      → A trial granting CanRetail=true could allow sub-tree creation
      → On trial end, entire sub-tree must be reconciled
      → FIX: CanRetail is NEVER granted via trial. Period.
        Only via Base/Upgrade subscription types.
        TrialRestrictions: ["Identity.CanRetail", "Identity.AdminPoolMode"]
    
    MaxHierarchyDepth: MAX is safe during active subscription
      → But downgrade requires tree pruning (extremely destructive)
      → FIX: MaxHierarchyDepth changes trigger impact report first
        Never auto-applied. Always require admin confirmation.
    
    AdminPoolMode: NOT mergeable at all
      → Can't be "shared" and "per_child" simultaneously
      → FIX: Pool mode from BASE subscription takes precedence
        Trial subscriptions CANNOT change pool mode.
        PoolModeConflictPolicy: BASE_WINS
    
    TotalAdminPool: MAX across subscriptions
      → But reducing a pool is dangerous (excess resources)
      → FIX: Pool reduction follows same OverflowPolicy as quotas

STRUCTURAL FEATURE SAFEGUARDS:
  
  Edition.TrialRestrictedFeatures: string[] (NEW field)
    Features that can NEVER be granted via trial subscriptions.
    Default: ["*.CanRetail", "*.AdminPoolMode", "*.TotalAdminPool",
             "*.TotalTenantPool", "*.MaxHierarchyDepth"]
  
  On trial start:
    → Filter out restricted features before applying trial
    → Tenant gets trial features MINUS restricted ones
    → Logged: "Trial for Pro started. Restricted features not granted: [CanRetail]"
  
  On subscription merge:
    → Gate features: OR
    → Numeric features: MAX
    → Structural features: BASE_WINS (base subscription takes precedence)
    → Conflict: log warning, do not auto-resolve
```

---

### F) "Validated Against Code" Claim Accuracy — CORRECTED

**Updated classification for every major claim in Part III**:

| Claim | Label | Accuracy Note |
|-------|-------|---------------|
| Tenant entity is hierarchical | ✅ Confirmed by code | [Tenant.cs:19-24](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Tenant.cs#19-24) |
| TenantSettings has quotas + security + branding | ✅ Confirmed by code | [TenantSettings.cs:9-109](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/TenantSettings.cs#9-109) |
| Permission has no RequiredFeature | ✅ Confirmed by code | [Permission.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Permission.cs) — no such field |
| BFS cascade exists | ✅ Confirmed by code | `UpdateTenantPermissionsCommandHandler` |
| Guardian has 9 rules | ✅ Confirmed by code | [TenantGuardianService.cs](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantGuardianService.cs) — A-001 to A-005, R-001 to R-005 |
| Permission cache is O(1) | ✅ Confirmed by code | [AdminPermissionCache.cs:73-87](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/AdminPermissionCache.cs#73-87) — HashSet.Contains |
| HierarchyPath is safe from false positives | ✅ Confirmed by code | GUID + slash delimiters make substring collisions impossible |
| No global query filter for TenantId | ✅ Confirmed by code | No `HasQueryFilter` in any configuration file |
| Quota checks have race condition | ✅ Confirmed by code | Check-then-act with no lock in [TenantQuotaService.cs:32-60](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantQuotaService.cs#32-60) |
| Edition versioning exists | ❌ **Recommended, not confirmed** | No edition concept exists in code |
| Rollout policies exist | ❌ **Recommended, not confirmed** | Pure analysis proposal |
| IFeatureChecker can be no-op | ⚠️ **Recommended, not confirmed** | Interface doesn't exist yet; pattern is sound based on existing MediatR behaviors |
| Pooled quotas need event-driven counters | ⚠️ **Recommended, not confirmed** | Pattern derived from analysis; no code exists |
| Entitlements module will have separate DbContext | ⚠️ **Recommended, not confirmed** | Follows existing module pattern (Identity has its own DbContext) |
| TenantSettings should split long-term | ⚠️ **Recommended, not confirmed** | Architectural recommendation, not code fact |

---

### G) CLI Integration Boundaries — CORRECTED

**Confirmed by code** ([PermissionSeeder.cs:808-831](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/PermissionSeeder.cs#808-831)):

```
CURRENT STATE:
  PermissionDef record = (Resource, Action, DescriptionEn, DescriptionAr, 
                          Category, NameEn, NameAr)
  
  NO module/feature field in PermissionDef.
  Permissions are hardcoded in GetDefinitions() grouped by category comments:
    // ═══ ADMIN MANAGEMENT (12 permissions) ═══
    // ═══ TENANT MANAGEMENT (12 permissions) ═══
    // etc.
  
  PermissionSeeder lives in: Identity.Infrastructure.Persistence.Seeding
  It is IDENTITY-OWNED and should remain so.
```

**Correct Boundary (UPDATED)**:

```
IDENTITY MODULE:
  PermissionSeeder → seeds Permission rows (Resource, Action, Category, etc.)
  → This is SECURITY seeding. Identity owns it.
  → With Option B (RequiredModule in Core), PermissionSeeder ALSO sets 
    Permission.RequiredModule = "Identity" for all identity permissions.
  → When CLI generates a new module's permissions, those go into that 
    module's OWN PermissionSeeder (e.g., Chat.Infrastructure.Seeding)
  
ENTITLEMENTS MODULE:
  FeatureSeeder → seeds Feature rows (Name, Type, DefaultValue, Module, etc.)
  → This is COMMERCIAL seeding. Entitlements owns it.
  → Features like "Chat.Enabled", "Identity.MaxAdmins" are seeded here.
  
  EditionSeeder → seeds default editions (Free, Basic, Pro, Enterprise)
  → Entitlements owns this.
  
  FeaturePermissionValidator → startup check that ALL permissions with 
    RequiredModule have a corresponding Feature in the Feature table.
  → Entitlements owns this validation.

CLI FLOW (nexora new-module Chat):
  1. Generates Chat module code (Clean Architecture scaffold)
  2. Generates Chat's PermissionSeeder with RequiredModule = "Chat"
     (lives in Chat.Infrastructure.Persistence.Seeding)
  3. Generates feature definition stubs in a Chat.features.json file
  4. Entitlements.FeatureSeeder reads *.features.json on startup
  5. Each module is self-declaring, Entitlements is self-discovering

WHO SEEDS WHAT (final, corrected):
  ┌─────────────────┬──────────────────────────┬────────────────┐
  │ What            │ Who Seeds It             │ Where          │
  ├─────────────────┼──────────────────────────┼────────────────┤
  │ Permissions     │ Each module's own seeder │ Module.Infra   │
  │ Features        │ Entitlements seeder      │ Entitlements   │
  │ Editions        │ Entitlements seeder      │ Entitlements   │
  │ EditionFeatures │ Entitlements seeder      │ Entitlements   │
  │ RequiredModule  │ Each module's own seeder │ Module.Infra   │
  └─────────────────┴──────────────────────────┴────────────────┘
```
