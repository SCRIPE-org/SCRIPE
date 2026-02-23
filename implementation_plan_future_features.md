# 🔬 NEXORA Edition & Feature Toggle System — Complete Analysis

> This is a **pure analysis** — not a plan. It examines every scenario, every edge case, every quota type, and applies the concept concretely to the existing Identity module so you can see exactly what this system IS, what it controls, and how every piece fits together.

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
One update to the Edition. Done. All 500 tenants are instantly affected.

---

## Chapter 2: The Three Layers of Control

The Edition system introduces **three distinct layers** of what can be controlled. Understanding these layers is the key to understanding the whole system.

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
│  ┌─── HIERARCHY CONTROLS ──────────────────────────────────┐    │
│  │ Identity.MaxHierarchyDepth         = 3                   │    │
│  │ Identity.CanRetail                 = true                │    │
│  │ Identity.CanCreateCustomPlans      = true                │    │
│  │ Identity.MaxRetailEditions         = 5                   │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─── CONFIGURATION LIMITS ────────────────────────────────┐    │
│  │ Identity.AuditRetentionDays        = 90                  │    │
│  │ Identity.PasswordMinLength         = 8                   │    │
│  │ Identity.SessionTimeoutMinutes     = 30                  │    │
│  │ Storage.MaxFileUploadMB            = 25                  │    │
│  │ API.RateLimitPerMinute             = 100                 │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                  │
│  SPECIAL VALUE: -1 = UNLIMITED (no limit enforced)               │
└─────────────────────────────────────────────────────────────────┘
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
| `Identity.CanImpersonate` | Boolean | Can impersonate child tenant admins | ❌ | **NEW** |
| `Identity.CanManageMenus` | Boolean | Can customize navigation menus | ❌ | **NEW** |
| `Identity.CanExportAudit` | Boolean | Can export audit logs | ❌ | **NEW** |
| `Identity.CanViewAnalytics` | Boolean | Can access analytics dashboard | ❌ | **NEW** |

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

### Edge Case 1: Downgrade an Edition

TechDistributor is on "Enterprise Reseller". NEXORA admin changes them to "Basic".

```
Basic has: Chat.Enabled = false, MaxAdminsPerTenant = 50

Problem: TechDistributor currently has 150 admins and uses Chat.

Resolution Options (configurable policy):
A) SOFT BLOCK: Mark downgrade as "pending". Don't apply until 
   tenant reduces admins to ≤ 50 and stops using Chat.
B) HARD BLOCK: Reject the downgrade entirely until tenant complies.
C) GRACE PERIOD: Apply downgrade. Set a 30-day grace window.
   After 30 days, auto-deactivate excess admins and disable Chat API.
D) IMMEDIATE: Apply immediately. Excess admins become "inactive". 
   Chat endpoints return 403 instantly.
```

### Edge Case 2: Parent Downgrades While Children Have Higher Features

```
TechDistributor (Enterprise) → downgraded to Basic (Chat = false)
But Customer A (TD-Premium) has Chat = true

This triggers a CASCADE DOWNGRADE:
1. TechDistributor's features are updated
2. All retail editions (TD-Starter, TD-Business, TD-Premium) are re-validated
3. Any feature that exceeds the new parent limit is capped
4. All child tenants on affected editions are notified
5. BFS cascade: permissions removed from affected tenants and their roles
   (same pattern as UpdateTenantPermissionsCommandHandler already does!)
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

### Edge Case 7: Permission Created Without RequiredFeature Tag

```
A developer adds a new permission "inventory.view" but forgets to 
tag it with RequiredFeature = "Inventory".

Result: ALL tenants can see this permission, regardless of their Edition.

Mitigation: The CLI tool should ENFORCE that every new permission
generated for a module MUST have RequiredFeature set to the module name.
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
+├── Identity.Infrastructure/Persistence/Seeding/FeatureSeeder.cs
+│   └── Adds: Feature("{ModuleName}.Enabled", boolean, default: false)
+│
+├── Identity.Infrastructure/Persistence/Seeding/PermissionSeeder.cs
+│   └── All new permissions get: RequiredFeature = "{ModuleName}"
+│
+└── Frontend:
+    └── Module view wrapped in <FeatureGuard feature="{ModuleName}">
```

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
+P("erp_invoice", "view", ..., RequiredFeature: "ERP")
```

And optionally generate a quota feature:
```
Feature("ERP.MaxInvoicesPerMonth", numeric, default: -1)
```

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
| Feature + Permission synergy | ❌ (separate systems) | 🟡 (partially linked) | ❌ | ✅ **RequiredFeature on Permission** |
| CLI auto-tagging new modules | ❌ | ❌ | ❌ | ✅ **nexora new-module generates feature defs** |
| AdminPoolMode (shared/separate/per_child) | ❌ | ❌ | ❌ | ✅ **Unique configuration flexibility** |

---

## Chapter 12: The Feature Value Types — Complete Catalog

| ValueType | Storage | Example | Accessor Method | Comparison for Retail Validation |
|-----------|---------|---------|-----------------|--------------------------------|
| `Boolean` | `"true"` / `"false"` | `Chat.Enabled` | `IsEnabledAsync(name)` | Child false ≤ Parent true ✅, Child true > Parent false ❌ |
| `Numeric` | `"50"`, `"-1"` | `MaxAdmins` | `GetIntValueAsync(name)` | -1 means unlimited. Unlimited > any number. |
| `String` | `"csv"`, `"all"` | `ExportFormats` | `GetValueAsync(name)` | String comparison depends on business rules |
| `StringList` | `"csv,pdf"` | `AllowedFormats` | `GetListValueAsync(name)` | Child list must be subset of parent list |
| `Json` | `'{"max":50}'` | Complex config | `GetJsonValueAsync<T>(name)` | Deep comparison per schema |

### The `-1` Convention (Unlimited)

```
Feature: Identity.MaxAdminsPerTenant
Value: "-1"

This means: NO LIMIT ENFORCED.

When the handler checks:
int maxAdmins = await _featureChecker.GetIntValueAsync("Identity.MaxAdminsPerTenant");
if (maxAdmins != -1 && currentCount >= maxAdmins) → BLOCKED

When -1: the `if` is skipped entirely. No limit.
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
Identity.CanImpersonate: true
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

1. **One Click Onboarding**: Select an Edition → tenant is fully configured with correct permissions, quotas, and security policies
2. **Instant Mass Updates**: Change an Edition → all tenants on it are instantly updated
3. **Revenue Tiers**: Different Editions at different prices, with feature gates built into the APIs
4. **White-Label Reseller Platform**: Tenants can create branded plans and sell to their own customers
5. **Zero-Code Module Gating**: New module → CLI auto-tags features and permissions → instant Edition control
6. **Pooled Resource Management**: Total admin/tenant/storage pools across entire tenant trees
7. **Flexible Override System**: Per-tenant custom deals without changing their Edition
8. **Cascade Safety**: Downgrade an Edition → BFS cascade automatically cleans up permissions (using your existing handler pattern!)
9. **Unlimited Depth Retail**: Resellers of resellers of resellers — each level constrained by its parent
10. **Better Than The Best**: Features none of Salesforce, ABP, or Azure offer natively (AdminPoolMode, recursive retail, auto-permission-tagging)
