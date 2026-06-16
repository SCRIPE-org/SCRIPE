# Design Spec: Entitlements Frontend Refactor & Redesign

This specification defines the architectural refactoring, structural file decomposition, and visual UI/UX redesign of the SCRIPE frontend entitlements sub-modules.

## Overview
* **Register**: Product (Design serves the product workflows).
* **Target Audience**: Tenants/Merchants (managing payouts and subscriptions) and System Administrators (managing Editions, features, and billing overview).
* **Core Brand Aesthetic**: Sleek B2B SaaS startup (vibrant gradient accents, modern dark/light mode toggles, micro-animations, glassmorphic card surfaces, highly readable typography), constrained to the defined primary/secondary theme variables (`var(--brand-violet)`, `var(--primary)`, etc.) to preserve branding and avoid odd color styling.
* **Localization Constraint**: 100% support for bilingual localization (English LTR and Arabic RTL layout directions) using standard `useI18n()` tokens. Date, number, and currency formatting must be dynamic based on the active locale.

---

## 1. Architectural Restructuring & File Decomposition

The primary architectural goal is to satisfy the view file size constraint (**views < 200 lines max**) by decomposing large monolithic view files into dedicated presentation sub-components.

```mermaid
graph TD
    subgraph stripe-connect [stripe-connect Sub-Module]
        TenantStripeConnectView[TenantStripeConnectView.tsx] --> StripeConnectHero[components/StripeConnectHero.tsx]
        TenantStripeConnectView --> StripeOnboardingStepper[components/StripeOnboardingStepper.tsx]
        TenantStripeConnectView --> StripeAccountKpis[components/StripeAccountKpis.tsx]
        TenantStripeConnectView --> StripeTransactionsLog[components/StripeTransactionsLog.tsx]
    end

    subgraph subscriptions [subscriptions Sub-Module]
        SubscriptionsOverviewView[SubscriptionsOverviewView.tsx] --> SubscriptionsKpiGrid[components/SubscriptionsKpiGrid.tsx]
        SubscriptionsOverviewView --> SubscriptionsDistributionCharts[components/SubscriptionsDistributionCharts.tsx]
        SubscriptionsOverviewView --> UpcomingRenewalsTimeline[components/UpcomingRenewalsTimeline.tsx]
        SubscriptionsOverviewView --> SubscriptionsDataTable[components/SubscriptionsDataTable.tsx]
    end
```

### Proposed File Structure Changes

#### A. Stripe Connect Sub-module
* **Modify**: [TenantStripeConnectView.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/entitlements/stripe-connect/src/presentation/views/TenantStripeConnectView.tsx) (Decompose from 1,054 lines to ~120 lines).
    * *Responsibility*: Act as a routing controller, resolve query/mutation states from `useTenantConnectViewModel`, and coordinate layout wrappers.
* **New**: `components/StripeConnectHero.tsx` (Handles the not-onboarded state banner and onboarding action CTA).
* **New**: `components/StripeOnboardingStepper.tsx` (Guided stepper for setup progress).
* **New**: `components/StripeAccountKpis.tsx` (Account settings, payout delay days, and active capabilities badges).
* **New**: `components/StripeTransactionsLog.tsx` (Data grid table displaying collected and refunded payments, replacing native `<select>` dropdowns with `@core/ui/select`).

#### B. Subscriptions Sub-module
* **Modify**: [SubscriptionsOverviewView.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/entitlements/subscriptions/src/presentation/views/SubscriptionsOverviewView.tsx) (Decompose from 850 lines to ~150 lines).
    * *Responsibility*: Orchestrate dashboard layout, handle search/filter state sync, and resolve the overview viewmodel.
* **New**: `components/SubscriptionsKpiGrid.tsx` (Unified metric grid displaying MRR, Gross Revenue, Refunded, Net Revenue, ARPU, Churn Rate, and Active/Trial counts).
* **New**: `components/SubscriptionsDistributionCharts.tsx` (Recharts interactive charts panel).
* **New**: `components/UpcomingRenewalsTimeline.tsx` (Sleek list displaying tenant subscriptions with approaching renewal dates).
* **New**: `components/SubscriptionsDataTable.tsx` (Data grid rendering the details of all active tenant subscriptions).

#### C. Tenant Plans & Gateways Sub-modules
* **Modify**: [TenantPlanComparisonView.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/entitlements/tenant-plans/src/presentation/views/TenantPlanComparisonView.tsx) (Decompose from 544 lines to ~100 lines).
* **New**: `components/ComparisonPricingCards.tsx` (Renders the plan subscription purchase options).
* **New**: `components/ComparisonFeaturesGrid.tsx` (Matrix displaying checklist comparison of edition capabilities).
* **Modify**: [TenantPaymentGatewaysView.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/entitlements/tenant-gateways/src/presentation/views/TenantPaymentGatewaysView.tsx) (Decompose from 614 lines to ~130 lines).
* **New**: `components/GatewaySetupForm.tsx` (Gateway credentials fields replacing native input elements with `@core/ui/input`).
* **New**: `components/GatewayStatusCards.tsx` (Visual status configuration blocks for active gateways).

---

## 2. Visual & UI/UX Redesign Blueprint

### Navigation Hub Integration (Nexus Layout Integration)
* **Design Selection**: **Option A (Top Tabbed Page Shell)**.
    * The [NexusSecondaryRail](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/ui/layout/nexus/nexus-secondary-rail.tsx) sidebar will display a single unified **Billing & Plans Hub** menu link.
    * Clicking the link loads the hub route (`(modules)/billing-hub`), which renders top tabs using `@core/ui/tabs` (`Overview`, `Subscriptions`, `Stripe Connect`, `Plans`, `Gateways`). This keeps the rail clean and enables fluid viewport interactions.

### Metrics & Data Visualizations (Recharts Integration)
* Custom CSS conic-gradients will be replaced with responsive, animated Recharts elements:
    * **Doughnut Chart**: Handles status distributions (Active, Trialing, Suspended, Canceled) using theme colors (`--chart-1` to `--chart-5` custom properties).
    * **Horizontal Bar Chart**: Renders Revenue by Edition, enabling clear visual comparison.
    * **Area Chart**: Shows subscription growth trends with smooth gradient fills and active hover highlights.

### Setup Wizards & Dialog Editors
* Guided creation wizards (e.g. creating/editing Editions) will be redesigned using a horizontal visual progress stepper (Basics ➔ Pricing ➔ Feature Gates ➔ Promotions).
* Dialog forms will leverage `@core/ui/dialog` or `@core/ui/sheet` drawers to avoid breaking the user's flow.

---

## 3. Localization Strategy (Bilingual Support)

* **i18n Directives**:
    * All visual labels, text paragraphs, buttons, tooltips, and place-holders must render using `useI18n()` translations.
    * Layout columns, charts, card spacings, and flex directions must adapt dynamically to the language direction (`rtl` for Arabic, `ltr` for English).
* **Formatting Localization**:
    * Dates must be formatted dynamically based on locale context using standard locale formatters:
      ```typescript
      new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", { ... }).format(date);
      ```
    * Currency values must resolve the default currency per merchant account and format accordingly:
      ```typescript
      new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US", {
        style: "currency",
        currency: account.defaultCurrency || "USD"
      }).format(amount);
      ```

---

## 4. UI Component Standardizations
No native HTML input/select elements are allowed. The refactoring will map them to the design system:
* `<select>` ➔ `@core/ui/select`
* `<input>` ➔ `@core/ui/input`
* `<button>` ➔ `@core/ui/button`
* `<table>` ➔ `@core/ui/table`

---

## 5. Verification Plan

### Automated Build Verification
* Run frontend compiler gates:
  ```bash
  scripe build frontend
  ```
  Ensure compile output compiles with 0 errors.

### Manual UX Verification
* Deploy the billing workspace and verify in both dark and light modes.
* Verify layout switches cleanly when changing language profile (English ➔ Arabic).
* Ensure interactive tooltips on the Recharts graphs display localized currency indicators correctly.
