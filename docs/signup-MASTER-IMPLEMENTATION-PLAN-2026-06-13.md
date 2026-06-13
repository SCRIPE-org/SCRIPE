# 🚀 SCRIPE Signup Rework — MASTER IMPLEMENTATION PLAN

> **Date:** 2026-06-13. **Status:** Plan ready; **no code to be written until you green-light.**
> **Supersedes** the previous agent's `implementation_plan.md` (which is partly built + partly wrong — see `signup-rework-AUDIT-2026-06-13.md`).
> **Reads with:** `signup-FINAL-DESIGN-2026-06-13.md` (the what/why) + `signup-RESEARCH-APPENDIX-2026-06-13.md` (evidence).
> **Legend:** 🔧 = fix existing (agent's work), ✨ = new. Severity from the audit: P0 blocker · P1 high · P2 polish.

---

## Guiding rules
- **Don't re-do what's already correct.** The audit confirmed these are GOOD and should be kept: `PublicEditionProvider` filter, `ITenantProvisioner` boundary, `LeadActivity` entity+migrations+DI, permissions seeds, `MockCategoryEditionSeeder` deletion, `recommendationEngine` wiring pattern (logic to be replaced by backend), `SignupProgressBar`, ContactSales dedup+phone, lead create/status paths.
- **Build → verify each phase** before the next: `scripe build backend`, `scripe build frontend`, `scripe validate-locales`, `scripe test backend`.
- **No source-credential changes** without approval; rotate committed secrets (G6) before go-live.

---

## PHASE 0 — Stop-the-bleeding fixes (the 2 security/correctness blockers + 3 unfixed complaints)
*Goal: nothing ships with these. ~1 day.*

### 0.1 🔧 P0 — Fix Lead→Tenant conversion (broken: no edition assigned)
- `Identity.Infrastructure/Services/TenantProvisioner.cs`: after `CreateTenantCommand` succeeds, dispatch `AssignEditionCommand` (with `SkipPayment:true`, custom price params), then populate `SubscriptionId`/`EditionAssignmentError` from its result.
- `ConvertLeadToTenantCommandHandler.cs`: wrap lead-update + save so a post-provision failure triggers **compensation** (deactivate/soft-delete tenant or queue reconciliation alert); fix hardcoded `FromStatus = Qualified` → actual prior status.
- **Accept:** converting a lead creates a tenant whose admin has permissions (edition assigned → `SubscriptionChangedEvent` fired); `ConvertedToTenantId` set; `SubscriptionId` non-null.

### 0.2 🔧 P0 — Sanitize lead emails (stored XSS)
- `SubmitContactSalesLeadCommandHandler.cs` (+ `CreateLead` path): `WebUtility.HtmlEncode` every interpolated user value in both email builders; enforce max lengths on `Message`/free-text.
- **Accept:** submitting `Message="<img src=x onerror=alert(1)>"` renders as inert text in the sales-alert email.

### 0.3 🔧 P0 — Render the feature comparison table (your original complaint)
- `PlanPickerStep.tsx`: render the matrix body from `vm.comparisonCategories` (columns Free/Pro/Ultra/Enterprise; grouped rows; Q3-priority highlight; prices via `Intl.NumberFormat`; Enterprise="Custom"+Contact Sales).
- **Accept:** expanding "Compare all features" shows a populated matrix, not an empty panel.

### 0.4 🔧 P0 — Fix the i18n single-brace bug
- Replace `{x}` → `{{x}}` in all new `leads.*`/`signup.*` strings (count, pagination, "{edition} Edition", etc.). Add `scripe validate-locales` to CI gate.
- **Accept:** no literal `{placeholder}` renders anywhere; en/ar parity passes.

### 0.5 🔧 P1 — Tier rename Business → **Ultra**
- `EditionSeeder.cs` tier-2 `DisplayNameEn/Ar` → "Ultra"/"ألترا" (×3 verticals); fix stale header comment + completion log; update frontend `recommendationEngine` tier keys + any `"business"` references.
- Migration if display names are persisted; reseed.
- **Accept:** picker shows Free / Pro / Ultra / Enterprise.

---

## PHASE 1 — Currency: auto-detect + country-locked (your explicit ask) ✨🔧
*Goal: Egypt → EGP automatically; kill manual pills + `$`. ~1.5 days.*

### 1.1 🔧 Backend seeder — strategic currency prices
- `EditionSeeder.cs`: add hand-set **EGP** (verify **SAR**) `EditionPrice` rows for Pro + Ultra × {General, ERP, Healthcare}, monthly + yearly. (Free/Enterprise: none.)
- Confirm `PublicEditionProvider` price resolution returns the hand-set currency row, else FX from USD.

### 1.2 ✨ Frontend — `BillingCountrySelector` (replaces currency pills)
- New `components/BillingCountrySelector.tsx`: "Billing country: 🇪🇬 Egypt (EGP) · [Change]" → searchable country picker; selecting a country sets currency in the wizard VM and refetches prices.
- Remove `SUPPORTED_CURRENCIES` pill block from `PlanPickerStep.tsx`.
- Default from `pricingContext.detectedCountry`/`recommendedCurrency`.

### 1.3 🔧 Frontend — currency formatting everywhere
- Thread `{ currency, locale }` into `PlanCard`, comparison table, Review. Replace hardcoded `$` with `Intl.NumberFormat(locale,{style:'currency',currency})`.
- Non-strategic currency → `≈ {amount}` + "approx, billed in USD" tooltip.
- **Accept:** Egyptian visitor sees EGP prices, correctly formatted (incl. `ar-EG` RTL/Arabic-Indic), no `$`, no manual pill; can switch country to USD.

### 1.4 🔧 Stripe currency_options (checkout binding)
- When syncing prices to Stripe, populate `currency_options` for the strategic set so checkout presents the bound currency (Adaptive Pricing auto-fills the long tail).
- **Accept:** checkout currency = the chosen country's currency.

---

## PHASE 2 — Discovery dedup + dynamic recommendation engine ✨🔧
*Goal: ask org once; recommendation actually data-driven. ~2 days.*

### 2.1 🔧 Remove the CategoryStep double-ask
- `useSignupWizardState.ts`: Discovery Q1 is the sole vertical pick; never route to a standalone `category` step. Delete/retire `CategoryStep.tsx` (and orphaned `SignupStepper.tsx`).
- **Accept:** business type asked exactly once even with ≥2 verticals.

### 2.2 ✨ Backend recommendation endpoint
- `GET /signup/recommendation?vertical&teamSize&priorities&topPriority` → `{ recommendedEditionId, tierKey, reasons[] }`.
- Implement the weighted scorer (`w1·teamSizeFit + w2·priorityCoverage`) reading seeded `Identity.Users/Admins.MaxPerTenant` + `EditionFeature` coverage (design §4.2). Cache catalog.
- **Accept:** solo+no signals → Free/Pro; 200+ + compliance/SSO → Ultra/Enterprise, each with human-readable reasons.

### 2.3 🔧 Frontend — consume backend recommendation
- Replace client `recommendationEngine.ts` logic with a repo call to the endpoint; store `{recommendedEditionId, reasons}`. Badge by **editionId** (kill substring match). Render reasons.
- Q3: keep multi-select **max 3**, add **"which matters most?"** top-1 flag; pass `topPriority`.
- **Accept:** correct card badged by id + reasons; no fragile name matching.

---

## PHASE 3 — Enterprise: full negotiated-pricing + gateway-agnostic billing ✨🔧
*Goal: the no-half-measures Enterprise solution. ~3-4 days.*

### 3.1 ✨ Data model
- `TenantSubscription`: add `IsCustomPrice (bool)`, `PublicEditionPriceRef (Guid?)`; migrations ×3 providers.
- Confirm `TenantFeatureOverride` covers negotiated entitlements (seats/SSO/SLA/support).

### 3.2 ✨ `IBillingProvider` port + `StripeBillingProvider` adapter
- Port (Core.Application.Abstractions): `StartSelfServiceCheckout`, `CreatePaymentLink(customAmount,…)`, `CreateQuote(lineItems,terms)`, `CreateInvoice(amount,netTermsDays)`, `RecordManualProvision(reason)`.
- Adapter wraps existing Stripe checkout + new Quotes / inline `price_data` / Payment Links / Invoicing / Subscription Schedules (research §B.2). Normalize webhooks → internal events.
- **Accept:** existing self-service checkout still works through the port; a custom amount can be charged via generated Payment Link/Quote/Invoice or recorded as manual.

### 3.3 🔧 Convert-to-Tenant: custom price + entitlements + rail
- Extend `ConvertLeadToTenant` (and admin assign flow) with `customAmount`, `currency`, `cycle|manual`, `entitlements[]`, `paymentRail ∈ {link,quote,invoice,manual}`. Write `IsCustomPrice` snapshot; create `TenantFeatureOverride`s; invoke `IBillingProvider` per rail.
- Dual-gate endpoint with `tenants.create` + `leads.convert`.
- **Accept:** sales closes an Enterprise deal end-to-end: custom price, custom limits, client pays by link/invoice (or manual), tenant provisioned + functional.

### 3.4 🔧 Edition CRUD free/paid predicate fix
- Exclude `IsContactSalesOnly` from free-detection in `CreateEdition`/`UpdateEdition` handlers + `EditionRepository` queries (audit P1-2).
- **Accept:** creating an Enterprise edition via admin API keeps it at the top tier, doesn't trip the one-free-per-category rule.

---

## PHASE 4 — Lead CRM frontend (convert/assign/timeline) ✨🔧
*Goal: finish the admin CRM the backend already supports. ~2 days.*

### 4.1 ✨ Convert-to-Tenant dialog
- Pre-filled (company→tenant name, lead email→admin); edition (default Enterprise) + custom price + currency + cycle + entitlements + payment rail; calls `POST /leads/{id}/convert-to-tenant`.
### 4.2 ✨ Assign + Activity timeline
- Assign dropdown (`PUT /leads/{id}/assign`, validate admin); render `assignedToAdminId`; Activity timeline from `GET /leads/{id}/activity`.
### 4.3 🔧 Create-lead dialog
- Wire `availableEditions` (fetch real editions; currently `[]`); collect businessType/teamSize/priority.
### 4.4 🔧 Real soft-delete
- Replace fake `DELETE→Closed` TODO with a `SoftDeleteLeadCommand`.
- **Accept:** admin converts/assigns/creates/deletes leads from the UI; timeline shows history; backend endpoints no longer dead.

---

## PHASE 5 — Stepper→progress, polish, RTL, emails ✨🔧
*Goal: the "greatest ever" finish. ~2 days.*
- 🔧 Confirm `SignupProgressBar` everywhere; delete dead `SignupStepper.tsx`; hardcoded "Step N"/aria strings localized.
- ✨ Per-card checkout-mode CTAs + sub-labels (free/trial/checkout/contact-sales).
- ✨ Micro-interactions: plan "lock-in" animation, progress shimmer, currency "Prices in EGP 🇪🇬" reveal, subdomain live preview, provisioning progressive messages, complete-step confetti.
- 🔧 RTL pass (arrows, `mailto`, checkmarks, strength meter `dir`), Arabic Stripe-English notice at Review.
- 🔧 Move lead emails to **outbox** (delivery guarantee); wire `ForRole(Sales)`.
- 🔧 Disposable-email block on contact-sales.

---

## PHASE 6 — Verification & acceptance
```
scripe build backend     # 0 errors (Phase 0,1,2,3 backend)
scripe build frontend    # 0 errors (all FE phases)
scripe validate-locales  # en/ar parity + {{ }} braces
scripe test backend      # convert saga, scorer, custom-price snapshot, atomic ref
```
**Manual E2E checklist:**
- [ ] Org asked once; no CategoryStep.
- [ ] Egypt → EGP auto, formatted, no `$`, no pills; switch country → USD.
- [ ] Compare-all shows a real matrix; Q3 rows highlighted.
- [ ] Recommendation badges the right card by id with reasons; not preselected at checkout.
- [ ] Free → no card → Complete; Pro → trial card; Ultra → immediate charge; Enterprise → "Contact Sales" → lead.
- [ ] XSS payload inert in sales email; emails delivered via outbox.
- [ ] Convert lead → Enterprise tenant with custom price + custom entitlements; tenant admin has permissions; paid via link/invoice/manual.
- [ ] Convert/assign/timeline/create/delete all work in admin UI.
- [ ] RTL Arabic renders correctly incl. currency + Stripe-English notice.

---

## Sequencing rationale
P0 first (security + your 3 unfixed complaints) → P1 currency (your loudest ask) → P2 dedup+recommender (the "smart" core) → P3 Enterprise (the big no-half-measures build) → P4 CRM UI (finish the half-built admin side) → P5 polish. Each phase is independently shippable and verifiable.

## Effort estimate
≈ **11-13 focused days** (P0 ~1, P1 ~1.5, P2 ~2, P3 ~3.5, P4 ~2, P5 ~2, P6 ~1) — vs the agent's "8-10" which omitted the security fixes, the real comparison table, currency, and the gateway abstraction.

> **Nothing here is built yet in this session.** This is the plan. On your go-ahead I'll execute phase-by-phase, building + verifying each before moving on.
