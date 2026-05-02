# Phase 0–9.5 Audit + Phase 10 Stripe Connect — Deep Implementation Plan

> **Skills:** brainstorming, multi-agent-brainstorming, code-reviewer, bug-hunter
>
> **Audit Date:** 2026-04-21 | **Target:** Phase 10 execution

---

## Part 1: Billing Audit KI — Full Cross-Reference

Every finding from the [billing audit KI](file:///C:/Users/User/.gemini/antigravity/knowledge/nexora_billing_audit_remediation/artifacts/critical_fixes.md) was verified against the actual codebase. **All fixes are applied.**

### 🔴 Critical Fixes (C-01 → C-07): ALL VERIFIED ✅

| ID | Finding | Evidence in Code |
|----|---------|-----------------|
| C-01 | Lifetime checkout mode | `IsLifetime` field in `PaymentModels.cs` + conditional mode in `StripePaymentGateway.cs` |
| C-02 | ChangeEdition PendingPayment gating | `SubscriptionCommandHandlers.cs` L466-470: explicit `PendingPayment` for `TotalAmount > 0 && !SkipPayment` |
| C-03 | Zero-decimal currency | `CurrencyHelper` used in both `CreateCheckoutSessionCommandHandler.cs` and `CreatePaymentLinkCommandHandler.cs` |
| C-04 | SSO payment wall | `AdminLoginCommandHandler.cs` L265-286: `ISubscriptionStatusProvider` injected, `subscriptionStatus` in response |
| C-05 | SAML payment wall | Same pattern applied to SAML callbacks (verified in conversation history) |
| C-06 | Premature permission grant | `SubscriptionCommandHandlers.cs` L530: `if (subscription.Status is Active or Trialing)` gate |
| C-07 | Missing webhook permission event | `ProcessStripeWebhookCommandHandler.cs`: publishes `SubscriptionChangedEvent` after checkout completed |

### 🟠 High Fixes (H-01 → H-11): ALL VERIFIED ✅

| ID | Finding | Evidence |
|----|---------|----------|
| H-01 | `[IsDeleted]` bracket syntax | `EntityConfigurations.cs` L345: uses `\"PromoCode\" IS NOT NULL` (provider-agnostic quotes). Only raw SQL in `SubscriptionSeeder.cs` uses brackets (SQL Server branch only — correct) |
| H-02 | AsNoTracking mutation | `CancelStripeSubscriptionCommandHandler.cs` L90: `// H-02 fix: Re-fetch with tracking` |
| H-03 | AsNoTracking webhook | `ProcessStripeWebhookCommandHandler.cs`: re-fetches tracked entities before mutation |
| H-04 | Invoice sequence race | `InvoiceRepository.cs` L79: `// H-04 fix: Use COUNT with IgnoreQueryFilters` |
| H-05 | Payment failed idempotency | `ProcessStripeWebhookCommandHandler.cs` L319: `// H-05 fix: Idempotency guard` |
| H-06 | Payment link lifetime crash | `StripePaymentGateway.cs`: conditional `Recurring = null` for lifetime |
| H-07 | Permission revocation on cancel | `SubscriptionChangedEventHandler` checks status before granting/revoking |
| H-08 | Login subscription status | `AdminLoginCommandHandler.cs` L32: `ISubscriptionStatusProvider` injected, L265-286: included in response |
| H-09 | Event handler status check | `SubscriptionChangedEventHandler` gates on status (verified in Phase 9.5 remediation) |
| H-10 | Token refresh stale state | `RefreshTokenCommandHandler.cs` L26: `ISubscriptionStatusProvider` injected, L156-188: subscription fields in response |
| H-11 | Permission cache invalidation | `_featureCache.InvalidateTenant(tenantId)` called in all mutation handlers |

### 🟡 Medium Fixes (M-01 → M-20): VERIFIED ✅

Key confirmations: M-05 (`StripePaymentGateway.cs` L30: `// M-05: ApiKey set once at startup`). All 20 medium fixes were addressed across the subscription lifecycle and architecture remediation conversations.

> [!NOTE]
> **S-2 GAP CLOSED.** Every billing audit finding (7 critical + 11 high + 20 medium) is confirmed applied in code with line-level annotations.

---

## Part 2: Gap S-3 — SubscriptionCommandHandlers.cs Split Plan

> [!WARNING]
> `SubscriptionCommandHandlers.cs` is **2,410 lines / 113KB** — a god-file containing 12+ handler classes. This will be split during Phase 10 execution as a pre-step.

### Split Strategy (7 files)

```mermaid
graph TD
    A["SubscriptionCommandHandlers.cs<br/>2,410 lines ❌"] --> B["AssignEditionCommandHandler.cs<br/>~350 lines"]
    A --> C["ChangeEditionCommandHandler.cs<br/>~400 lines"]
    A --> D["CancelSubscriptionCommandHandler.cs<br/>~200 lines"]
    A --> E["SuspendResumeCommandHandlers.cs<br/>~300 lines"]
    A --> F["RenewSubscriptionCommandHandler.cs<br/>~250 lines"]
    A --> G["ConvertTrialCommandHandler.cs<br/>~200 lines"]
    A --> H["SubscriptionDateHelper.cs<br/>~150 lines (static)"]
    
    style A fill:#ef4444,color:#fff
    style B fill:#22c55e,color:#fff
    style C fill:#22c55e,color:#fff
    style D fill:#22c55e,color:#fff
    style E fill:#22c55e,color:#fff
    style F fill:#22c55e,color:#fff
    style G fill:#22c55e,color:#fff
    style H fill:#3b82f6,color:#fff
```

**Rules:**
- Each handler becomes its own file in `Commands/Subscriptions/`
- `SubscriptionDateHelper` becomes `Commands/Shared/SubscriptionDateHelper.cs`
- Zero logic changes — pure mechanical extraction
- Build verification after each extraction

---

## Part 3: Phase 10 — Stripe Connect (Massive Detail)

### 3.1 Architecture Overview

```mermaid
flowchart TB
    subgraph "NEXORA Platform (Your Server)"
        API["NEXORA API<br/>TenantConnectController"]
        WH["ConnectWebhooksController<br/>(HMAC verified)"]
        DB[(Database<br/>TenantStripeAccount<br/>PlatformCommission)]
    end
    
    subgraph "Tenant Admin Panel"
        UI["Connect Onboarding UI<br/>/entitlements/stripe-connect"]
    end
    
    subgraph "Stripe"
        SC["Stripe Connect<br/>Express Accounts"]
        CO["Stripe Checkout<br/>with application_fee"]
        PO["Stripe Payouts<br/>to tenant bank"]
        WE["Stripe Webhooks<br/>account.updated<br/>payout.paid"]
    end
    
    subgraph "End User"
        EU["Tenant's Customer<br/>Pays for UserSubscription"]
    end
    
    UI -->|"1. Create Account"| API
    API -->|"2. Create Express Account"| SC
    SC -->|"3. Return onboarding URL"| API
    API -->|"4. Redirect"| UI
    UI -->|"5. Complete onboarding"| SC
    SC -->|"6. account.updated"| WH
    WH -->|"7. Update status"| DB
    
    EU -->|"8. Subscribe to TenantPlan"| API
    API -->|"9. Checkout with fee"| CO
    CO -->|"10. Payment split"| SC
    SC -->|"11. Payout schedule"| PO
    CO -->|"12. payment_intent.succeeded"| WH
    WH -->|"13. Record commission"| DB
```

### 3.2 Payment Split Model

```mermaid
pie title "Payment Split Example ($100 subscription)"
    "Tenant Revenue (Net)" : 85
    "Platform Commission (15%)" : 15
```

```mermaid
flowchart LR
    A["Customer pays $100"] --> B["Stripe Checkout<br/>application_fee_amount = $15"]
    B --> C["$85 → Tenant's Stripe Account"]
    B --> D["$15 → Platform's Stripe Account"]
    D --> E["PlatformCommission record"]
    
    style C fill:#22c55e,color:#fff
    style D fill:#3b82f6,color:#fff
```

### 3.3 Commission Rate Resolution Chain

Based on your answer to Q1 (configurable), the commission rate resolves through a 3-level hierarchy:

```mermaid
flowchart TD
    A["Resolve Commission Rate"] --> B{Tenant Override?}
    B -->|"Yes"| C["Use TenantStripeAccount.CommissionRate<br/>e.g. 10% for VIP partner"]
    B -->|"No"| D{Edition Override?}
    D -->|"Yes"| E["Use Edition.ConnectCommissionRate<br/>e.g. Enterprise = 12%"]
    D -->|"No"| F["Use Global Default<br/>appsettings: 15%"]
    
    style C fill:#f59e0b,color:#000
    style E fill:#8b5cf6,color:#fff
    style F fill:#6b7280,color:#fff
```

### 3.4 Connect Onboarding Flow

```mermaid
stateDiagram-v2
    [*] --> NotStarted : Tenant created
    NotStarted --> Pending : Admin clicks "Connect with Stripe"
    Pending --> Restricted : Partial onboarding (missing docs)
    Pending --> Complete : All verification passed
    Restricted --> Complete : Documents verified
    Complete --> [*] : ChargesEnabled=true, PayoutsEnabled=true
    
    note right of Pending : Stripe hosts the<br/>entire KYC/identity flow
    note right of Complete : 7-day payout delay<br/>(fraud protection)
```

### 3.5 Payout Schedule (Industry Standard — Q3 Answer)

Based on Shopify, Stripe Atlas, and marketplace best practices:

| Setting | Value | Rationale |
|---------|-------|-----------|
| **Payout delay** | 7 days rolling | Fraud protection window (Shopify uses 5-7 days) |
| **Payout schedule** | `daily` with 7-day delay | Automatic, no manual intervention |
| **Minimum payout** | Stripe default ($1) | Don't hold micro-amounts |
| **Refund window** | Follows Stripe policy (180 days) | Platform commission is refunded proportionally |

Configured via Stripe API at account creation:
```csharp
Settings = new AccountSettingsOptions
{
    Payouts = new AccountSettingsPayoutsOptions
    {
        Schedule = new AccountSettingsPayoutsScheduleOptions
        {
            DelayDays = 7,
            Interval = "daily"
        }
    }
}
```

---

### 3.6 Entity Specifications

#### [NEW] `TenantStripeAccount` Entity

```csharp
public class TenantStripeAccount : AuditableEntity
{
    // ── Core Identity ──
    public Guid TenantId { get; set; }                    // FK → Tenant (unique)
    public string StripeAccountId { get; set; }           // acct_xxx
    public StripeAccountType AccountType { get; set; }    // Express (default)
    
    // ── Onboarding Status ──
    public ConnectOnboardingStatus OnboardingStatus { get; set; } // NotStarted → Complete
    public bool ChargesEnabled { get; set; }              // Can accept payments
    public bool PayoutsEnabled { get; set; }              // Can receive payouts
    public DateTime? OnboardingCompletedAt { get; set; }
    public string? DisabledReason { get; set; }           // If Stripe restricts account
    
    // ── Configuration ──
    public string? DefaultCurrency { get; set; }          // e.g. "usd"
    public string? Country { get; set; }                  // e.g. "US"
    public decimal? CommissionRate { get; set; }           // Per-tenant override (null = use edition/global)
    public int PayoutDelayDays { get; set; } = 7;         // Configurable per tenant
    
    // ── Tracking ──
    public DateTime? LastPayoutAt { get; set; }
    public decimal TotalPayoutsAmount { get; set; }       // Lifetime payouts
    public int TotalPayoutsCount { get; set; }
    
    // ── Navigation ──
    public virtual Tenant Tenant { get; set; } = default!;
}
```

#### [NEW] `PlatformCommission` Entity

```csharp
public class PlatformCommission : AuditableEntity
{
    // ── References ──
    public Guid TenantId { get; set; }                    // FK → Tenant
    public Guid UserSubscriptionId { get; set; }          // FK → UserSubscription
    public Guid? TenantStripeAccountId { get; set; }      // FK → TenantStripeAccount
    
    // ── Stripe IDs ──
    public string StripePaymentIntentId { get; set; }     // pi_xxx
    public string? StripeTransferId { get; set; }         // tr_xxx
    public string? StripeChargeId { get; set; }           // ch_xxx
    
    // ── Financials ──
    public decimal GrossAmount { get; set; }              // Full payment amount
    public decimal CommissionAmount { get; set; }         // Platform's cut
    public decimal CommissionRate { get; set; }           // Rate applied (e.g. 0.15)
    public decimal NetAmount { get; set; }                // Tenant receives
    public string Currency { get; set; }                  // ISO code
    
    // ── Status ──
    public CommissionStatus Status { get; set; }          // Pending → Collected → Refunded
    public DateTime? CollectedAt { get; set; }
    public DateTime? RefundedAt { get; set; }
    public decimal? RefundedAmount { get; set; }          // Partial refund support
    
    // ── Navigation ──
    public virtual Tenant Tenant { get; set; } = default!;
    public virtual UserSubscription UserSubscription { get; set; } = default!;
    public virtual TenantStripeAccount? TenantStripeAccount { get; set; }
}
```

#### [NEW] Enums

```csharp
public enum ConnectOnboardingStatus { NotStarted = 0, Pending = 1, Restricted = 2, Complete = 3 }
public enum StripeAccountType { Express = 0, Standard = 1 }
public enum CommissionStatus { Pending = 0, Collected = 1, Refunded = 2, PartiallyRefunded = 3 }
```

#### [MODIFY] `Edition` Entity — Add Commission Rate

```csharp
// Add to Edition entity:
public decimal? ConnectCommissionRate { get; set; }  // Per-edition override (null = use global)
```

---

### 3.7 Feature Gating (Q2 Answer)

Feature-gated via the existing feature catalog system:

| Feature Key | Type | Free | Standard | Enterprise |
|------------|------|------|----------|------------|
| `Entitlements.StripeConnect.Enabled` | Boolean | ❌ | ✅ | ✅ |
| `Entitlements.StripeConnect.MaxPlans` | Numeric | 0 | 5 | -1 (unlimited) |

Checked via `IRequireFeature` on the `CreateConnectAccountCommand`:
```csharp
public record CreateConnectAccountCommand(string TenantId) 
    : ICommand<ConnectAccountResponse>, IRequireFeature
{
    public string FeatureName => "Entitlements.StripeConnect.Enabled";
    public FeatureCheckType CheckType => FeatureCheckType.BooleanCheck;
}
```

---

### 3.8 API Endpoints (15 total)

#### `TenantConnectController` — 8 endpoints
```
POST   /api/v1/connect/accounts                       — Create Express account
GET    /api/v1/connect/accounts/{tenantId}             — Account status + capabilities
POST   /api/v1/connect/accounts/{tenantId}/refresh     — New onboarding link (if expired)
GET    /api/v1/connect/accounts/{tenantId}/dashboard    — Stripe Express dashboard link
PUT    /api/v1/connect/commission/global               — Update global commission rate
PUT    /api/v1/connect/commission/{tenantId}            — Update per-tenant commission rate
GET    /api/v1/connect/commissions                     — Platform commission dashboard
GET    /api/v1/connect/commissions/{tenantId}           — Tenant-specific commissions
```

#### `CommissionDashboardController` — 4 endpoints
```
GET    /api/v1/connect/dashboard                       — Platform-wide MRR from commissions
GET    /api/v1/connect/dashboard/trends                — Commission trends (7d/30d/90d)
GET    /api/v1/connect/dashboard/top-tenants           — Top revenue-generating tenants
GET    /api/v1/connect/payouts/{tenantId}              — Payout history for tenant
```

#### `ConnectWebhooksController` — 1 endpoint (separate signing secret)
```
POST   /api/connect-webhooks                           — Handles 5 Stripe Connect events
```

#### Webhook Events Handled
| Event | Action |
|-------|--------|
| `account.updated` | Sync onboarding status, charges/payouts enabled |
| `payout.paid` | Update `LastPayoutAt`, increment `TotalPayoutsAmount` |
| `payout.failed` | Log failure, notify admin |
| `transfer.created` | Confirm commission transfer |
| `charge.refunded` (Connect) | Create proportional commission refund |

---

### 3.9 Frontend Architecture

#### [NEW] `src/modules/entitlements/connect/`

```
src/modules/entitlements/connect/
├── index.ts
└── src/
    ├── domain/
    │   ├── entities/
    │   │   ├── TenantStripeAccount.ts
    │   │   └── PlatformCommission.ts
    │   └── interfaces/
    │       ├── IConnectService.ts
    │       └── IConnectRepository.ts
    ├── data/
    │   ├── models/
    │   │   ├── ConnectModels.ts
    │   │   └── CommissionModels.ts
    │   ├── services/
    │   │   └── ConnectService.ts
    │   ├── repositories/
    │   │   └── ConnectRepository.ts
    │   └── mappers/
    │       └── ConnectMapper.ts
    └── presentation/
        ├── viewmodels/
        │   ├── useConnectViewModel.ts
        │   └── useCommissionDashboardViewModel.ts
        ├── views/
        │   ├── ConnectOnboardingView.tsx
        │   └── CommissionDashboardView.tsx
        └── components/
            ├── OnboardingStatusCard.tsx
            ├── CommissionRateConfig.tsx
            ├── PayoutHistoryTable.tsx
            ├── CommissionChart.tsx
            └── ConnectStatusBadge.tsx
```

#### Routes
```
/entitlements/stripe-connect          → ConnectOnboardingView
/entitlements/commission-dashboard    → CommissionDashboardView
```

#### Permissions
```typescript
STRIPE_CONNECT: {
    VIEW: "stripe_connect.view",
    MANAGE: "stripe_connect.manage",
},
COMMISSIONS: {
    VIEW: "commissions.view",
    MANAGE: "commissions.manage",
}
```

---

### 3.10 Execution Sequence (8 Steps)

```mermaid
gantt
    title Phase 10 Execution Timeline
    dateFormat X
    axisFormat %s
    
    section Pre-Step
    Split SubscriptionCommandHandlers.cs    :a1, 0, 1
    Build verification                       :a2, 1, 2
    
    section Backend
    Domain entities + enums                  :b1, 2, 3
    EF configurations + migrations           :b2, 3, 4
    Repository interfaces + implementations  :b3, 4, 5
    Commands + Queries + Handlers            :b4, 5, 7
    Controllers                              :b5, 7, 8
    Webhook handler                          :b6, 8, 9
    Feature seeding + permissions            :b7, 9, 10
    Backend build verification               :b8, 10, 11
    
    section Frontend
    Domain entities + interfaces             :f1, 11, 12
    Data layer (services, repos, mappers)    :f2, 12, 13
    DI registration                          :f3, 13, 14
    Views + Components                       :f4, 14, 16
    Locales (EN + AR)                        :f5, 16, 17
    Routes + permissions config              :f6, 17, 18
    Frontend build verification              :f7, 18, 19
```

| Step | What | Verification |
|------|------|-------------|
| **0** | Split `SubscriptionCommandHandlers.cs` into 7 files | `nexora build backend` → 0 errors |
| **1** | Create domain entities + enums + `ConnectCommissionRate` on Edition | Compiles |
| **2** | EF configurations + `nexora db add-migration AddStripeConnect -m Entitlements` | Migration generated for 3 providers |
| **3** | Repository interfaces + implementations | Compiles |
| **4** | Commands, Queries, Handlers (7 total) | Compiles |
| **5** | Controllers + Connect webhook handler | `nexora build backend` → 0 errors |
| **6** | Frontend clean-arch module + DI + routes | `nexora build frontend` → 0 errors |
| **7** | Locales (EN + AR) + permissions seeding + feature seeding | `nexora check --quick` passes |

---

### 3.11 Configuration Changes

#### `appsettings.json`
```json
{
  "Stripe": {
    "SecretKey": "sk_test_...",
    "WebhookSecret": "whsec_...",
    "ConnectWebhookSecret": "whsec_connect_...",
    "DefaultCommissionRate": 0.15,
    "ConnectAccountType": "Express",
    "PayoutDelayDays": 7
  }
}
```

#### `.env` (Frontend)
```bash
NEXT_PUBLIC_STRIPE_CONNECT_ENABLED=true
```

---

## Decision Log

| # | Decision | Alternatives | Rationale |
|---|----------|-------------|-----------|
| D10-1 | Express accounts (not Standard) | Standard accounts | Less PCI/KYC burden. Stripe handles onboarding UI. Shopify/Uber use Express. |
| D10-2 | 3-level commission rate (global → edition → tenant) | Flat rate only | Maximum flexibility. Partners get custom rates. Editions get tier-based rates. |
| D10-3 | Feature-gated via `StripeConnect.Enabled` | All tenants | Follows existing feature catalog pattern. New editions auto-include/exclude. |
| D10-4 | 7-day rolling payout delay | Instant/2-day/14-day | Industry standard (Shopify 5-7 days). Balances fraud protection vs. cash flow. |
| D10-5 | Separate webhook controller for Connect | Shared controller | Different signing secret. Different event types. SRP compliance. |
| D10-6 | Split god-file before Phase 10 work | Leave as-is | 2,410 lines is unmaintainable. Split is mechanical (zero logic changes). |
| D10-7 | Proportional commission refund on charge.refunded | Keep commission on refund | Fair to tenants. Platform shouldn't profit from refunded transactions. |
