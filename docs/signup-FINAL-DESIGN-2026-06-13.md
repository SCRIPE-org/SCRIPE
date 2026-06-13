# 🏛️ SCRIPE Signup & Onboarding — FINAL DESIGN

> **Date:** 2026-06-13. **Status:** Design complete, pending your sign-off on the Decision Log (§12).
> **Companions:** `signup-RESEARCH-APPENDIX-2026-06-13.md` (cited evidence), `signup-rework-AUDIT-2026-06-13.md` (what exists/what's broken), `signup-MASTER-IMPLEMENTATION-PLAN-2026-06-13.md` (build order).
> **Supersedes:** the previous agent's `implementation_plan.md` and partially its brainstorm. Where it conflicts with `docs/signup-flow-redesign.md` (the older locked spec), THIS doc + your latest confirmations win — most notably **currency is now auto/country-locked, not user-picked (overrides redesign §U1)**, and **tiers are Free/Pro/Ultra/Enterprise**.

---

## 1. Scope & locked decisions

**Goal:** the smartest, most polished, production- and enterprise-scale self-service signup + onboarding for a multi-vertical B2B SaaS based in Egypt selling globally — with a real sales-assisted Enterprise motion.

| # | Decision | Status |
|---|---|---|
| D1 | Keep 3 verticals (General/ERP/Healthcare); ask business type **once** (Discovery Q1 = the vertical). No separate CategoryStep. | ✅ confirmed |
| D2 | **Dynamic, data-driven** plan recommendation from Q1+Q2+Q3 (backend scorer). | ✅ confirmed |
| D3 | Tiers: **Free / Pro / Ultra / Enterprise**; Enterprise = contact-sales, **no public price**, CTA **"Contact Sales"** (localized). | ✅ confirmed |
| D4 | Currency **auto-detected + country-locked**; hand-set **USD/EUR/SAR/EGP**, FX the rest. Override = "change country," not a currency dropdown. | ✅ confirmed (§3) |
| D5 | Q3 "what matters most" = **multi-select, max 3, optional** + a "which matters most?" top-1 flag. | ✅ confirmed (research-backed) |
| D6 | Enterprise = **full** solution: negotiated custom price + custom entitlements + payment via gateway-generated **payment link/quote OR invoice OR manual**, behind a **gateway-agnostic** abstraction. No half-measures. | ✅ confirmed (§6) |

---

## 2. The end-to-end target flow

```
┌─ PHASE 1 · DISCOVERY (full-screen, no progress bar) ───────────────────────┐
│ Q1  Vertical  → General / ERP / Healthcare   [single]   = the ONLY org Q    │
│ Q2  Team size → solo / 2-10 / 11-50 / 51-200 / 200+   [single]              │
│ Q3  Priorities (dynamic per vertical)  [multi, max 3] + "top priority?" tag │
│       ↓ on completion → POST /signup/recommendation                         │
│       ← { recommendedEditionId, reasons[] }                                 │
└─────────────────────────────────────────────────────────────────────────────┘
┌─ PHASE 2 · PLAN (full-screen, progress bar visible) ───────────────────────┐
│ Billing country: 🇪🇬 Egypt (EGP) · [Change country]   (auto, country-locked)│
│ Monthly ↔ Annual (save X%, computed from real seeded prices)               │
│ 4 cards from API:  Free · Pro · Ultra · Enterprise                          │
│   ⭐ "Recommended for you — best fit for a team of N who care about X"       │
│   CTA per server checkoutMode:                                             │
│     free → "Get started free" (no card)                                    │
│     trial → "Start 14-day free trial" (card required)                      │
│     checkout → "Subscribe — {price}/mo" (billed today)                     │
│     contact-sales → "Contact Sales" → leaves wizard → ContactSalesStep      │
│ [Compare all features ▾] → REAL feature matrix (4 columns, grouped rows,   │
│    Q3-priority rows highlighted, prices in resolved currency)              │
└─────────────────────────────────────────────────────────────────────────────┘
┌─ PHASE 3 · ACCOUNT → VERIFY → WORKSPACE → REVIEW (card, progress bar) ──────┐
│ Account (≤3 core fields) → Email OTP → Workspace (subdomain live-preview)   │
│ → Review (CTA matches checkoutMode; free shows no payment language)         │
└─────────────────────────────────────────────────────────────────────────────┘
   free → in-page provision → Complete
   trial/checkout → Stripe → /signup/finalize (poll → activate)
   ENTERPRISE → ContactSalesStep (lead, pre-filled + phone) → Sales CRM → Convert
```

**This fixes:** the double-ask (Q1 is the only org question; CategoryStep deleted), the empty comparison table (real matrix), the manual currency pills (country-locked auto), the "is it a card?" ambiguity (per-card CTA), and the dead recommendation (now backend-driven, data-driven).

---

## 3. Currency & pricing localization (D4)

**Model (research §A):** billable currency binds to the **billing country**; presentment auto-detected by geo/IP (already in `GeoIpHelper`); strategic currencies hand-set, the rest FX-converted with disclosure.

### 3.1 Detection & lock
- On Plan step load: use `PricingContextResponse.detectedCountry` → currency (EG→EGP). Show **"Billing country: 🇪🇬 Egypt (EGP) · [Change country]"** — a searchable **country** picker (changing country changes currency). **Delete the USD/EUR/SAR pill selector.**
- The chosen country/currency **binds through Stripe checkout** (presentment currency = chosen currency) for tax + anti-arbitrage.

### 3.2 Pricing strategy
- **Strategic currencies = USD, EUR, SAR, EGP** → hand-set `EditionPrice` rows (deliberate market/PPP prices, not FX). The model already supports explicit per-currency amounts (`EditionPrice` keyed by `(EditionId, Currency, BillingCycle)`).
- **Stripe `currency_options`** carries the same hand-set amounts; Stripe Adaptive Pricing FX-converts the long tail (and is automatically suppressed for currencies present in `currency_options` — research §A.5).
- **Unsupported currency** → display `≈ EGP 2,450/mo` + tooltip "Approximate, billed in USD," computed from `recommendedCurrency` rate.

### 3.3 Formatting
- **Always `Intl.NumberFormat(locale, { style:'currency', currency })`.** Kill the hardcoded `$` in `PlanCard` (audit P0-4); thread `{ currency, locale }` into every price render. Arabic locales (`ar-EG`, `ar-SA`) get correct symbol placement + Arabic-Indic digits automatically.

### 3.4 Seeder change
Add **EGP** (and confirm SAR) hand-set rows to all priced editions (Pro, Ultra) across all 3 verticals, monthly + yearly. Free has none (free); Enterprise has none (custom).

---

## 4. Dynamic recommendation engine (D2, D5)

**Backend, data-driven, transparent scorer** (research §C.3/C.5) — not a hardcoded signal list (the current `recommendationEngine.ts` is a static map and lives client-side; replace with a server endpoint).

### 4.1 Endpoint
`GET /api/v1/auth/signup/recommendation?vertical={key}&teamSize={bucket}&priorities=a,b,c&topPriority=a`
→ `{ recommendedEditionId, tierKey, reasons: ["Best fit for a team of 51-200","Covers SSO + audit logs"] }`

### 4.2 Scoring (uses existing seeded data — no new data needed)
```
score(edition) = w1 · teamSizeFit + w2 · priorityCoverage      // w1=0.5, w2=0.5 (tunable)

teamSizeFit:    map teamSize bucket → required seats; compare to the edition's
                seeded Identity.Users.MaxPerTenant / Admins.MaxPerTenant feature values.
                Full marks if it comfortably fits; penalize if it can't hold the team
                (under-provision) or is wildly oversized (overspend).
priorityCoverage: map each selected priority → feature key(s)
                (sso→Identity.SSO.Enabled, compliance→audit/SLA features, …);
                fraction of priorities the edition's EditionFeature set covers,
                weighting topPriority highest.
```
- Rank editions; return the top **self-service** edition as `recommendedEditionId`. If the score points at Enterprise (contact-sales), recommend it with reasons but the CTA is still "Contact Sales."
- **Auto-updates** when the seeder/feature catalog changes — that's what makes it "dynamic," not the previous hardcoded lists.

### 4.3 Q3 question (research §C.2)
- Multi-select, **max 3**, **optional**; options are **per-vertical** (already implemented in `discoveryConstants.ts`, keep). Add a lightweight **"Which matters most?"** to flag the top-1 (radio among the chosen, or "first pick = top"). This gives the scorer depth without unbounded-checkbox noise.

### 4.4 Badge (FTC-safe — research §C.4)
- Honest copy: **"Recommended for you"** + the reason. **Never** pre-select/auto-add the recommended tier at checkout. Keep all tiers visible. No fake urgency.

---

## 5. Plan picker + the feature comparison table (audit P0-3)

The data (`comparisonCategories`) already exists in the viewmodel; the **table body was never rendered**. Design the matrix component:
- **Columns:** Free · Pro · Ultra · Enterprise (current vertical).
- **Rows:** grouped by feature category (from `EditionFeature` grouping); each cell shows the edition's value/label (✓/✗/number/text) using `DisplayLabelEn/Ar`.
- **Highlight** rows matching the user's Q3 priorities.
- **Prices** in the resolved currency via `Intl.NumberFormat`.
- **Enterprise column** shows "Custom" (no price) + "Contact Sales" CTA.
- Sticky header row + plan CTAs repeated at the bottom of the table.

---

## 6. Enterprise / contact-sales — the full solution (D6)

**Principle (research §B):** Enterprise = no public price, "Contact Sales," negotiated quote, custom entitlements, paid by gateway link/quote OR invoice OR manual — behind a **gateway-agnostic** abstraction.

### 6.1 Lead → negotiation → provisioning lifecycle
```
ContactSalesStep (lead, pre-filled from Discovery + phone)
  → PlatformLead (New)  → Sales CRM
  → Sales qualifies → "Convert to Tenant" (admin)
       sets: edition (Enterprise) + NEGOTIATED custom amount + currency + cycle
             + custom entitlements (seats, SSO, SLA, dedicated support)
             + payment rail:  [Payment Link/Quote] | [Invoice net-terms] | [Manual/offline]
  → Tenant provisioned (edition assigned!) with a CUSTOM-PRICE subscription snapshot
  → Lead = Converted, ConvertedToTenantId set, activity logged
```

### 6.2 Negotiated pricing data model
- **Subscription price snapshot, custom-flagged.** `TenantSubscription` already snapshots `BaseAmount/AdjustmentAmount/TotalAmount/Currency/ExchangeRateToUsd`. Add `IsCustomPrice (bool)` and nullable `PublicEditionPriceRef` so a negotiated amount lives on the subscription and is clearly **not** from the public `EditionPrice` catalog (mirrors Stripe inline `price_data`, research §B.4). Enterprise editions keep **zero `EditionPrice` rows**.
- **Custom entitlements per tenant.** Reuse `TenantFeatureOverride` for negotiated limits (unlimited users, dedicated SLA, SSO on). Provisioning reads overrides, not price.
- **Audit trail.** Persist quote/offer reference, who set the price, approval state, accepted-at, and gateway object IDs.

### 6.3 Payment rails (gateway-agnostic abstraction)
Introduce a **`IBillingProvider` port** (ports & adapters, research §B.5) with a `StripeBillingProvider` adapter:
```
IBillingProvider
  StartSelfServiceCheckout(editionPrice, currency, trial?)   // existing self-serve path
  CreatePaymentLink(customAmount, currency, description)      // negotiated one-shot (Stripe Payment Link / inline price_data)
  CreateQuote(lineItems, terms)                               // Stripe Quote → accept → sub/schedule or invoice
  CreateInvoice(customAmount, currency, netTermsDays)         // Stripe Invoicing (card/ACH/wire, auto-reconcile)
  RecordManualProvision(reason)                               // offline wire/PO: mark paid, provision, no gateway charge
  // provider webhooks normalized → internal domain events (subscription.activated, invoice.paid, quote.accepted)
```
- **v1 default:** Manual/Invoice provisioning (admin sets custom price, `SkipPayment` for manual; Stripe Invoicing for net-terms). 
- **"Generate payment link / quote from manage-subscription":** the Quote/PaymentLink ops give sales a real, you-asked-for-it button — sales builds a custom-amount Quote or Payment Link and the client pays online by card/ACH. Stripe primitives: Quotes, inline `price_data`, Payment Links, Invoicing, Subscription Schedules (research §B.2).
- Everything routes through `IBillingProvider` so Stripe can later be swapped without touching business logic.

### 6.4 Self-service safety (verified in audit)
Contact-sales editions are **visible** in the picker (`checkoutMode:"contact-sales"`, `priceDisplay:"custom"`) but **never purchasable** via self-service — `AssignEditionSelfServiceCommandHandler` rejects them twice. Keep that gate.

---

## 7. Lead CRM + convert-to-tenant (correct saga — fixes audit P0-1, P0-5, P1-6)

### 7.1 Backend
- **Fix `TenantProvisioner`** to run the full saga: `CreateTenantCommand` → **then `AssignEditionCommand` (with custom price + `SkipPayment`)** → surface `SubscriptionId`/`EditionAssignmentError`. Without this the converted tenant has no permissions.
- **Compensation:** if the Entitlements lead-update/save fails after tenant creation, soft-delete/deactivate the tenant (or queue a reconciliation alert). Fix the hardcoded `FromStatus=Qualified`.
- **Permissions:** require `tenants.create` AND `leads.convert` on the convert endpoint (close the privilege-escalation gap).
- **Real soft-delete** for `DELETE /leads/{id}` (replace the fake "Closed" TODO).
- **Sanitize emails** (`HtmlEncode` + length caps) — fixes the XSS (audit P0-2). Wire `ForRole(Sales)`.
- Validate `AssignedToAdminId` is a real platform admin.

### 7.2 Frontend (currently missing — audit P0-5)
Build the **Convert-to-Tenant dialog** (pre-filled, edition + custom price + currency + entitlements + payment rail), the **Assign** dropdown, and the **Activity timeline** — wired view→VM→repo→service→endpoint to the existing backend routes. Wire the create-dialog edition list (`availableEditions` is currently `[]`).

---

## 8. Security model (consolidated)
- **signupRef** DB-backed, single-use (atomic), never sent to gateway; webhook = sole activation truth (unchanged from redesign R9/G16).
- **Currency** bound to billing country (VAT/fraud); IP geo is a hint only (research §A.4).
- **Custom prices never public** (inline `price_data`); creation behind sales/finance approval; convert endpoint dual-gated.
- **Lead inputs sanitized** before any HTML email; length-capped; fire-and-forget emails keep the request safe but should move to **outbox** for delivery guarantees.
- **Disposable-email block** on contact-sales (carry-over from earlier; still wanted).
- **Secrets** (`SignupSecurity:HmacKey` ≥32B, Stripe keys, `Leads:SalesNotificationEmail`) from environment/secret store; the committed appsettings credentials (G6) must be rotated before go-live.

## 9. i18n / RTL
- Fix the **`{x}` → `{{x}}`** interpolation bug in all new locale strings (audit P1-4); add a `validate-locales` gate.
- All new copy in **both** `en` + `ar`. Currency via `Intl.NumberFormat`. Arrows/`mailto`/checkmarks RTL-aware. Stripe checkout is English-only → show the Arabic "you'll be redirected to an English payment page" note at Review.

## 10. Data-model changes (summary)
- `EditionPrice`: add **EGP** (and verify SAR) hand-set rows for Pro/Ultra × 3 verticals.
- `TenantSubscription`: add `IsCustomPrice (bool)`, `PublicEditionPriceRef (Guid?)`.
- `EditionSeeder`: rename tier-2 → **"Ultra"** (the agent shipped "Business"); fix stale comments/log.
- `Edition`/repo/CRUD: exclude `IsContactSalesOnly` from the free/paid predicates (audit P1-2).
- New: `IBillingProvider` port + `StripeBillingProvider` adapter (wrap existing Stripe calls).
- Keep: `LeadActivity` (good), `ITenantProvisioner` (good, but fix the saga).

## 11. Non-functional requirements
- **Performance:** recommendation endpoint < 200ms (reads cached catalog); pricing-context cached 24h; catalog cached per `{vertical|all}:{currency}:{lang}`.
- **Scale:** monolith v1 (G15 startup guard) — `SubscriptionChangedEvent` in-process; replaceable by outbox+bus for microservices later.
- **Reliability:** emails via outbox (at-least-once); convert saga has compensation; webhook reconciliation sweep (existing).
- **Maintainability:** recommendation + pricing logic backend-side; views never import data layer; gateway behind a port.
- **Conversion (research §C.5):** ≤3 core account fields; ≤3 personalization questions on separate steps; progress bar; honest recommended badge.

## 12. Decision Log (sign-off)
| Decision | Choice | Rationale / source |
|---|---|---|
| Verticals | Keep 3, pick once | Multi-product SaaS (HubSpot hubs, Zoho) ask once; kills double-ask |
| Tiers | Free/Pro/**Ultra**/Enterprise | Your call; corrects shipped "Business" |
| Currency | Auto + country-locked; hand-set USD/EUR/SAR/EGP; FX rest | Apple/Netflix/Google + VAT/fraud (research §A) |
| Override | "Change country" not currency dropdown | Serious billing platforms (research §A.3) |
| Recommendation | Backend weighted scorer, data-driven | Multiple competing factors ⇒ scoring (research §C.3) |
| Q3 | Multi-select max 3 + top-1 flag | Unbounded multi-select = noise (research §C.2) |
| Enterprise pricing | Custom snapshot + entitlements; link/quote/invoice/manual | Salesforce/HubSpot/Snowflake + Stripe primitives (research §B) |
| Billing arch | `IBillingProvider` port + Stripe adapter | Ports & adapters; future gateway swap (research §B.5) |
| Stepper | Progress bar (already built) | Modern SaaS killed numbered steppers |

**Open items for you:** none blocking — D1-D6 are confirmed. The only thing I'd still like to confirm at build time is the exact **EGP/SAR price points** (hand-set numbers) for Pro and Ultra per vertical — those are a business/pricing call, not an engineering one.
