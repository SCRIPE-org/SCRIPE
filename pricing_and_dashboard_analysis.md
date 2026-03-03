# NEXORA Pricing, Currency & Dashboard — Full Architecture Analysis

> **Date**: 2026-03-03  
> **Scope**: Entitlements pricing, multi-currency subscriptions, dashboard integration, reporting

---

## Table of Contents

1. [Current System State](#1-current-system-state)
2. [The Pricing Question: Edition-Level vs Feature-Level vs Per-Override](#2-the-pricing-question)
3. [Recommended Architecture (Hybrid)](#3-recommended-architecture)
4. [Multi-Currency Support](#4-multi-currency-support)
5. [All Pricing Scenarios Walkthrough](#5-all-pricing-scenarios)
6. [Override Pricing Analysis](#6-override-pricing-analysis)
7. [Dashboard Integration Plan](#7-dashboard-integration-plan)
8. [Reporting Integration](#8-reporting-integration)
9. [Tenant Subscription Currency Flow](#9-tenant-subscription-currency-flow)
10. [Entity Model Changes](#10-entity-model-changes)
11. [Decisions Needed From You](#11-decisions-needed)

---

## 1. Current System State

### What exists today (zero pricing)

| Entity | Has Pricing? | Has Currency? |
|--------|-------------|---------------|
| [Edition](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/Edition.cs#9-61) | ❌ No | ❌ No |
| [EditionFeature](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/EditionFeature.cs#9-23) | ❌ No (just feature values) | ❌ No |
| [TenantSubscription](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/TenantSubscription.cs#9-63) | ❌ No | ❌ No |
| [TenantFeatureOverride](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/TenantFeatureOverride.cs#11-31) | ❌ No | ❌ No |

Your entitlements system currently controls **what** a tenant can do (feature gating), but says **nothing** about **how much** it costs. The pricing layer is entirely missing.

### SYNFLOX Reference (what you built before)

SYNFLOX has a working pricing system with:
- [PlanPrice](file:///E:/SYNFLOX-Project/synflox-backend/core/SYNFLOX.Core.Domain/Entities/Subscriptions/PlanPrice.cs#12-25) entity: `PlanId + Currency + Amount` (multi-currency per plan)
- [Currency](file:///E:/SYNFLOX-Project/synflox-backend/core/SYNFLOX.Core.Infrastructure/Services/CurrencyExchangeService.cs#235-248) enum: USD, EUR, EGP, SAR, AED, GBP, JPY, CNY
- [CurrencyExchangeService](file:///E:/SYNFLOX-Project/synflox-backend/core/SYNFLOX.Core.Infrastructure/Services/CurrencyExchangeService.cs#41-50): Real-time rates from `open.er-api.com`, cached until next API update
- `Subscription.OverridePlanPricing`: Per-subscription custom pricing override
- `Subscription.Currency + Amount`: Only used when `OverridePlanPricing = true`

---

## 2. The Pricing Question

You asked whether to do **edition-level pricing**, **per-feature pricing**, or **per-override pricing**. Here's an honest analysis of each:

### Option A: Edition-Level Pricing Only (⭐ Recommended as primary)

```
Edition "Standard" → Price: $500/mo
Edition "Enterprise" → Price: $1000/mo

That's it. Simple, predictable.
```

**Pros:**
- ✅ Industry standard (AWS, Azure, Stripe, Vercel all price by plan)
- ✅ Customers understand it immediately
- ✅ Simple billing and invoicing
- ✅ Easy to compare plans on a pricing page
- ✅ Aligns with your current architecture perfectly

**Cons:**
- ❌ Less granular — can't charge per individual feature

### Option B: Per-Feature Pricing (Feature-Level Cost)

```
Identity.Enabled = $50/mo
Communication.Enabled = $100/mo  
Media.Enabled = $75/mo
Identity.MaxAdminsPerTenant (per 100 admins) = $25/mo
```

**Pros:**
- ✅ Maximum granularity
- ✅ Customers pay only for what they use

**Cons:**
- ❌ **Massively complex** — 14 features × pricing tiers × currencies = explosion
- ❌ Confusing pricing pages — customers can't predict their bill
- ❌ Every feature change requires re-pricing
- ❌ Not how SaaS works in practice (even AWS bundles features into tiers)
- ❌ Your `EditionFeature.Value` is a string (`"50"`, `"true"`) — pricing a boolean feature makes no sense
- ❌ Revenue forecasting becomes nearly impossible

> [!CAUTION]
> **Honest assessment**: Per-feature pricing sounds flexible but creates massive complexity with very little real-world benefit. Even AWS, the most granular pricer in the industry, bundles features into tiers (Free, Developer, Business, Enterprise Support). No serious SaaS platform prices individual boolean features.

### Option C: Per-Override Pricing

```
Override: Tenant X gets 500 admins (normally 50) → extra $200/mo
```

**Pros:**
- ✅ Custom deals are priced individually

**Cons:**
- ❌ Only applies to custom deals (minority of tenants)
- ❌ Still needs edition base pricing anyway
- ❌ Overrides are often sales-negotiated, not formula-driven

### ⭐ Option D: Hybrid (Edition Pricing + Override Cost Adjustments)

**THIS IS THE BEST PRACTICE.** Here's why:

```
Edition "Enterprise" → Base Price: $1000/mo in USD (multi-currency prices set)

Tenant X subscribes to Enterprise:
  → Base cost: $1000/mo
  → Override: MaxAdmins 50→500 → Cost adjustment: +$200/mo
  → Override: MaxStorage 5GB→50GB → Cost adjustment: +$150/mo  
  → Override: Special negotiated discount → Cost adjustment: -$100/mo
  → TOTAL: $1250/mo

Tenant Y subscribes to Enterprise (no overrides):
  → TOTAL: $1000/mo
```

**This is what Stripe, Salesforce, and every serious SaaS platform does:**
1. **Edition/Plan** has a base price (the standard tier price)
2. **Overrides** can optionally have cost adjustments (positive or negative)
3. **Subscription** records the final price in the tenant's chosen currency

---

## 3. Recommended Architecture

### Entity Model (New + Modified)

```mermaid
erDiagram
    Edition ||--o{ EditionPrice : "has prices in"
    Edition ||--o{ EditionFeature : "bundles"
    Edition ||--o{ TenantSubscription : "subscribed by"
    TenantSubscription }o--|| Currency : "billed in"
    TenantFeatureOverride ||--o| OverrideCostAdjustment : "may have"
    
    EditionPrice {
        Guid EditionId FK
        int Currency "enum"
        decimal MonthlyAmount
        decimal YearlyAmount
        decimal LifetimeAmount
    }
    
    TenantSubscription {
        Guid Id PK
        Guid TenantId FK
        Guid EditionId FK
        int Currency "billing currency"
        decimal BaseAmount "edition price"
        decimal AdjustmentAmount "sum of overrides"
        decimal TotalAmount "final billed"
        decimal TotalAmountUsd "converted for reporting"
    }
    
    TenantFeatureOverride {
        Guid Id PK
        Guid TenantId FK
        Guid FeatureId FK
        string Value
        string Reason
    }
    
    OverrideCostAdjustment {
        Guid OverrideId FK
        decimal Amount "positive or negative"
        string Reason "sales justification"
    }
```

### Why This Design?

| Decision | Rationale |
|----------|-----------|
| `EditionPrice` (separate table) | One edition can have different prices in different currencies — no conversion rounding errors |
| `MonthlyAmount + YearlyAmount + LifetimeAmount` | Different billing cycles need different prices (yearly is usually discounted) |
| `TenantSubscription.Currency` | Tenant subscribes in their preferred currency |
| `TenantSubscription.TotalAmountUsd` | Always store USD equivalent for reporting/dashboards |
| `OverrideCostAdjustment` (optional per-override) | NOT every override changes cost — giving 5 extra admins in a sales deal might be free |
| Adjustments are **flat amounts**, not percentages | Simpler, auditable, no compounding errors |

---

## 4. Multi-Currency Support

### Architecture (adapted from SYNFLOX)

```
┌─────────────────────────────────────────────────────────────┐
│                    CURRENCY LAYER                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Currency Enum (Core.Domain)                                │
│  ├── USD, EUR, EGP, SAR, AED, GBP, JPY, CNY, ...          │
│                                                              │
│  ICurrencyExchangeService (Core.Application)                │
│  ├── GetExchangeRateAsync(from, to)                         │
│  ├── ConvertAsync(amount, from, to)                         │
│  ├── GetAllRatesAsync(baseCurrency)                         │
│  └── RefreshRatesAsync()                                    │
│                                                              │
│  CurrencyExchangeService (Core.Infrastructure)              │
│  ├── Uses open.er-api.com (free, no API key)               │
│  ├── Caches until next API update (~24h)                    │
│  ├── Fallback hardcoded rates if API is down                │
│  └── Supports 160+ currencies                              │
│                                                              │
│  EditionPrice (Entitlements.Domain)                          │
│  ├── Explicit prices per currency (no conversion needed)    │
│  └── Admin sets: USD=$100, EGP=5000, SAR=375, etc.         │
│                                                              │
│  Conversion used for:                                        │
│  ├── Currencies WITHOUT explicit EditionPrice               │
│  ├── Dashboard reporting (normalize to USD)                 │
│  └── "Show me this price in X currency" preview             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Two-Tier Currency Strategy

1. **Explicit prices** (admin-set): For major markets, set exact prices per currency to avoid awkward amounts like $99.73
2. **Converted prices** (auto-calculated): For currencies without explicit prices, convert from USD using live rates

This is what Stripe and Apple App Store do — you set prices for key currencies and auto-convert for the rest.

---

## 5. All Pricing Scenarios

### Scenario 1: Simple Subscription

```
Admin creates editions:
  Free     → $0/mo   (all currencies)
  Standard → $500/mo (USD), €475/mo (EUR), 25,000 EGP/mo
  Enterprise → $1000/mo (USD), €950/mo (EUR), 50,000 EGP/mo

Tenant "Acme Corp" subscribes:
  Edition: Standard
  Currency: USD
  Billing: Monthly
  → TenantSubscription.BaseAmount = 500
  → TenantSubscription.AdjustmentAmount = 0
  → TenantSubscription.TotalAmount = 500
  → TenantSubscription.TotalAmountUsd = 500
```

### Scenario 2: Subscription with Override Adjustments

```
Tenant "MegaCorp" subscribes to Enterprise:
  Edition: Enterprise
  Currency: SAR
  Billing: Yearly
  
  Enterprise yearly price in SAR = 45,000 SAR/yr

  Override 1: MaxAdmins 50 → 500 (+5,000 SAR/yr)
  Override 2: MaxStorage 5GB → 100GB (+3,000 SAR/yr)
  Override 3: Negotiated loyalty discount (-4,000 SAR/yr)

  → BaseAmount = 45,000
  → AdjustmentAmount = +5,000 + 3,000 - 4,000 = +4,000
  → TotalAmount = 49,000 SAR/yr
  → TotalAmountUsd = ~$13,067 (converted at current rate)
```

### Scenario 3: Custom Deal (Override Price DECREASES cost)

Your example: "Enterprise costs 1000 admins normally $1000, but I want it to be $900"

```
Edition: Enterprise → Base: $1000/mo
  
Tenant "SpecialClient" gets:
  Override: MaxAdmins stays 1000 (no feature change)
  Cost Adjustment: -$100/mo (reason: "Volume discount deal #1234")
  
  → BaseAmount = 1000
  → AdjustmentAmount = -100
  → TotalAmount = 900 USD/mo
```

### Scenario 4: Currency Change Mid-Subscription

```
Tenant was paying in USD ($500/mo), wants to switch to EGP:
  
  Option 1 (Explicit price exists): Switch to EGP 25,000/mo
  Option 2 (No explicit price): Convert $500 → EGP at current rate
  
  New subscription record created with:
    Currency: EGP
    BaseAmount: 25,000 (or converted amount)
    (Override adjustments recalculated in new currency)
```

### Scenario 5: Free Edition (No Pricing)

```
Edition: Free → No EditionPrice records needed
  → TenantSubscription.BaseAmount = 0
  → TenantSubscription.Currency = USD (default, doesn't matter)
  → TenantSubscription.TotalAmount = 0
```

### Scenario 6: Trial → Paid Conversion

```
Tenant starts trial of Enterprise:
  → TenantSubscription.Type = Trial
  → TenantSubscription.TotalAmount = 0 (trial is free)
  
Tenant converts to paid:
  → TenantSubscription.Type = Monthly
  → TenantSubscription.Currency = (tenant chooses)
  → TenantSubscription.BaseAmount = (edition price in chosen currency)
  → TenantSubscription.TotalAmount = BaseAmount + Adjustments
```

### Scenario 7: AddOn Stacking

```
Tenant has Base subscription (Standard $500/mo) PLUS AddOn (Communication Pack $100/mo):
  
  Subscription 1 (Base):
    Edition: Standard, Amount: $500
  Subscription 2 (AddOn):
    Edition: Communication Pack, Amount: $100
  
  Total monthly cost: $600 (sum of active subscriptions)
```

---

## 6. Override Pricing Analysis

### Should overrides have their own price?

**Answer: YES, but optionally.**

| Override Type | Has Cost? | Example |
|---------------|-----------|---------|
| Sales deal (free bonus) | ❌ No cost | "Give them 10 extra admins as goodwill" |
| Paid upgrade | ✅ Positive cost | "500 admins instead of 50 = +$200/mo" |
| Negotiated discount | ✅ Negative cost | "Loyalty discount = -$100/mo" |
| Bug compensation | ❌ No cost | "Give them unlimited storage for 3 months" |

### How it works

```
TenantFeatureOverride (exists today):
  - TenantId, FeatureId, Value, Reason
  
NEW: OverrideCostAdjustment (optional 1:1 with override):
  - OverrideId (FK → TenantFeatureOverride)
  - Amount (decimal, positive=increase, negative=discount)
  - Currency (must match subscription currency, or in base USD for conversion)
  - Reason (sales justification, audit trail)
```

> [!IMPORTANT]
> **Not every override needs a cost adjustment.** The `OverrideCostAdjustment` is a separate optional entity. Most overrides are feature-only (no pricing impact). This avoids forcing every override to have a price.

---

## 7. Dashboard Integration Plan

### Current Dashboard State

The existing dashboard ([DashboardSummaryResponse](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Core/Core.Application/Abstractions/DashboardDTOs.cs#6-17)) tracks:
- Total/Active Admins, Users, Tenants, Roles
- Login metrics (today + failed 24h)

**Missing**: Zero subscription/pricing/revenue data.

### Proposed Dashboard Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   DASHBOARD MODULE                          │
│                                                              │
│  ┌─ Overview Page (enhanced existing) ─────────────────┐   │
│  │  KPI Cards: Total Revenue, Active Subs, MRR, ARR    │   │
│  │  Charts: Revenue trend, Subs by edition, by status  │   │
│  │  Quick links to subscriptions & editions             │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─ Home Page ─────────────────────────────────────────┐   │
│  │  Welcome + system health summary                     │   │
│  │  Recent subscription activity (last 7 days)          │   │
│  │  Upcoming expirations / renewals                     │   │
│  │  Revenue mini-chart (30-day trend)                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─ Subscription Analytics (NEW page) ─────────────────┐   │
│  │  Revenue by currency (with USD normalization)        │   │
│  │  Revenue by edition (pie/bar chart)                  │   │
│  │  Subscription growth over time                       │   │
│  │  Currency distribution (how many subs per currency)  │   │
│  │  Churn rate / trial conversion rate                  │   │
│  │  Top tenants by revenue                              │   │
│  │  Currency converter preview                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Dashboard Backend DTOs

```csharp
// New DTOs for subscription dashboard
record SubscriptionDashboardResponse(
    // KPIs
    decimal TotalMrrUsd,           // Monthly Recurring Revenue (normalized to USD)
    decimal TotalArrUsd,           // Annual Recurring Revenue
    int TotalActiveSubscriptions,
    int TrialSubscriptions,
    int ExpiringSoon,              // Expiring within 30 days
    
    // Breakdowns
    List<RevenueByEditionDto> RevenueByEdition,
    List<RevenueByCurrencyDto> RevenueByCurrency,
    List<SubscriptionGrowthDto> GrowthTrend,     // monthly over last 12 months
    List<SubscriptionStatusDistribution> StatusDistribution,
    
    // Conversion rates
    decimal TrialConversionRate,   // % of trials that converted to paid
    decimal ChurnRate              // % of subscriptions canceled/expired
);

record RevenueByEditionDto(string EditionName, decimal AmountUsd, int SubscriptionCount);
record RevenueByCurrencyDto(string CurrencyCode, decimal TotalInCurrency, decimal TotalInUsd, int Count);
record SubscriptionGrowthDto(string Month, int NewSubscriptions, int Cancellations, int NetGrowth);
```

---

## 8. Reporting Integration

### Subscription Report (New, dedicated report)

| Section | Data |
|---------|------|
| Summary | Total revenue (in selected currency), active subs, MRR, ARR |
| By Edition | Revenue per edition, subscriber count |
| By Currency | Revenue per currency with USD equivalent |
| By Status | Active, Trial, Expired, Canceled, Suspended counts |
| Tenant Details | Sortable table: Tenant, Edition, Currency, Amount, Status, Start, End |
| Override Costs | Tenants with cost adjustments, adjustment amounts |

### Audit Report Integration (Minimal)

Add to existing audit report:
- **Subscription events**: Created, changed, canceled, suspended, renewed
- **Pricing events**: Edition price changed, override cost adjusted
- **Currency events**: Tenant currency changed

```
Audit log entries (examples):
  [2026-03-01 14:30] Admin set Enterprise USD price to $1000/mo
  [2026-03-01 15:00] Tenant "Acme" subscribed to Enterprise in USD ($1000/mo)
  [2026-03-02 10:00] Override: Tenant "Acme" MaxAdmins 50→500 (+$200/mo adjustment)
  [2026-03-03 09:00] Tenant "Acme" changed currency USD→EGP
```

---

## 9. Tenant Subscription Currency Flow

### How currency works end-to-end

```mermaid
sequenceDiagram
    participant Admin
    participant API
    participant ExchangeService
    participant DB

    Note over Admin: Setting up edition pricing
    Admin->>API: Set Enterprise prices<br/>(USD=$1000, EUR=€950, EGP=50,000)
    API->>DB: Save EditionPrice records

    Note over Admin: Subscribing a tenant
    Admin->>API: Subscribe Tenant "Acme"<br/>Edition=Enterprise, Currency=SAR
    API->>DB: Check EditionPrice for SAR
    alt Explicit SAR price exists
        API->>DB: Use explicit price
    else No SAR price
        API->>ExchangeService: Convert $1000 USD → SAR
        ExchangeService-->>API: 3,750 SAR
    end
    API->>DB: Create TenantSubscription<br/>Currency=SAR, BaseAmount=3750,<br/>TotalAmountUsd=1000

    Note over Admin: Viewing in different currency
    Admin->>API: GET /subscriptions?viewCurrency=EUR
    API->>ExchangeService: Convert each sub's amount to EUR
    API-->>Admin: Subscription list with EUR display amounts
```

### Currency change flow

```
1. Tenant requests currency change (SAR → USD)
2. System looks up EditionPrice for new currency
3. If explicit price exists → use it
4. If not → convert current amount at live rate
5. Recalculate all override adjustments in new currency
6. Update TenantSubscription with new Currency + amounts
7. Store TotalAmountUsd for reporting consistency
8. Audit log: "Currency changed from SAR to USD"
```

---

## 10. Entity Model Changes

### New Entities

| Entity | Location | Purpose |
|--------|----------|---------|
| `EditionPrice` | Entitlements.Domain | Multi-currency prices per edition per billing cycle |
| `OverrideCostAdjustment` | Entitlements.Domain | Optional cost impact of a feature override |
| [Currency](file:///E:/SYNFLOX-Project/synflox-backend/core/SYNFLOX.Core.Infrastructure/Services/CurrencyExchangeService.cs#235-248) enum | Core.Domain | Supported currency codes |
| `BillingCycle` enum | Entitlements.Domain | Monthly, Yearly, Lifetime |

### Modified Entities

| Entity | Changes |
|--------|---------|
| [TenantSubscription](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/TenantSubscription.cs#9-63) | Add [Currency](file:///E:/SYNFLOX-Project/synflox-backend/core/SYNFLOX.Core.Infrastructure/Services/CurrencyExchangeService.cs#235-248), `BaseAmount`, `AdjustmentAmount`, `TotalAmount`, `TotalAmountUsd`, `BillingCycle` |
| [Edition](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/Edition.cs#9-61) | No changes (pricing is in separate `EditionPrice` table) |
| [TenantFeatureOverride](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/TenantFeatureOverride.cs#11-31) | No changes (cost is in optional `OverrideCostAdjustment`) |

### New Core Services

| Service | Location | Purpose |
|---------|----------|---------|
| [ICurrencyExchangeService](file:///E:/SYNFLOX-Project/synflox-backend/core/SYNFLOX.Core.Application/Services%20Interfaces/ICurrencyExchangeService.cs#8-44) | Core.Application | Currency conversion interface |
| [CurrencyExchangeService](file:///E:/SYNFLOX-Project/synflox-backend/core/SYNFLOX.Core.Infrastructure/Services/CurrencyExchangeService.cs#41-50) | Core.Infrastructure | Live rate fetching from open.er-api.com |
| `ISubscriptionPricingService` | Entitlements.Application | Calculate total price for a subscription |

### New API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/editions/{id}/prices` | Get all prices for an edition |
| PUT | `/api/v1/editions/{id}/prices` | Set/update prices for an edition |
| GET | `/api/v1/currencies/rates?base=USD` | Get current exchange rates |
| PUT | `/api/v1/tenants/{id}/subscription/currency` | Change subscription currency |
| GET | `/api/v1/dashboard/subscriptions` | Subscription analytics dashboard |
| GET | `/api/v1/reports/subscriptions` | Subscription report export |

---

## 11. Decisions Needed

> [!IMPORTANT]
> Please review these questions before I start implementation:

### 1. Pricing Model Confirmation
Do you agree with **Hybrid (Option D)**: Edition-level base pricing + optional per-override cost adjustments?

### 2. Billing Cycles
Should editions have separate prices for each cycle?
- **Option A**: Single price per currency (admin multiplies manually for yearly = monthly × 12)
- **Option B** (recommended): Separate `MonthlyAmount`, `YearlyAmount`, `LifetimeAmount` per currency (allows yearly discounts like $500/mo but $5,000/yr instead of $6,000/yr)

### 3. Currency Enum Location
- **Option A**: Put [Currency](file:///E:/SYNFLOX-Project/synflox-backend/core/SYNFLOX.Core.Infrastructure/Services/CurrencyExchangeService.cs#235-248) enum in `Core.Domain` (available to all modules — recommended, same as SYNFLOX)
- **Option B**: Put in `Entitlements.Domain` (more isolated but limits reuse)

### 4. Dashboard Scope
For the initial implementation, should the dashboard include:
- **(a)** Just KPI cards + basic charts (faster to ship)
- **(b)** Full analytics with growth trends, churn rates, currency distribution (more comprehensive)

### 5. Override Cost — Per-Currency or Base Currency?
When an admin sets an override cost adjustment:
- **Option A**: Set adjustment in the subscription's currency (simpler, but changes if tenant switches currency)
- **Option B** (recommended): Set adjustment in USD (base), auto-convert to subscription currency (consistent regardless of currency switches)

### 6. Free Plan Handling
Should the Free edition:
- **(a)** Have `EditionPrice` records with Amount=0
- **(b)** (recommended) Have NO `EditionPrice` records (null = free, cleaner)

