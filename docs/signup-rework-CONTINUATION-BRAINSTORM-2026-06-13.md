# 🧠 Signup Rework — Continuation Brainstorm (post-audit)

> **Date:** 2026-06-13. **Mode:** Brainstorming / design — no code changes.
> **Builds on:** the previous agent's `signup_brainstorm_deep_dive.md`, `contact_sales_deep_dive.md`, `implementation_plan.md`, AND the independent audit (`docs/signup-rework-AUDIT-2026-06-13.md`), AND the locked decisions in `docs/signup-flow-redesign.md`.
> **Note on research:** the live web-research agents (Google/Stripe/Salesforce currency + enterprise-pricing patterns) were killed mid-run by the session rate limit. The "what the greatest do" sections below are **expert synthesis** of well-established 2024-25 patterns; they are correct in pattern but should have live citations appended in a follow-up before final sign-off. Flagged inline as [VERIFY-LIVE].

---

## 1. Locked decisions (your confirmations, restated so nothing drifts)

| # | Decision | Source |
|---|---|---|
| D1 | **Keep the 3 verticals (General/ERP/Healthcare); ask the business type ONCE.** Discovery Q1 *is* the vertical pick — there is no separate CategoryStep. | You, Q&A |
| D2 | **Persona-driven, DYNAMIC recommendation.** Q1 (vertical) + Q2 (team size) + Q3 (priorities) feed a *data-driven* scorer that highlights the best-fit plan. Not a static map. | You, Q&A |
| D3 | **Tier names: Free / Pro / Ultra / Enterprise.** Enterprise = contact-sales, **no price**, CTA literally **"Contact Sales"** (localized). | You, Q&A |
| D4 | **Contact-sales editions never carry a public price** and are never self-service-purchasable; they go through a lead → sales-assisted flow with negotiated/custom pricing. | You, Q&A |
| D5 | Currency: **decision still open** — you asked "what do the greatest (Google etc.) do?" Answered in §2 with a recommendation to confirm. | You, Q&A |
| D6 | Q3 "what matters most" single- vs multi-select: **decision still open** — answered in §4. | You, Q&A |

**Audit correction to fold in:** the previous agent built to **Free/Pro/Business/Enterprise** and left currency, the comparison table, and the double-ask unfixed. The corrected plan in §6 fixes all of these.

---

## 2. Currency — what the greatest platforms actually do, and the recommendation

### 2.1 The patterns [VERIFY-LIVE]
- **Google (Cloud / Workspace / Play):** currency is bound to the **billing account's country**, chosen once at signup and effectively **locked** thereafter (changing it means a new payments profile). Play shows prices in the account-country's currency.
- **Apple App Store:** currency locked to the Apple-ID **region**; prices are **hand-set regional tiers** (PPP-adjusted), *not* raw FX of a USD base.
- **Netflix / Spotify:** currency locked to **country of signup**, with deliberately **hand-set local prices** (market/PPP pricing), not FX conversion.
- **Stripe (as a billing engine):** supports auto-detected **presentment currency** + "Adaptive Pricing," but settlement and tax follow the merchant config and the **card's billing country**.
- **B2B (Salesforce/HubSpot/Datadog):** typically **anchor in USD**, localize *display*, and finalize currency at contract/checkout against the billing country.

### 2.2 The consensus
1. Currency follows **country**, not a free-floating dropdown.
2. It's **auto-detected** then **locked to the billing country** through checkout (tax + anti-arbitrage).
3. Strategic markets get **hand-set prices** (PPP), not FX; everything else **FX-converts from USD** with an "approximate, billed in USD" disclosure.
4. The override is **"change country,"** not "change currency."

### 2.3 Why locking matters (security/finance)
A free currency switch invites **PPP arbitrage** — a buyer in a high-price region VPNs to a cheap one. B2B deal sizes make this material. Binding to country (and ultimately the **card's billing country at Stripe**) is the standard defense. IP geo is a **UX hint only**, never the security boundary (already true in `GeoIpHelper`).

### 2.4 Recommendation for SCRIPE (B2B, Egypt-based, global) — *confirm this*
- **Auto-detect country** via existing `GeoIpHelper` → currency via `CountryCurrencyMap` (EG→EGP already mapped).
- Replace the manual USD/EUR/SAR pills with a **"Billing country: 🇪🇬 Egypt (EGP) · [Change]"** affordance opening a **searchable country picker** (changing country changes currency). Matches the previous agent's own Part-4 proposal — good instinct, just never built.
- **Hand-set prices** for strategic currencies — **USD, EUR, SAR, EGP** — via `EditionPrice` rows (the model already supports explicit per-currency amounts that override FX). EGP should be a *deliberate* price, not FX of USD.
- **FX-convert** unsupported currencies from USD, shown as `≈ EGP 2,450/mo` + tooltip "Approximate; billed in USD," using `Intl.NumberFormat`.
- **Thread the resolved currency + symbol into `PlanCard`** and kill the hardcoded `$` (audit P0-4).
- Lock the chosen currency through Stripe checkout (presentment currency = chosen country's currency).

**Open question O1:** Confirm the auto-detect + country-locked model (with a quiet "change country"), and confirm the strategic currency set = **USD, EUR, SAR, EGP**. (You strongly implied "auto, EGP in Egypt" — this formalizes it.)

---

## 3. Enterprise (contact-sales) negotiated pricing — model + flow

### 3.1 What the greatest do [VERIFY-LIVE]
Salesforce / HubSpot / Datadog / Snowflake Enterprise = **"Contact sales," no public price**. After negotiation: a **quote/order form** sets a **custom amount + custom entitlements** (seats, limits, SSO, dedicated support, SLA). Billing is usually **invoice / PO / wire**, annual upfront — **not** self-service card. The agreed price is a **stored negotiated value independent of the public price list**. Stripe primitives for this: ad-hoc **custom Prices**, **Quotes**, **Invoicing**, **Subscription Schedules**.

### 3.2 SCRIPE today (from the audit)
- ✅ Contact-sales editions have no `EditionPrice` rows; `priceDisplay:"custom"`.
- ✅ `TenantSubscription` already snapshots `BaseAmount / AdjustmentAmount / TotalAmount / Currency / ExchangeRateToUsd`.
- ✅ `TenantFeatureOverride` exists for per-tenant custom entitlements.
- ❌ **No admin command/flow to set a negotiated amount** when assigning a contact-sales edition; no quote/invoice concept; the new `ConvertLeadToTenant` doesn't even assign an edition (audit P0-1).

So the **data bones exist** — what's missing is the *workflow* to write a negotiated price + custom entitlements onto the subscription, plus a payment mode that isn't self-service card.

### 3.3 Recommended design
1. **Custom price at assignment.** Extend the admin "assign edition / convert lead" flow with: `customAmount`, `currency`, `billingCycle | manual`, optional `customFeatureOverrides[]`. Store the amount as the subscription's snapshot `TotalAmount` with a `IsCustomPrice = true` flag so it's clearly *not* derived from `EditionPrice`.
2. **Payment mode for enterprise:** `Invoice / Manual / Offline` (no Stripe self-service). Optionally generate a Stripe **ad-hoc Price + payment link** or **Quote** for card/ACH if desired later. v1 can be "manual/invoice — provisioned by admin, `SkipPayment`."
3. **Custom entitlements** via `TenantFeatureOverride` rows set during conversion (e.g., unlimited users, dedicated SLA).
4. **Fix P0-1 first** — none of this matters until `TenantProvisioner` actually assigns an edition.

**Open question O2:** For v1 Enterprise, is **invoice/manual provisioning (admin sets custom price, SkipPayment)** enough, or do you also want a **Stripe-generated payment link/quote** so enterprise clients can pay by card online? (Recommendation: manual/invoice for v1; payment-link as a fast-follow.)

---

## 4. The dynamic recommendation engine + Q3 single-vs-multi

### 4.1 Make it data-driven, not hardcoded (D2)
The previous engine hardcodes signal lists (`enterpriseSignals`, `proSignals`) — that's a static map wearing a scoring costume; it drifts the moment the seeder changes. Truly dynamic = **score each edition against the user's answers using the edition's own seeded data**:
- **Team size → seat fit:** compare `teamSize` against each edition's seeded `Identity.Users.MaxPerTenant` / `Admins.MaxPerTenant` feature values. An edition that can't hold the team is downranked; the cheapest that fits is upranked.
- **Priorities → feature coverage:** map each selected priority to feature keys (e.g. `sso` → `Identity.SSO.Enabled`, `compliance` → audit/SLA features) and score how many the edition actually includes (from `EditionFeature`).
- **Output:** ranked editions + **human-readable reasons** ("Recommended because it covers SSO + audit logs and supports up to 200 users").
- **Where it lives:** a **backend** `GET /signup/recommendation?vertical&teamSize&priorities[]` returning `{ recommendedEditionId, reasons[] }` — keeps logic server-side (matches "all business logic backend-side"), updates automatically when the catalog changes, and avoids the frontend substring-match fragility (audit P2). The frontend just renders the badge + reasons.

### 4.2 Single vs multi select for Q3 [VERIFY-LIVE]
Best practice for a *recommendation-driving* "what matters most / goals" question is **multi-select, capped (max 3), optional** — needs aren't mutually exclusive, and multiple signals materially improve the scorer (Typeform/HubSpot/Monday onboarding patterns). Single-select is only better when the answer must map 1:1 to a hard path. Since SCRIPE wants a *scorer*, **multi-select (max 3)** is the right call.

**Open question O3:** Confirm Q3 = **multi-select, max 3, optional**, feeding the backend scorer.

---

## 5. Gaps the previous brainstorm MISSED entirely (carry forward)
From the audit + my session-1 review — none of these are in the Gemini artifacts:
- The **comparison-table body** was never designed *or* built — it needs an actual feature-matrix component sourced from `comparisonCategories` (data already exists in the VM).
- **Currency auto/country-lock** was proposed (Part 4) but **not built**, and the `$` hardcode + missing EGP remain.
- **Negotiated enterprise pricing** model/flow (§3) — the deep-dive said "no prices = correct" but stopped there; it never designed *how* a custom deal gets priced and provisioned.
- The **convert saga atomicity/compensation** (audit P0-1/P1-6) — the plan assumed a clean `ConvertLeadToTenantCommand` but the cross-store saga + edition-assignment step were under-specified, and the built version is broken.
- **i18n `{{ }}` convention** — the new strings broke it (audit P1-4).

---

## 6. Corrected end-to-end flow (the target)

```
PHASE 1 — Discovery (full-screen, progress bar hidden)
  Q1 Vertical  (= category; the ONLY business-type question)   → single select
  Q2 Team size                                                  → single select
  Q3 Priorities (dynamic per vertical)                          → MULTI, max 3, optional
     └─ fires backend recommendation → { recommendedEditionId, reasons[] }

PHASE 2 — Plan (full-screen, progress bar visible)
  Billing country: 🇪🇬 Egypt (EGP) · [Change]   (auto-detected, country-locked)
  Monthly ↔ Annual (save X%, computed from real prices)
  4 cards: Free / Pro / Ultra / Enterprise  (ALL from API, incl. contact-sales)
    ⭐ "Recommended for you" + reasons on the best-fit card
    CTA per checkoutMode:
      free          → "Get started free"            (no card)
      trial         → "Start 14-day free trial"      (card required)
      checkout      → "Subscribe — {price}/mo"       (billed today)
      contact-sales → "Contact Sales"  (localized)   → leaves wizard → ContactSalesStep
  [Compare all features ▾]  → REAL feature matrix (Free/Pro/Ultra/Enterprise columns),
                              rows highlighted by Q3 priorities, prices in resolved currency

PHASE 3 — Account → Verify → Workspace → Review  (card layout, progress bar)
  Review CTA matches checkoutMode (free/trial/checkout); contact-sales never reaches here.

ENTERPRISE branch — ContactSalesStep (lead capture, pre-filled from Discovery, + phone)
  → lead → admin CRM → Convert to Tenant (assigns edition + custom price + entitlements)
```

---

## 7. Decision log

| Decision | Choice | Why / alternatives |
|---|---|---|
| Verticals | Keep 3, pick once (Q1=category) | Multi-product platforms (HubSpot hubs, Zoho) keep distinct catalogs but ask once. Drops the double-ask. |
| Tiers | Free / Pro / Ultra / Enterprise | Your call; Enterprise=contact-sales. Audit found the build used "Business" — to be corrected. |
| Recommendation | Backend, data-driven scorer | Avoids static drift + frontend substring fragility; updates with the catalog. |
| Q3 select | Multi, max 3, optional | Standard for recommendation-driving "goals"; more signal, capped friction. |
| Currency | Auto-detect, country-locked, hand-set strategic prices (USD/EUR/SAR/EGP), FX else | Matches Apple/Netflix/Google PPP+country-lock; prevents arbitrage; backend already supports it. |
| Enterprise pricing | Negotiated custom amount + entitlements, invoice/manual v1 | Matches Salesforce/HubSpot; reuses existing snapshot + override model. |
| Stepper | Progress bar (already built) | Modern SaaS killed numbered steppers; this part the agent got right. |

---

## 8. Open questions for you (blocking final design sign-off)
- **O1 — Currency:** confirm auto-detect + country-locked (quiet "change country"), strategic currencies = USD/EUR/SAR/EGP, FX+disclosure for the rest.
- **O2 — Enterprise payment:** invoice/manual provisioning for v1 (admin sets custom price), or also a Stripe payment-link/quote now?
- **O3 — Q3:** confirm multi-select (max 3, optional) feeding a backend recommender.
- **O4 — Scope/sequencing:** do you want me to (a) drive the *fixes* (audit P0/P1) to closure first, then (b) the *new* design (currency/enterprise-pricing/comparison table)? Recommended order: P0 blockers → currency + comparison table (your original complaints) → tier rename + recommender → enterprise pricing → CRM convert UI → polish.

> Once O1-O4 are answered, this exits brainstorming and becomes an implementation plan that **supersedes** the previous agent's `implementation_plan.md` (which is now partly built and partly wrong — see audit).
