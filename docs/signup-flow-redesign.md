# Self-Service Signup Flow Redesign

**Status:** v1.4 — APPROVED by multi-agent review arbitration (Skeptic → Constraint Guardian → User Advocate → Arbiter). Amendments in §5 override conflicting text in §2–§4.
**Date:** 2026-06-12
**Scope:** SCRIPE-Backend (Identity, Entitlements, Host), SCRIPE-Frontend (auth/signup module, core tokens), Seeders

---

## 1. Understanding Summary

- **What:** Full rework of SCRIPE's self-service signup — new wizard UX (category → plans → compare → account → verify → workspace → review → Stripe), real Stripe-backed payment/trial flow, Stripe-native promo codes, a reseeded 12-edition catalog with Arabic names, and a lean platform lead pipeline for contact-sales.
- **Why:** The current flow fakes payment (paid plans provision without paying), shows "no card required" trials (target: card-required trials like top platforms), has a dead promo input (`TODO` in PaymentStep), never surfaces Arabic edition names despite full bilingual DB columns, and has no contact-sales path.
- **Who:** Prospective tenants (en + ar, RTL-aware) signing up self-service; the platform sales team consuming leads; platform admins managing promotions.
- **Key constraints:** Clean Architecture boundaries (Identity ↔ Entitlements bridged at Host; views never touch data layer), Result pattern, all business logic backend-side with frontend as thin presentation, SCRIPE dark-purple branding, DB already dropped so seeders are free to change.
- **Non-goals:** Full CRM module (future — the lead pipeline is designed to be superseded by it), PayPal/Paymob activation (config seam only), pricing-page marketing site changes outside the wizard.

## 2. Assumptions (confirmed; items 2 and 4 later amended — see §5 intro)

1. **Abandoned checkouts:** tenants stuck in `PendingPayment` are cleaned up by a background job after 24h (subdomain released).
2. **Trial auto-converts:** card charged automatically at trial end; cancel anytime via Stripe Billing Portal. *(Amended by R18/U3: we send our own trial reminder 3 days before charge, with price, date, and portal link.)*
3. **Webhook is the source of truth** for activation — the success-URL page polls backend status; the redirect alone never activates anything.
4. **Currencies:** USD/EUR/SAR seeded prices kept. *(Amended by U1: currency is user-picked on Step 2, defaulted by locale — ar → SAR, else USD — and binding through checkout.)*
5. **Feature display:** top 5-7 highlights per card via `EditionFeature.DisplayLabelEn/Ar`, "Everything in X, plus…" inheritance, full comparison table grouped by feature category (quotas as numbers, booleans as ✓/—, Ultimate column = "Custom"). This matches Stripe/Notion/Linear pricing-page patterns.
6. **Branding:** keep dark-purple/violet gradient identity; extract hardcoded inline colors into a design-token file.
7. **Scale/perf:** B2B tenant-signup volume is modest; existing rate limits stay (OTP 3/15min, register 5/min/IP); no new perf engineering.
8. **Stripe catalog:** editions auto-sync to Stripe Products/Prices, so Checkout uses real Stripe price IDs. *(Reframed by R11: this is greenfield code, not reuse of an existing sync pattern.)*

## 3. Decision Log (original — decisions 9-32 added during review, §5.6)

| # | Decision | Alternatives considered | Why chosen |
|---|----------|------------------------|------------|
| 1 | **Pending tenant → Stripe Hosted Checkout → webhook activation** | Embedded Payment Element in wizard; pay-first-then-create-tenant | Industry standard (Slack/Vercel/Linear); reuses existing `PendingPayment` status + webhook handlers; Hosted Checkout gives native promo-code field, trial messaging, SCA compliance, PCI SAQ-A |
| 2 | **SCRIPE is promo source of truth, auto-synced to Stripe Coupons/Promotion Codes** | Stripe-Dashboard-only promos; dual entry (our form + Stripe) | Admin panel keeps full visibility; one place to enter a code (Stripe's page); our promo input deleted; future gateways reuse `EditionPromotion` via adapters |
| 3 | **4 tiers × 3 categories = 12 editions** (Free / Standard / Enterprise / Ultimate in General, ERP, Healthcare) | Free only in General; 3 tiers + one global contact-sales edition | Consistent naming as requested; any org type can start free; per-category contact-sales card renders cleanly in the pricing grid |
| 4 | **Lean `PlatformLead` pipeline now; full CRM module dogfoods it later** | Build dual-scope CRM module now; notify-only email | What Stripe/Datadog product-side actually does (thin capture + convert action, heavy CRM elsewhere); doesn't gate the redesign; entity designed for later CRM import (tenant-zero pattern: platform leads → tenant admins, tenant leads → end users) |
| 5 | **Approach A: deferred-activation saga, Stripe-first** | Full gateway-abstraction layer first; minimal bolt-on with return-URL activation | Reuses `CreateCheckoutSessionCommand`, `ProcessStripeWebhookCommandHandler`, `SubscriptionChangedEvent` saga; gateway-agnostic only at the config seam (YAGNI); return-URL activation rejected as a security hole |
| 6 | **Server-side locale resolution for public DTOs** (`Accept-Language` → single `displayName` on the wire) | Ship both `nameEn`/`nameAr` and pick in frontend | Backend owns business/presentation logic per project principle; frontend stays dumb; refetch-on-language-switch is cheap (TanStack Query keyed by locale) |
| 7 | **`checkoutMode` drives all frontend branching** (`free \| trial \| checkout \| contact-sales`) | Frontend inferring free/trial from price/trialDays | Removes "is this free" logic from the client entirely; backend is the single gatekeeper |
| 8 | **Single-use HMAC-signed `signupRef` exchanged for JWTs after activation** | Trust success redirect; long-lived magic link | Redirect can be spoofed; ref is bound to tenant+email, invalidated on use. *(TTL amended 30min → 24h by R10/decision 11.)* |

## 4. Final Design

### 4.1 Wizard UX (frontend)

```
1. Organization type → 2. Plan → 3. Account → 4. Verify → 5. Workspace → 6. Review → [Stripe] → Provisioning → Done
                                └─ Ultimate → Contact-Sales lead form → confirmation (wizard ends)
```

- **Step 1 — Organization type:** three category cards from new `GET /api/v1.0/auth/signup/categories` (localized `displayName` + description + "from {price}/mo" starting price per U15). "Not sure?" link defaults to General. Back-navigation from Step 2 preserves selections.
- **Step 2 — Plan:** four cards for the chosen category. Monthly/annual toggle (hidden for Free/Ultimate; lifetime is sales-assisted only per U6). Currency picker (USD/EUR/SAR, locale-defaulted, per U1). Standard shows "Most Popular" + "14-day free trial"; Enterprise "Best Value", no trial; Ultimate shows price **"Custom"** with CTA "Contact Sales". Top 5-7 highlight features per card, "Everything in X, plus…", and a "Compare all plans" expander with the full grouped comparison table.
- **Steps 3-5:** Account (password ≥12 + strength meter; duplicate-pending-signup check per U4), OTP verify, workspace/subdomain — structurally unchanged, restyled with tokens.
- **Step 6 — Review** (replaces PaymentStep; **promo input deleted**; "edit plan" link back to Step 2 per U5):
  - **Free:** plan summary + CTA **"Create your workspace"** (localized: «أنشئ مساحة عملك») → provisions immediately. No payment language whatsoever.
  - **Trial:** summary + schedule block: "14-day free trial — starts when you complete checkout → then {price}/mo · Cancel anytime · We'll remind you 3 days before" + promo hint ("Have a promo code? Apply it on the secure checkout page") + CTA **"Start free trial — continue to secure checkout"**.
  - **Paid:** summary + total + promo hint + CTA **"Continue to secure checkout"**.
  - Arabic locale adds expectation-setting copy that the secure payment page is in English (U2).
- **Finalize route** `/signup/finalize`: polls status (ref from `sessionStorage`), then auto-login → existing Provisioning/Complete screens.
- Wizard state in `sessionStorage` (never the password) so the Stripe round-trip and refreshes survive.

### 4.2 Backend orchestration *(transactional claims amended by R1-R3 — see §5.1)*

**Register split by `checkoutMode` (server-decided from the edition):**

- **Free:** current path — tenant + admin + active subscription + JWT in one flow. Response `{ mode: "active", accessToken, … }`.
- **Trial/Paid:** Host-orchestrated saga (per R2): Phase 1 (Identity tx) tenant + admin; Phase 2 (Entitlements tx) **`PendingPayment`** subscription + `CreateCheckoutSessionCommand`:
  - `mode: subscription`, Stripe `price` ID from synced `EditionPrice`
  - `subscription_data.trial_period_days` from edition (Standard only)
  - `allow_promotion_codes: true`
  - metadata: `tenantId`, `subscriptionId` (never `signupRef`, per R9)
  - Response `{ mode: "checkout", checkoutUrl, signupRef }`. **No tokens issued.**

**Activation (webhook-driven, hardened per R1/R3/R4):** `checkout.session.completed` → status `Trialing`/`Active`, store `GatewayCustomerId`/`GatewaySubscriptionId`, record Stripe-applied discount, fire `SubscriptionChangedEvent` (permission-sync saga), queue welcome email via outbox.

**Return & auto-login:**
- `GET /signup/status?ref=` — anonymous, 60/min/IP, returns only `pending | active | failed`.
- `POST /signup/complete-session` — exchanges the DB-backed, single-use, 24h `signupRef` for JWTs (rate-limited 5/min/IP, constant-time compare).

**Failure paths:** cancel-URL returns to Review with "checkout canceled" + edit-plan path (U5). Reaper expires `PendingPayment` tenants >24h after consulting Stripe (R8). Webhook outage: 15-min reconciliation sweep (R1); finalize page degrades after 2 min to "usually completes within 15 minutes — we'll email your access link" (U13).

**Trial lifecycle:** Stripe owns billing. `customer.subscription.updated` (`trialing → active`) confirms conversion; `invoice.payment_failed` → `PastDue` + grace; `customer.subscription.trial_will_end` triggers **our** localized reminder email (price + charge date + portal link); cancellation via Stripe Billing Portal, linked from the workspace billing page (U3).

### 4.3 Catalog, seeders, localization

**`EditionSeeder` rework — 12 editions:**

| Tier | Trial | Billing | Self-service | Notes |
|------|-------|---------|--------------|-------|
| Free | — | none (IsFree) | yes | exists in every category |
| Standard | 14d, card-required | monthly/yearly | yes | "Most Popular" |
| Enterprise | **none** (`AllowTrial=false`) | monthly/yearly (+lifetime, sales-assisted only) | yes | "Best Value", highest paid |
| Ultimate | none | none — no `EditionPrice` rows | **no** (`IsContactSalesOnly=true`, `IsSelfServiceEnabled=false`) | price renders "Custom" |

- Same display names across categories (`DisplayNameEn/Ar`, e.g. Ultimate = «الأقصى»); unique `Name` keys per category (`erp-standard`, `healthcare-ultimate`, …).
- Category-scoped features/prices: verticals priced above General; ERP/Healthcare editions enable their module features.
- Fallback chains stay `→ Free` within each category.
- Seeder **upserts by stable `Name` key** (R15) — existing environments upgrade without a drop.

**Localized public DTOs:** providers resolve `Accept-Language` server-side and return a single `displayName`, `tagline`, feature labels, and category name. Fields: `checkoutMode`, `priceDisplay: "custom"` for Ultimate, `trialDays`, per-cycle prices. Cache keys carry a locale dimension; invalidation enumerates both locales (R20/G13). Frontend renders only what it receives.

### 4.4 Stripe sync (`Entitlements.Infrastructure`) *(amended by R11-R13)*

`IStripeCatalogSyncService` (greenfield):

- **Editions → Products/Prices:** idempotent reconcile keyed on **`metadata.scripe_edition_key` = seeded `Name`** (survives reseeds); creates Stripe Products and monthly/yearly Prices per currency; stores `StripeProductId`/`StripePriceId`. Prices are immutable: changes are **archive-and-create**; existing subscriptions stay pinned (admin confirmation dialog states this, U18). Free and Ultimate never sync. Lifetime never syncs (U6).
- **Promotions → Coupons + Promotion Codes:** validated at creation to the Stripe-representable subset (R12): `DurationType` (Once/Forever/Months); fixed-amount via coupon `currency_options`; cycle-restricted promos rejected with explanation; `FirstTimeOnly` enforced locally at webhook time via `PromotionRedemption` (hashed emails). Sync-status badge in the promo form (U16). Nightly reconcile reads back `times_redeemed` and re-asserts active state (R13).

### 4.5 Leads pipeline (platform scope, Entitlements module)

- **`PlatformLead` entity:** contact fields (name, work email, company, company size, message), `InterestedEditionId`/`InterestedCategoryId`, `Source` (`signup-wizard`), `Status` (New→Contacted→Qualified→Converted→Lost), `ConvertedTenantId`. Auditable, soft-delete. Registered with Compliance/DSR; `Lost` anonymized at 24 months (G5).
- **Public endpoint:** `POST /api/v1.0/auth/signup/contact-sales` — anonymous, 3/h/IP + 100/day global, disposable-email block applies; 24h dedupe **appends** to the existing lead (U8); cap/block errors surface a direct sales email fallback.
- **Lead experience:** on-screen "We'll reply within 1 business day" + localized acknowledgment email via outbox (U9).
- **Admin:** list/detail/status screens behind `entitlements.leads.*`; sales notification email (outboxed); **Convert-to-Tenant** deep-link prefills the existing provisioning flow, links back via `ConvertedTenantId`. v1 ships no notes timeline or analytics (R19, Arbiter-confirmed).
- **Future:** the CRM module imports/supersedes this table (tenant-zero pattern — platform leads → tenant admins; tenant leads → end users).

### 4.6 Frontend architecture changes

- Same `auth/signup` module, MVVM intact. New: `CategoryStep`, `ContactSalesStep`, `ReviewStep` (replaces `PaymentStep`; branches purely on `checkoutMode`), finalize route + polling viewmodel. Promo input deleted.
- **Design tokens:** all inline hex colors extracted to `src/core/ui/tokens/brand.ts` (violet gradient, surfaces, text tiers, accent cyan, success/danger); signup consumes tokens only.
- New locale keys (category/review/contact-sales/finalize/currency/resume) in `signup.en.ts` / `signup.ar.ts`; every step RTL-verified.
- Editions/categories queries keyed by locale (refetch on language switch).

### 4.7 Edge cases *(hardened by §5; key user-facing copy contracts in §5.5)*

- Webhook beats the user's return → status already `active`, instant login.
- Tab closed during checkout → pending tenant reaped at 24h (after Stripe consultation); resume offered at Account step for sessions <20h.
- Webhook outage → 15-min sweep reconciles; finalize page degrades at 2 min; emailed finalize link carries a freshly minted ref.
- Duplicate webhook delivery → event-ID idempotency; invoices only ever from `invoice.paid` (R6/R7).
- Checkout canceled → back to Review with edit-plan path; previous Stripe session expired before a new one is created (R3).
- `failed` state always states "Your card was not charged" (U10); expired/unknown finalize links offer login + start-again (U11).
- Subdomain-taken copy notes the 24h hold (U14).
- OTP/subdomain edge handling unchanged from current implementation.

### 4.8 Testing strategy

- **Backend unit:** register branching per `checkoutMode`; signupRef atomic single-use (all three DB providers, G16); promo→Stripe mapping incl. validation rejections; seeder invariants (12 editions, flags per tier, no prices on Ultimate, upsert-by-key).
- **Backend integration:** webhook handler with Stripe fixture payloads (`checkout.session.completed`, `customer.subscription.updated` incl. `trialing→active`, `invoice.paid`, `invoice.payment_failed`, `checkout.session.expired`), idempotency replay, stale-session rejection.
- **Frontend:** viewmodel tests for step branching, finalize polling states (incl. 2-min degrade), resume prompt, contact-sales submission incl. error fallbacks; RTL/ar visual pass on all steps.
- **Manual E2E:** Stripe test mode + test clocks for trial→paid conversion; promo redemption on the Stripe page; abandoned-checkout reaper; reconciliation sweep with webhook endpoint disabled.

## 5. Design Revisions (multi-agent review)

Sequential adversarial review: Skeptic (20 objections: 4 BLOCKER, 12 MAJOR, 4 MINOR) → Constraint Guardian (2 REJECT, 9 CLARIFY, 5 PASS) → User Advocate (8 MAJOR, 10 MINOR) → Arbiter (REVISE → APPROVED). **These amendments are authoritative** where they conflict with §2–§4.

### 5.1 Skeptic blockers — all accepted

**R1 — Webhook failure handling (was: always-200).** The existing `ProcessStripeWebhookCommandHandler` swallows all exceptions and returns 200, so Stripe never retries. Amendment: signup-activation events return **non-2xx on transient failure** (Stripe retries up to ~3 days); only permanently-unprocessable events return 200 with a dead-letter entry. Classification is specified **per event type**; non-signup billing events keep today's behavior (G10). Backstop: a **15-min reconciliation sweep** queries Stripe for sessions tied to `PendingPayment` subscriptions older than 10 min and applies completed sessions locally. The nightly `entitlements-subscription-reconciliation` job is the named backstop for non-activation events; Stripe endpoint auto-disable is the documented failure mode this pair covers.

**R2 — Cross-module transaction reality.** "Same transaction" was impossible: Tenant/Admin live in Identity, `TenantSubscription` in Entitlements. Amendment: Host-orchestrated saga with **compensation** — Phase 2 failure is **fatal** for trial/paid: compensating soft-delete of the Phase-1 tenant, clean error to user. Orphan backstop: reaper also sweeps tenants **with no subscription** older than 1h.

**R3 — One live Checkout Session per signup.** `SignupSession.ActiveCheckoutSessionId` tracks the current session. Retry/edit-plan flows **expire the previous Stripe session first**. The webhook ignores completions for non-current session IDs; a stale completion is cancelled + refunded with an alert, never overwrites `GatewaySubscriptionId`.

**R4 — Trial state machine is new code, not reuse.** Explicit spec: `checkout.session.completed` → `Trialing` (when trialing) else `Active`; `customer.subscription.updated` gains `trialing` handling and the `trialing→active` conversion; `invoice.payment_failed` → `PastDue`; `checkout.session.expired` → signup `failed`.

### 5.2 Skeptic majors — all accepted

**R5 — Legacy promo path deleted.** `PromoCode` removed from the register API contract and `AssignEditionSelfServiceCommand`; `TotalAmount` discount-baking removed for self-service; gateway sets `allow_promotion_codes: true`. One discount system.

**R6 + R7 — Invoices from Stripe truth, single creation path.** Local invoices created **only from `invoice.paid`** (stable invoice IDs = natural idempotency), with Stripe-actual amounts. `checkout.session.completed` only activates. Trial start = $0 invoice (no phantom revenue). `TotalAmount`/`TotalAmountUsd` reconciled from Stripe-actual.

**R8 — Reaper hardened.** Order: (1) re-check local status; (2) **consult Stripe — completed session or live subscription → never destroy**, hand to the sweep; (3) expire the Stripe session, confirm; (4) soft-delete Identity then Entitlements, idempotently, re-checking status between steps (CAS per G9).

**R9 — `signupRef` is DB-backed and never leaves our system.** New `SignupSession` table (Identity): `Ref` (random 256-bit, HMAC-signed), `TenantId`, `Email`, `Status` (pending/active/failed/consumed), `ActiveCheckoutSessionId`, `DefaultLocale`, `UsedAt`, `ExpiresAt`. Single-use via **atomic DB update** (survives cache fallback/multi-instance). Removed from Stripe metadata; success URL carries only Stripe's `session_id`; frontend keeps the ref in `sessionStorage`.

**R10 — TTL aligned with Checkout lifetime.** 24h, single-use. Fallback email carries a freshly minted ref through the same flow. Final fallback: normal login (linked from finalize error states).

**R11 — Stripe catalog sync corrected.** Greenfield (no existing sync). Reconcile keys on stable seeded `Name` (`metadata.scripe_edition_key`) — reseeds re-attach instead of duplicating. Prices archive-and-create; existing subscriptions stay pinned (no migration in v1).

**R12 — Promo semantics constrained to the representable subset.** `DurationType` (Once/Forever/Months) replaces ambiguous `DurationDays`; creation-time validation rejects the unrepresentable (cycle-restricted promos cannot sync — v1 limitation); fixed-amount via `currency_options`; `FirstTimeOnly` enforced locally at webhook time (violation alerts, no auto-cancel). *Acknowledged trade-off: enforcement weakens beyond the 12-month `PromotionRedemption` purge horizon (G4) — accepted for v1.*

**R13 — Redemption truth read back from Stripe.** Webhook records redemptions; nightly reconcile syncs `times_redeemed` and re-asserts active/inactive state. Deactivation retries with backoff; reconcile is the backstop.

**R14 — Deployment-mode constraint.** v1 **requires monolith deployment** (in-process `SubscriptionChangedEvent`). Permission-sync failure after activation → background-job retry + alert; never silently dropped. Enforced at startup (G15).

**R15 — Seeder upserts by key.** No more skip-if-any: upsert per stable `Name` on `IsSystem` editions; reseller editions untouched. Existing environments upgrade to the 12-edition catalog.

**R16 — One pending signup per email.** Checked at the Account step (U4): resume (<20h) or start-fresh (expires old session, compensates old tenant). Register-time check remains as silent backstop.

### 5.3 Skeptic minors — accepted (R19 partially rejected)

**R17 — `failed` is reachable.** `checkout.session.expired` and reaper action set `SignupSession.Status = failed`; the status endpoint reads `SignupSession` (survives tenant soft-delete) → real terminal state with "start again" UX.

**R18 — Honest trial copy.** **We** send the trial reminder from `customer.subscription.trial_will_end` (3 days; copy says 3 days). "Free until {date}" moves to finalize/welcome (computed from actual checkout completion); Review says "starts when you complete checkout". Ops checklist: Stripe Dashboard trial settings.

**R19 — Lead pipeline scope held, trimmed (Arbiter: partial rejection UPHELD).** The lean pipeline is a locked product decision (Decision 4, notify-only explicitly rejected by the user). Trimmed: no notes timeline/analytics in v1; convert-to-tenant = deep-link prefill; module placement recorded with a CRM migration note.

**R20 — Locale-aware caching and emails.** Cache keys carry locale; invalidation enumerates both locales. `DefaultLocale` captured at register lives on `SignupSession` + tenant and drives all webhook-triggered emails.

### 5.4 Constraint Guardian revisions

*(Findings G12/G13/G14 were PASS or PASS-WITH-NOTE with notes incorporated; G10 and G16 were PASS-WITH-NOTE whose notes became the amendments below.)*

**G1 — Email never part of webhook outcome (REJECT accepted).** Activation commits → 200. All signup emails queue through the existing email outbox (`core-email-processing`); SMTP failures cannot trigger Stripe retries.

**G2 — Per-provider soft-delete uniqueness (REJECT accepted).** SqlServer = filtered unique index (`WHERE IsDeleted = 0`); PostgreSql = partial unique index; **Oracle = function-based unique index (`CASE WHEN IsDeleted = 0 THEN Code END`)** — applied to `Tenant.Code`, `TenantDomain.Domain`, `Admin.Username`, `Role.Code` in all three migration sets.

**G3 — SignupSession retention.** Consumed/failed/expired rows hard-deleted after **7 days** by `identity-signup-session-cleanup` (hourly). Ephemeral auth data — soft-delete exemption documented.

**G4 — PromotionRedemption declared.** Entitlements table: `PromotionId`, **`EmailHash` (SHA-256)**, `TenantId`, `RedeemedAt`. Retention 12 months. Migration ×3 providers acknowledged.

**G5 — PlatformLead retention + DSR.** Retained until CRM migration; `Lost` anonymized at 24 months; registered with Compliance/DSR machinery.

**G6 — HMAC key management.** `SignupSecurity:HmacKey`, ≥32 bytes, from environment/secret store — never the committed file. **Team flag (outside scope): appsettings.json currently contains live committed credentials — rotate and externalize before go-live.**

**G7 — Status endpoint numbers.** 60/min/IP sliding window; client polls 3s → 10s after the first minute; stops at terminal states.

**G8 — Contact-sales caps.** 100 leads/day global on top of 3/h/IP; disposable-email block applies; notifications outboxed.

**G9 — Single-writer concurrency model.** v1 assumes **one API instance** (stated). Defense-in-depth: atomic CAS on `SignupSession.Status` + RowVersion concurrency on sweep/reaper/webhook transitions.

**G11 — Alerting substrate.** `OperationalAlert` dead-letter table (with **`RecommendedAction`** column per U17) + ops email via outbox; every R1/R3/R12/R14 alert maps to one row + one email + a runbook entry.

**G15 — Monolith constraint enforced at startup.** Fail-fast if self-service signup is enabled and `MODULE_NAME` selects a single module.

**G16 — Provider test matrix.** Atomic single-use ref consumption tested against all three DB providers.

### 5.5 User Advocate revisions

**U1 — Currency is chosen, shown, binding.** Step 2 currency picker (USD/EUR/SAR), locale-defaulted (ar → SAR), persisted through Review; Stripe charges exactly that currency. "Prices shown in {currency} · change" copy.

**U2 — Honest Arabic payment surfaces.** Stripe Checkout/Portal have no Arabic. Review (ar) sets the expectation: «ستتم إعادة توجيهك إلى صفحة دفع آمنة (باللغة الإنجليزية)». Stripe receipts disabled; **we send localized receipts** from `invoice.paid` via the outbox. Portal links carry the same ar note.

**U3 — Cancel path specified.** Workspace billing page → "Manage subscription" → Billing Portal. Trial-reminder email **must contain** price, exact charge date, and a direct portal link (cancel ≤2 clicks).

**U4 — Resume prompt at the right moment.** Duplicate-pending check at the **Account step**: "You have an unfinished signup — {plan}, {workspace}, started {time}" → **"Continue that signup"** / **"Start fresh"**.

**U5 — Edit-plan is first-class.** Review always carries "edit plan" → Step 2; changing edition/cycle updates the pending subscription, expires the old session, proceeds fresh. No wizard restart.

**U6 — Lifetime not self-service in v1.** Hidden from wizard, never synced; sales-assisted only. Wizard toggle monthly/annual by design.

**U7 — Promo affordance at Review.** "Have a promo code? You can apply it on the secure checkout page." (localized)

**U8 — Contact-sales never silently drops.** Cap/block errors show a config-bound sales email fallback; 24h dedupe appends the new message and shows success.

**U9 — Lead acknowledgment.** Localized acknowledgment email + on-screen "We'll reply within 1 business day."

**U10 — `failed` reassures.** Mandatory copy: **"Your card was not charged."**

**U11 — Dead finalize links degrade gracefully.** Unknown ref → neutral "This link has expired" with **both** "Log in" and "Start a new signup — you were not charged."

**U12 — Resume freshness.** Resume offered only for sessions <20h old.

**U13 — Degrade threshold.** Finalize degrades after **2 minutes**: "usually completes within 15 minutes — we'll email your access link."

**U14 — Subdomain-taken copy.** Adds: "Recently started signups hold names for up to 24 hours."

**U15 — Category price signal + back-nav.** Category cards show "from {price}/mo"; Step 2 → Step 1 back-navigation preserves selections.

**U16 — Promo sync visibility.** Validation at creation **and** at edition self-service flip (lists newly-unsyncable promos); sync-status badge incl. the Free/Ultimate never-syncs case.

**U17 — Alerts carry their runbook.** `OperationalAlert.RecommendedAction` shown inline in the admin panel.

**U18 — Admin price-change honesty.** Confirmation dialog: "Existing subscriptions keep their current price; the new price applies to new signups." Redemption counts labeled "as of last sync ({time})".

### 5.6 Decision Log additions

| # | Decision | Objection | Resolution |
|---|----------|-----------|------------|
| 9 | Signup-activation webhook events return non-2xx on transient failure; 15-min reconciliation sweep + nightly job as backstops; per-event-type classification | Skeptic #1 (+ Guardian #10) | Accepted |
| 10 | Host-orchestrated saga with compensation replaces "same transaction"; Phase-2 failure fatal + compensated; 1h orphan sweep | Skeptic #2 | Accepted |
| 11 | `SignupSession` DB table owns ref lifecycle, session pointer, status, locale; ref never sent to Stripe; TTL 24h | Skeptic #3, #9, #10, #16, #17 | Accepted |
| 12 | Invoices created only from `invoice.paid` with Stripe-actual amounts | Skeptic #6, #7 | Accepted |
| 13 | Webhook state machine extension specified (Trialing path); monolith-only constraint for v1 | Skeptic #4, #14 | Accepted |
| 14 | Promo model constrained to Stripe-representable subset + nightly reconcile read-back | Skeptic #5, #12, #13 | Accepted |
| 15 | Catalog sync keys on stable edition `Name`; prices archive-and-create; seeder upserts by key | Skeptic #11, #15 | Accepted |
| 16 | Lead pipeline scope held (locked product decision 4), trimmed of notes/analytics for v1 | Skeptic #19 | Partially rejected — **Confirmed by Arbiter** |
| 17 | Emails decoupled from webhook outcome via existing email outbox | Guardian #1 | Accepted (REJECT resolved) |
| 18 | Per-provider soft-delete uniqueness spec (filtered / partial / Oracle function-based unique indexes) | Guardian #2 | Accepted (REJECT resolved) |
| 19 | Retention: SignupSession 7d hard-delete; PromotionRedemption 12mo + hashed email; PlatformLead anonymize Lost at 24mo + DSR-registered | Guardian #3, #4, #5 | Accepted |
| 20 | `SignupSecurity:HmacKey` ≥32B from env/secret store; committed-secrets flag raised to team | Guardian #6 | Accepted |
| 21 | Quantified anonymous-surface limits: status 60/min/IP + 3s→10s poll; contact-sales +100/day global + disposable-email block | Guardian #7, #8 | Accepted |
| 22 | v1 single-instance assumption stated; CAS on SignupSession.Status + RowVersion defense-in-depth; startup guard enforces monolith mode | Guardian #9, #15 | Accepted |
| 23 | Alert substrate: OperationalAlert dead-letter table + ops email via outbox; runbook per alert | Guardian #11 | Accepted |
| 24 | Currency picker on Step 2 (locale-defaulted), binding through checkout; our own localized receipts replace Stripe's | Advocate #1, #2 | Accepted |
| 25 | Resume prompt moved to Account step with stateful copy; edit-plan path from Review; resume freshness <20h | Advocate #4, #5, #12 | Accepted |
| 26 | Lifetime billing excluded from self-service v1 (sales-assisted only) | Advocate #6 | Accepted |
| 27 | Error-state copy contract: "card not charged"; expired-link dual options; subdomain-hold note; 2-min degrade; promo-at-checkout hint | Advocate #7, #10, #11, #13, #14 | Accepted |
| 28 | Contact-sales: dedupe appends; fallback sales email on caps; lead acknowledgment email; trial-reminder content contract (price + date + portal link) | Advocate #3, #8, #9 | Accepted |
| 29 | Admin UX: promo sync-status badge + flip-time validation; alerts carry RecommendedAction; price-change confirmation copy | Advocate #16, #17, #18 | Accepted |
| 30 | Reaper order-of-operations: consult Stripe before any destructive step; CAS between steps; never destroy paid signups | Skeptic #8 | Accepted |
| 31 | Honest trial copy: our own 3-day reminder from `trial_will_end`; "free until" computed from actual checkout completion | Skeptic #18 | Accepted |
| 32 | Locale-keyed catalog caching (invalidate all locales); `DefaultLocale` drives all webhook-triggered emails | Skeptic #20 | Accepted |

### 5.7 Arbiter ruling

**Disposition: APPROVED** (after the documentation revisions in this version). Skeptic #19's partial rejection upheld — a YAGNI objection supplies no new information against a locked product decision; the designer correctly trimmed accreted scope while holding the locked axis. No substantive contradictions found across the R/G/U resolution set. Exit criteria met: Understanding Lock completed; all three reviewers invoked; all objections resolved or explicitly rejected with rationale; decision log complete (decisions 1-32).

## 6. Implementation Order (phases, updated post-review)

1. **Seeders + catalog** — 12 editions (upsert-by-key per R15), categories endpoint, localized DTO providers (locale-keyed caching per R20), `checkoutMode`/`priceDisplay`, per-provider soft-delete unique indexes in all three migration sets (G2).
2. **Stripe catalog & promo sync** — `IStripeCatalogSyncService`, `StripeProductId`/`StripePriceId` columns, reconcile-by-`Name`-key command post-seed, archive-and-create price flow (R11); promo `DurationType` migration + creation/flip-time validation + sync-status badge (R12/U16); `PromotionRedemption` table + nightly redemption/state reconcile job (G4/R13).
3. **Backend orchestration** — `SignupSession` table + migrations ×3 providers (R9); register saga split with compensation (R2); status/complete-session endpoints with quantified limits (G7); webhook state-machine extension incl. trialing transitions + per-event-type failure classification (R4/R1); 15-min reconciliation sweep (R1); hardened reaper + 1h orphan sweep (R8/R2); `OperationalAlert` table + alert wiring with `RecommendedAction` (G11/U17); startup monolith guard (G15); `identity-signup-session-cleanup` job (G3); outboxed emails — welcome/finalize (G1/R10), localized receipts (U2), trial reminder with content contract (R18/U3).
4. **Frontend wizard** — tokens extraction; `CategoryStep` (with from-price, U15); plan/comparison rework + currency picker (U1); `ReviewStep` with edit-plan path + promo hint + ar checkout expectation copy (U5/U7/U2); resume prompt at Account step (U4); finalize route with 2-min degrade + failure copy contract (U13/U10/U11); locale keys + RTL pass.
5. **Leads** — `PlatformLead` entity + DSR registration (G5); public endpoint with caps/dedupe-append/fallback address (G8/U8); acknowledgment email (U9); admin screens + convert deep-link; sales notification via outbox.
6. **Test pass** — suites in §4.8 incl. three-provider atomic-ref test (G16), webhook fixture matrix, sweep-with-disabled-endpoint E2E, Stripe test clocks for trial conversion.
