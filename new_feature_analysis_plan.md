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

**How it's enforced**: When [CreateTenantCommandHandler](file:///E:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Commands/Tenant/CreateTenantCommandHandler.cs#35-61) runs, it calculates:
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

## Updated Chapter 15: Summary — What This System Gives NEXORA

1. **One Click Onboarding**: Select an Edition → tenant is fully configured
2. **Instant Mass Updates**: Change an Edition → all tenants updated instantly
3. **Revenue Tiers**: Different prices with feature gates built into APIs
4. **White-Label Reseller Platform**: Tenants create branded plans for customers
5. **Zero-Code Module Gating**: CLI auto-tags features → instant Edition control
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
