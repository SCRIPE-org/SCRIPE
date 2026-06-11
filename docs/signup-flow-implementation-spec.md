# Self-Service Signup — Implementation Specification (Blueprint)

**Status:** Ready for implementation. Companion to `docs/signup-flow-redesign.md` (v1.4, review-APPROVED).
**Date:** 2026-06-12

> **How to use this document:** `signup-flow-redesign.md` is the *decision record* (what and why — 32 locked decisions; its §5 overrides its §2–§4). THIS document is the *build order* (how, exactly). If the two ever conflict, the redesign doc's decisions win; raise the conflict instead of silently choosing. Values marked **[PROPOSED]** are concrete defaults chosen to be sensible — confirm with the user only if they object; otherwise build them as written.

---

## 0. Current-State Map (verified against the codebase)

### Backend (`D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`)

| Concern | File |
|---|---|
| Signup API (5 endpoints) | `src/Host/API/Controllers/Auth/SelfServiceSignupController.cs` |
| Register orchestration (3 phases) | `src/Modules/Identity/Identity.Application/Commands/Signup/RegisterTenantSelfServiceCommandHandler.cs` |
| Signup commands | `src/Modules/Identity/Identity.Application/Commands/Signup/SignupCommands.cs` |
| Signup DTOs (`PublicEditionResponse`, etc.) | `src/Modules/Identity/Identity.Application/DTOs/Auth/SignupDtos.cs` |
| Edition entity (bilingual columns exist) | `src/Modules/Entitlements/Entitlements.Domain/Entities/Edition.cs` |
| EditionCategory (bilingual, 3 seeded) | `src/Modules/Entitlements/Entitlements.Domain/Entities/EditionCategory.cs` |
| EditionFeature (DisplayLabelEn/Ar, IsHighlight) | `src/Modules/Entitlements/Entitlements.Domain/Entities/EditionFeature.cs` |
| EditionPrice (multi-currency) | `src/Modules/Entitlements/Entitlements.Domain/Entities/EditionPrice.cs` |
| EditionPromotion (custom promo system) | `src/Modules/Entitlements/Entitlements.Domain/Entities/EditionPromotion.cs` |
| TenantSubscription (PendingPayment, gateway IDs exist) | `src/Modules/Entitlements/Entitlements.Domain/Entities/TenantSubscription.cs` |
| Edition seeder (3 editions, General only, skip-if-any) | `src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs` |
| Feature seeder (provider-based) | `.../Seeding/FeatureSeeder.cs` |
| Stripe webhook handler (**swallows all errors, returns 200**) | `src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhook/ProcessStripeWebhookCommandHandler.cs` |
| Checkout session command (charges local `TotalAmount`, **promo codes disabled**) | `.../Commands/Billing/CreateCheckoutSession/` + `StripePaymentGateway.cs` |
| Promo validation (legacy — to be removed from self-service) | `.../Commands/Promotions/ValidatePromoCode/` |
| Edition assignment saga | `.../Commands/Subscriptions/AssignEditionSelfService/AssignEditionSelfServiceCommand.cs` |
| Config (Stripe/PayPal/Paymob/rate-limits/jobs/cache) | `src/Host/API/appsettings.json` |

Existing infra to reuse: email outbox job `core-email-processing` (every minute); cleanup-job precedents `identity-qr-session-cleanup`, `identity-auth-session-cleanup`; nightly `entitlements-subscription-reconciliation` (cron `0 2 * * *`); rate-limit policies in `RateLimitingConfiguration.cs`; `SubscriptionChangedEvent` → permission-sync saga; Argon2id hasher; HMAC-signed OTP verification tokens (pattern to copy for signupRef signing).

### Frontend (`D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`)

| Concern | File |
|---|---|
| Route | `src/app/(auth)/signup/page.tsx` |
| Main view + stepper | `src/modules/auth/signup/src/presentation/views/SignupView.tsx`, `components/SignupStepper.tsx` |
| Step components | `components/{PlanPickerStep,AccountStep,VerificationStep,WorkspaceStep,PaymentStep,ProvisioningStep,CompleteStep}.tsx` |
| Plan UI | `components/{PlanCard,ComparisonTable}.tsx` |
| ViewModels | `viewmodels/{useSignupWizardViewModel,usePlanPickerViewModel}.ts` |
| Data layer | `data/repositories/SignupRepository.ts`, `data/services/SignupService.ts`, `domain/entities/index.ts`, `domain/interfaces/ISignupRepository.ts` |
| Locales | `src/modules/auth/signup/locales/signup.en.ts`, `signup.ar.ts` |
| DI | `src/modules/auth/di.ts` |
| Branding config | `src/core/config/branding.ts` (colors are currently **inline hex in components** — to be extracted) |

---

## 1. PHASE 1 — Seeders + Catalog + Localized Public API

### 1.1 Schema changes (Entitlements; migrations ×3 providers: SqlServer, Oracle, PostgreSql)

**`Edition`** — add:
```
StripeProductId   nvarchar(255) NULL
```

**`EditionPrice`** — add:
```
StripePriceId     nvarchar(255) NULL
```

**`EditionPromotion`** — add/change:
```
DurationType          int NOT NULL DEFAULT 1   // enum PromotionDurationType { Once=1, Forever=2, Months=3 }
DurationMonths        int NULL                  // required when DurationType=Months
StripeCouponId        nvarchar(255) NULL
StripePromotionCodeId nvarchar(255) NULL
SyncStatus            int NOT NULL DEFAULT 0    // enum PromoSyncStatus { NotSyncable=0, Pending=1, Synced=2, Failed=3 }
SyncError             nvarchar(500) NULL
LastSyncedAt          datetime2 NULL
```
`DurationDays` is deprecated (kept for migration, no longer read). Creation/update validation per §2.4.

**Per-provider soft-delete unique indexes (Guardian G2)** — on `Tenant.Code`, `TenantDomain.Domain`, `Admin.Username`, `Role.Code`:
- SqlServer: `CREATE UNIQUE INDEX ... WHERE IsDeleted = 0` (filtered)
- PostgreSql: partial unique index `WHERE "IsDeleted" = false`
- Oracle: function-based unique index `CASE WHEN IsDeleted = 0 THEN Code END`
Verify the SqlServer ones already exist; add the Oracle/PostgreSql equivalents in their migration sets.

### 1.2 Seeder rework (`EditionSeeder.cs`)

**Behavior change:** replace skip-if-any with **upsert by stable `Name` key** for `IsSystem` editions; never touch reseller (`CreatedByTenantId != null`) editions. If legacy keys `Free`/`Standard`/`Enterprise` exist (pre-redesign rows), set `IsRetired = true` on them.

**Categories (existing, keep):** `general` (عام), `erp` (تخطيط موارد المؤسسات), `healthcare` (الرعاية الصحية), SortOrder 1/2/3.

**12 editions.** `Name` keys: `{category}-{tier}` e.g. `erp-standard`. Display names repeat across categories:

| Tier | DisplayNameEn | DisplayNameAr | TierLevel | Badges |
|---|---|---|---|---|
| Free | Free | مجاني | 0 | — |
| Standard | Standard | قياسي | 1 | `["Most Popular"]` |
| Enterprise | Enterprise | المؤسسات | 2 | `["Best Value"]` |
| Ultimate | Ultimate | الأقصى | 3 | `["Contact Sales"]` |

**Flags per tier (every category):**

| Flag | Free | Standard | Enterprise | Ultimate |
|---|---|---|---|---|
| AllowMonthly / AllowYearly | false | true | true | false |
| AllowLifetime | false | false | true *(sales-assisted only — never shown in wizard, never synced; U6)* | false |
| AllowTrial | false | **true** (14d, TrialIsFree) | **false** | false |
| IsSelfServiceEnabled | true | true | true | **false** |
| IsContactSalesOnly | false | false | false | **true** |
| EditionPrice rows | none | yes | yes | **none** (price renders "Custom") |
| FallbackEditionId | — | `{category}-free` | `{category}-free` | `{category}-free` |
| OverflowPolicy | Block | Block | Block | Block |

**Prices [PROPOSED] (monthly / yearly; yearly = 10×monthly, "2 months free"):**

| Category | Standard USD | Enterprise USD | Standard EUR | Enterprise EUR | Standard SAR | Enterprise SAR |
|---|---|---|---|---|---|---|
| General | 49 / 490 | 99 / 990 | 45 / 450 | 89 / 890 | 184 / 1,840 | 371 / 3,710 |
| ERP | 99 / 990 | 199 / 1,990 | 89 / 890 | 179 / 1,790 | 371 / 3,710 | 746 / 7,460 |
| Healthcare | 129 / 1,290 | 249 / 2,490 | 119 / 1,190 | 229 / 2,290 | 484 / 4,840 | 934 / 9,340 |

Lifetime prices: keep the existing General values for the sales channel; ERP/Healthcare lifetime = 20×monthly **[PROPOSED]**.

**Taglines [PROPOSED]:**

| Tier | en | ar |
|---|---|---|
| Free | Get started for free | ابدأ مجانًا |
| Standard | Scale your business | نمِّ أعمالك |
| Enterprise | Unlimited power for enterprises | قوة بلا حدود للمؤسسات |
| Ultimate | Tailored for your organization | مصمم خصيصًا لمؤسستك |

**Features:** General Free/Standard/Enterprise reuse the existing seeded feature sets verbatim. New sets:
- **General Ultimate:** clone Enterprise values; quotas display as "Custom" via `DisplayLabelEn/Ar` overrides ("Custom Admins quota" / «حصة مسؤولين مخصصة», etc.).
- **ERP tiers:** clone General per-tier sets, then enable `Modules.Inventory.*` + `Modules.Accounting.*` from Standard up, with quotas: Standard (Inventory 5,000 SKUs, Accounting 1 ledger), Enterprise (unlimited) **[PROPOSED]**.
- **Healthcare tiers:** clone General per-tier sets, then enable `Modules.HRMS.*` expanded + Compliance DSR SLA tightened (Standard 72h, Enterprise 24h) **[PROPOSED]**; quotas analogous.

**Card highlights (IsHighlight, max 7, ordered):** keep existing General highlight sets; Ultimate highlights = `Custom Admins / Custom Users / Dedicated infrastructure / 24/7 Premium Support / Custom SLA / Dedicated Account Manager` with ar labels.

### 1.3 Public catalog API (localized server-side)

All public providers resolve locale from `Accept-Language` (supported: `en`, `ar`; default `en`).

**NEW `GET /api/v1.0/auth/signup/categories`** (anonymous, cached):
```json
[{ "id": "<encrypted>", "key": "general", "displayName": "General", "description": "...",
   "fromPriceMonthly": 0, "currency": "USD", "sortOrder": 1 }]
```
`fromPriceMonthly` = cheapest non-free monthly price in the requested currency (U15). Currency comes from `?currency=` query (validated against USD/EUR/SAR, default USD).

**CHANGED `GET /api/v1.0/auth/signup/editions?categoryId=&currency=`** — `PublicEditionResponse` per edition:
```json
{ "id": "<encrypted>", "name": "Standard", "tagline": "Scale your business",
  "tierLevel": 1, "categoryKey": "general",
  "monthlyPrice": 4900, "annualPrice": 49000, "currency": "USD",
  "priceDisplay": "amount",            // "amount" | "free" | "custom"
  "trialDays": 14, "badge": "Most Popular", "isRecommended": true,
  "checkoutMode": "trial",             // "free" | "trial" | "checkout" | "contact-sales"  ← server-decided, drives ALL frontend branching
  "topFeatures": [{ "label": "Up to 25 Admins", "category": "Quotas" }],
  "allFeatures":  [{ "label": "...", "category": "...", "value": "25", "valueType": "Numeric" }] }
```
`checkoutMode` rules (backend only): no prices + self-service → `free`; `AllowTrial` → `trial`; prices + no trial → `checkout`; `IsContactSalesOnly` → `contact-sales`. **Delete every frontend inference of free/trial.**

**Caching:** key pattern `entitlements:catalog:{categoryKey|all}:{currency}:{lang}`; write-invalidation enumerates **both** locales × all currencies (R20/G13).

---

## 2. PHASE 2 — Stripe Catalog & Promotion Sync

### 2.1 `IStripeCatalogSyncService` (`Entitlements.Application` interface, `Entitlements.Infrastructure` impl)

```csharp
Task<Result> ReconcileEditionsAsync(CancellationToken ct);          // idempotent, run post-seed + on edition publish
Task<Result> SyncPromotionAsync(Guid promotionId, CancellationToken ct);
Task<Result> ReconcilePromotionsAsync(CancellationToken ct);        // nightly: times_redeemed + active-state read-back
```

### 2.2 Editions → Products/Prices

- Sync **only**: `IsSystem`, `IsSelfServiceEnabled`, not retired, has prices (⇒ Free and Ultimate never sync; lifetime cycle never syncs).
- Product lookup/create keyed on `metadata.scripe_edition_key = Edition.Name` (stable across reseeds — R11). Store `StripeProductId`.
- Prices: one Stripe Price per (cycle ∈ {monthly, yearly}) × (currency ∈ {USD, EUR, SAR}), `recurring.interval` month/year, amounts in minor units. Store `StripePriceId` on each `EditionPrice`.
- **Price change = archive-and-create:** archive old Stripe Price (`active=false`), create new, update `StripePriceId`. Existing Stripe subscriptions stay pinned (no migration v1). Admin UI confirmation: "Existing subscriptions keep their current price; the new price applies to new signups." (U18)
- Reconcile command exposed as `scripe`-callable admin endpoint + invoked automatically after seeding completes.

### 2.3 Promotions → Coupons + Promotion Codes

Mapping:
| EditionPromotion | Stripe |
|---|---|
| Type=Percentage, DiscountValue | coupon `percent_off` |
| Type=FixedAmount + DiscountCurrency | coupon `amount_off` + `currency`; other currencies via `currency_options` |
| DurationType Once/Forever/Months(+DurationMonths) | coupon `duration` once/forever/repeating(`duration_in_months`) |
| PromoCode, MaxRedemptions, ValidUntil | promotion code `code`, `max_redemptions`, `expires_at` |
| EditionId | coupon `applies_to.products = [StripeProductId]` |
| FirstTimeOnly | **NOT** Stripe's `first_time_transaction` (meaningless — new Customer per signup); enforced locally per §3.6 |

Deactivation: set promotion code `active=false`, retry ×3 with backoff; nightly reconcile is the backstop (R13).

### 2.4 Validation (creation + edition self-service flip; U16)

Reject with explained errors when the target edition is self-service: `ApplicableCycle != null` (unrepresentable in Stripe — v1 limitation); `DurationType=Months` without `DurationMonths`; FixedAmount without resolvable currency options. Promo form shows `SyncStatus` badge: "Appears at Stripe checkout" / "Not syncable: {reason}" — including "this edition never syncs (Free/Ultimate/contact-sales)". Flipping an edition to self-service re-validates and lists newly-unsyncable promos.

### 2.5 `PromotionRedemption` (new table, Entitlements)

```
Id, PromotionId (FK), EmailHash nvarchar(64) (SHA-256 lowercase hex), TenantId, RedeemedAt
```
Written by the activation webhook when a discount is present. Retention: purge >12 months (extend an existing cleanup job). Acknowledged: FirstTimeOnly enforcement weakens past 12 months (accepted v1 trade-off).

---

## 3. PHASE 3 — Backend Orchestration

### 3.1 `SignupSession` (new table, Identity module)

```
Id               uniqueidentifier PK
Ref              nvarchar(128)   // base64url(32 random bytes) + HMAC-SHA256 signature segment
TenantId         uniqueidentifier NULL
SubscriptionId   uniqueidentifier NULL   // Entitlements ID, stored opaquely (no FK across modules)
Email            nvarchar(256)
EditionId        uniqueidentifier
BillingCycle     int
Currency         int
DefaultLocale    nvarchar(10)            // "en" | "ar" — drives ALL webhook-triggered emails
Status           int   // enum: Pending=1, AwaitingPayment=2, Active=3, Failed=4, Consumed=5, Abandoned=6
ActiveCheckoutSessionId nvarchar(255) NULL
UsedAt           datetime2 NULL
ExpiresAt        datetime2               // created + 24h
CreatedAt / RowVersion
```
- **Hard-delete exemption** from soft-delete convention (ephemeral auth data). Cleanup job `identity-signup-session-cleanup` (hourly): delete terminal rows (`Active`-consumed/`Failed`/`Abandoned`) older than **7 days** (G3).
- Single-use consumption is an **atomic conditional UPDATE** (`SET Status=Consumed, UsedAt=now WHERE Ref=@ref AND Status=Active AND UsedAt IS NULL AND ExpiresAt>now`); rows-affected==1 ⇒ success. Must be tested on all three providers (G16).
- HMAC key: config `SignupSecurity:HmacKey` (≥32 bytes) — **environment/secret store in production, never committed appsettings** (G6).

### 3.2 Register flow (rewrite `RegisterTenantSelfServiceCommandHandler` orchestration at Host)

```
checkoutMode = resolve(edition)                       // server-side only
FREE  → existing path unchanged → { mode:"active", accessToken, refreshToken, tenantCode, redirectUrl, userProfile }
TRIAL/PAID:
  Phase 1 (Identity tx): tenant + domain + settings + roles + admin (NO tokens)
  Phase 2 (Entitlements tx, Host-orchestrated):
     subscription { Status: PendingPayment, Currency: request.Currency }
     stripe checkout session:
        mode=subscription, line_items=[{ price: editionPrice.StripePriceId, quantity:1 }]
        subscription_data.trial_period_days = edition.TrialDurationDays   // trial mode only
        allow_promotion_codes = true
        customer_email = email, locale = "auto"
        success_url = {FE}/signup/finalize?session_id={CHECKOUT_SESSION_ID}
        cancel_url  = {FE}/signup?canceled=1
        metadata = { scripe_tenant_id, scripe_subscription_id }           // NEVER signupRef (R9)
     SignupSession row (Status=AwaitingPayment, ActiveCheckoutSessionId)
  Phase 2 failure → COMPENSATE: soft-delete Phase-1 tenant, return Result.Failure (R2)
  → { mode:"checkout", checkoutUrl, signupRef }       // NO tokens (rate limit: existing 5/min/IP)
CONTACT-SALES edition id at register → Result.Failure (must go through lead endpoint)
```
**Remove `PromoCode`** from `RegisterTenantSelfServiceCommand`, the request DTO, and `AssignEditionSelfServiceCommand`; remove `TotalAmount` discount-baking for self-service (R5).

### 3.3 New anonymous endpoints (`SelfServiceSignupController`)

| Endpoint | Limit | Contract |
|---|---|---|
| `GET /signup/status?ref=` | 60/min/IP | → `{ "status": "pending" \| "active" \| "failed" }` (reads SignupSession only — survives tenant soft-delete; R17). Unknown ref → `failed`-shaped `{ "status": "unknown" }` for U11 copy. |
| `POST /signup/complete-session` `{ ref }` | 5/min/IP | Atomic consume (§3.1) → issue JWT + refresh + profile (same response shape as free-mode register). Constant-time ref comparison. |
| `POST /signup/resume` `{ resumeToken }` | 5/min/IP | Returns `{ checkoutUrl, signupRef }` — rotates the ref, reuses the live Stripe session if <20h old, else creates fresh (expiring the old; U12/R3). |
| `POST /signup/abandon` `{ resumeToken }` | 5/min/IP | Marks session `Abandoned`, expires Stripe session, compensates (soft-deletes) the pending tenant → caller proceeds with a fresh signup (U4 "Start fresh"). |
| `POST /signup/change-plan` `{ ref, editionId, billingCycle, currency }` | 5/min/IP | Updates the pending subscription, expires the old Stripe session, creates a new one → `{ checkoutUrl }` (U5). |
| `POST /signup/contact-sales` | 3/h/IP + 100/day global | §5. |

**Resume discovery (U4, anti-enumeration):** the pending-signup check is returned in the **`verify-otp` response** (email ownership just proven — no enumeration surface): `{ ..., pendingSignup: { planName, workspaceName, startedAt, resumeToken } | null }`. `resumeToken` = short-lived (15 min) HMAC token bound to the SignupSession. Frontend shows the resume prompt immediately after OTP success.

### 3.4 Webhook event matrix (extend `ProcessStripeWebhookCommandHandler`)

Failure classification (R1/G10): **signup/lifecycle events below → non-2xx on transient failure (Stripe retries); permanently-unprocessable → 200 + `OperationalAlert` dead-letter row.** All other events keep today's always-200. Emails are ALWAYS queued via outbox, never inline — email enqueue failure does not fail the webhook (G1).

| Event | Action |
|---|---|
| `checkout.session.completed` | Guard: session id == `SignupSession.ActiveCheckoutSessionId`, else cancel+refund the stray Stripe subscription, alert, stop (R3). Then: subscription → `Trialing` (if trialing) else `Active`; store `GatewayCustomerId`/`GatewaySubscriptionId`; record discount (`AppliedPromotionName`, `PromotionDiscount` from `total_details`); write `PromotionRedemption` + FirstTimeOnly check (§3.6); `SignupSession.Status=Active`; fire `SubscriptionChangedEvent`; queue welcome+finalize email (fresh ref if original near expiry). **No invoice creation here** (R6/R7). |
| `checkout.session.expired` | `SignupSession.Status=Failed`. |
| `customer.subscription.updated` | Add `trialing` case; `trialing→active` = trial conversion (set `Status=Active`, clear `TrialEndsAt` semantics); keep existing PastDue/Suspended→Active path. |
| `customer.subscription.trial_will_end` | Queue **our** localized trial-reminder email: MUST contain price, exact charge date, Billing Portal deep link (R18/U3). Copy says "3 days". |
| `invoice.paid` | **Sole invoice-creation path** (idempotent by Stripe invoice id): local invoice with Stripe-actual `amount_paid` (trial start ⇒ $0 — no phantom revenue); reconcile `TotalAmount`/`TotalAmountUsd`; queue **our localized receipt** (U2 — disable Stripe's receipt emails in Dashboard; ops checklist). |
| `invoice.payment_failed` | `PastDue` + grace period (existing behavior, verify wiring). |

Idempotency: processed-event-id store (existing) + invoice-id natural key + status-guarded transitions (CAS on RowVersion — G9).

### 3.5 Background jobs (register in `BackgroundJobsConfiguration.cs`)

| Job | Schedule | Action |
|---|---|---|
| `entitlements-signup-reconciliation-sweep` | every 15 min | For `AwaitingPayment` SignupSessions older than 10 min: fetch the Checkout Session from Stripe; if `complete` → run the same activation path as the webhook (idempotent). Covers webhook outage/endpoint-disable (R1). |
| `identity-pending-signup-reaper` | hourly | (a) `AwaitingPayment` >24h: re-check local status → **consult Stripe** (session complete or live subscription? → never destroy; hand to sweep) → expire Stripe session, confirm → soft-delete tenant (Identity) then subscription (Entitlements), CAS between steps → `SignupSession.Status=Failed` (R8/G9). (b) Orphan tenants (no subscription) >1h: compensating soft-delete (R2). |
| `identity-signup-session-cleanup` | hourly | Hard-delete terminal SignupSessions >7 days (G3). |
| `entitlements-promo-reconcile` | nightly 02:30 | `times_redeemed` read-back; re-assert coupon/code active state (R13). |

v1 concurrency model: **single API instance assumed** (G9, stated); CAS transitions are the defense-in-depth.

### 3.6 FirstTimeOnly local enforcement (R12)

On activation with a discount whose promotion has `FirstTimeOnly`: lookup `PromotionRedemption` by `EmailHash`; prior redemption ⇒ create `OperationalAlert` (`type=PromoFirstTimeViolation`, `RecommendedAction`: "Review tenant {code}; promo {code} redeemed before by this email. Consider removing the discount in Stripe Dashboard → Subscriptions.") — **do not auto-cancel**.

### 3.7 `OperationalAlert` (new table, Core or Entitlements)

```
Id, Type nvarchar(100), Severity int, Title nvarchar(300), Detail nvarchar(2000),
RecommendedAction nvarchar(1000), PayloadJson nvarchar(max) NULL,
Status int (Open/Acknowledged/Resolved), CreatedAt, ResolvedAt NULL, ResolvedBy NULL
```
Every alert also queues an ops email (config `Signup:OpsAlertEmail`). Admin panel: list + acknowledge/resolve, `RecommendedAction` inline (G11/U17). Alert types v1: `WebhookDeadLetter`, `StaleSessionCompleted`, `PromoFirstTimeViolation`, `PermissionSyncFailed`, `PromoSyncFailed`, `ReaperSkippedPaidSignup`.

### 3.8 Startup guard (G15)

In `Program.cs`: if self-service signup enabled (`Signup:Enabled`, default true) and `MODULE_NAME` selects a single module → throw at startup with: *"Self-service signup requires monolith deployment (in-process SubscriptionChangedEvent). Disable Signup:Enabled or run as monolith."*

### 3.9 Emails (all localized en/ar via `DefaultLocale`, all through the outbox)

| Template | Trigger | Must contain |
|---|---|---|
| Welcome (free) | free register | workspace URL, username |
| Welcome + finalize (paid/trial) | activation webhook | finalize link with fresh ref; "Free until {actual date}" for trials |
| Receipt | `invoice.paid` | Stripe-actual amount, plan, period; replaces Stripe receipts |
| Trial reminder | `trial_will_end` | **price, exact charge date, portal link** ("cancel ≤2 clicks") |
| Lead acknowledgment | contact-sales | "We'll reply within 1 business day" |
| Lead notification (sales) | contact-sales | lead fields + interested edition/category |
| Ops alert | OperationalAlert | title + RecommendedAction |

### 3.10 New config keys (`appsettings.json` — secrets via env in prod)

```json
"SignupSecurity": { "HmacKey": "" },
"Signup": { "Enabled": true, "PendingTtlHours": 24, "OrphanTtlHours": 1,
            "SweepIntervalMinutes": 15, "SessionRetentionDays": 7,
            "LeadDailyCap": 100, "SalesFallbackEmail": "sales@scripe.org",
            "OpsAlertEmail": "ops@scripe.org" }
```

---

## 4. PHASE 4 — Frontend Wizard

### 4.1 Design tokens — NEW `src/core/ui/tokens/brand.ts`

Extract every inline hex from the signup module (and consume tokens only):
```ts
export const brand = {
  bg:            "#06060E",
  bgRadial:      ["#1A1140", "#0A0820", "#06060E"],          // existing radial glow
  surface:       "rgba(20,12,46,0.78)",                       // cards
  border:        "rgba(255,255,255,0.07)",
  gradient:      ["#A855F7", "#7C3AED", "#4F46E5", "#3B82F6"],// CTAs, stepper active
  text:          { primary: "#F5F2FF", secondary: "rgba(245,242,255,0.62)", tertiary: "rgba(245,242,255,0.4)" },
  accent:        "#22D3EE",   // info pills, trial badge
  success:       "#10B981",
  danger:        "#ef4444",
} as const;
```
Keep the existing animation keyframes (`sxRise`, `sxScreenIn`, `sxPop`, `sxSlideIn`).

### 4.2 Step flow & component changes

```
Stepper: Organization → Plan → Account → Verify → Workspace → Review   (Provisioning/Complete hidden, as today)
```

**NEW `CategoryStep.tsx`** — 3 large cards (icon, localized name, description, "from {price}/mo" or "Free available"); "Not sure? Start with General" link; selection loads Step 2. Back-nav from Step 2 preserves selection (U15).

**`PlanPickerStep` rework** — fetch `editions?categoryId&currency`; **currency picker** (USD/EUR/SAR pill group, default: `language === "ar" ? "SAR" : "USD"`, label "Prices shown in {currency}"; changing refetches — U1). Cards branch on `priceDisplay`/`checkoutMode` only:
- `free`: "Free" big type, CTA "Start for free".
- `trial`: price + "14-day free trial" cyan pill + CTA "Start free trial".
- `checkout`: price + CTA "Choose Enterprise".
- `contact-sales`: **"Custom"** instead of price, CTA "Contact Sales" → `ContactSalesStep`.
Monthly/annual toggle hidden for free/contact-sales cards. "Compare all plans" expander → `ComparisonTable` (groups by feature category; Numeric → value, Boolean → ✓/—, Ultimate column → "Custom").

**NEW `ContactSalesStep.tsx`** — fields: name, work email, company, company size (select: 1-10/11-50/51-200/200+), message; interested edition/category auto-attached; submit → confirmation screen "We'll reply within 1 business day" (+ ack email note); error states per U8 (cap/block → show `salesFallbackEmail` from response). Wizard ends here.

**`AccountStep`** — unchanged fields. After `verifyOtp` success, if `pendingSignup != null` → **resume prompt modal**: "You have an unfinished signup — {planName}, {workspaceName}, started {relativeTime}" with `Continue that signup` (→ `POST /signup/resume` → redirect to `checkoutUrl`) / `Start fresh` (→ `POST /signup/abandon` → continue wizard) (U4/U12).

**`VerificationStep`, `WorkspaceStep`** — unchanged structurally; subdomain-taken error appends "Recently started signups hold names for up to 24 hours." (U14).

**NEW `ReviewStep.tsx`** (replaces `PaymentStep` — delete it and the promo input entirely). Branch on `checkoutMode`:
- **free:** plan summary card (name, features recap) + CTA **"Create your workspace"** / «أنشئ مساحة عملك». Zero payment language.
- **trial:** summary + schedule block (calendar icon): "14-day free trial — starts when you complete checkout" / "Then {price}/{cycle}" / "Cancel anytime" / "We'll remind you 3 days before any charge" + promo hint "Have a promo code? Apply it on the secure checkout page." + (ar only) "ستتم إعادة توجيهك إلى صفحة دفع آمنة (باللغة الإنجليزية)" + CTA **"Start free trial — continue to secure checkout"**.
- **checkout:** summary + billed total ({price} {currency}/{cycle}) + promo hint + ar payment-page note + CTA **"Continue to secure checkout"**.
- Always: **"Edit plan"** link → Step 2 (changing plan calls `POST /signup/change-plan` if a pending session exists, else just updates wizard state) (U5).
- `?canceled=1` on return → toast "Checkout canceled — you can try again or change your plan."
- Free CTA → existing provisioning; trial/paid CTA → `register` → `window.location.href = checkoutUrl` (store `signupRef` in `sessionStorage` first).

**NEW route `src/app/(auth)/signup/finalize/page.tsx` + `useFinalizeViewModel`** — state machine:
```
ref := sessionStorage.signupRef (or ?ref= from email link)
poll GET /signup/status every 3s → 10s after 60s (G7)
  active  → POST /signup/complete-session → hydrate auth (same as today's provisioning) → ProvisioningStep visuals → CompleteStep → dashboard
  pending >2min → degrade copy: "This usually completes within 15 minutes — we'll email your access link." keep polling at 10s (U13)
  failed  → "Signup didn't complete. Your card was not charged." + CTA "Start again" (U10)
  unknown → "This link has expired." + CTAs "Log in" / "Start a new signup — you were not charged" (U11)
```

**`useSignupWizardViewModel`** — add: `category`, `currency`, `signupRef`, resume/abandon/changePlan actions; persist wizard state (minus password) to `sessionStorage`; branch post-register on `mode` (`active` → provisioning, `checkout` → redirect). **Delete** `isFree` inference and all promo state.

**Data layer** — `ISignupRepository` adds: `getCategories(currency)`, `getStatus(ref)`, `completeSession(ref)`, `resume(token)`, `abandon(token)`, `changePlan(...)`, `submitLead(...)`; remove `validatePromo`. Endpoints added to `AUTH_ENDPOINTS.AUTH.SIGNUP`. TanStack Query keys include `language` and `currency`.

### 4.3 New locale keys (`signup.en.ts` / `signup.ar.ts`) — full copy contract

```
signup.steps.organization        "Organization"            "المؤسسة"
signup.category.title            "What type of organization are you?"   "ما نوع مؤسستك؟"
signup.category.subtitle         "We'll tailor the plans to fit."       "سنخصص الخطط لتناسبك."
signup.category.fromPrice        "from {price}/mo"          "ابتداءً من {price}/شهريًا"
signup.category.freeAvailable    "Free plan available"      "تتوفر خطة مجانية"
signup.category.notSure          "Not sure? Start with General"  "غير متأكد؟ ابدأ بالخطة العامة"
signup.plan.currencyNote         "Prices shown in {currency}"    "الأسعار معروضة بعملة {currency}"
signup.plan.custom               "Custom"                   "مخصص"
signup.plan.contactSales         "Contact Sales"            "تواصل مع المبيعات"
signup.plan.trialBadge           "14-day free trial"        "تجربة مجانية ١٤ يومًا"
signup.review.title              "Review your plan"         "راجع خطتك"
signup.review.createWorkspace    "Create your workspace"    "أنشئ مساحة عملك"
signup.review.startTrialCta      "Start free trial — continue to secure checkout"  "ابدأ التجربة المجانية — تابع إلى الدفع الآمن"
signup.review.checkoutCta        "Continue to secure checkout"  "تابع إلى الدفع الآمن"
signup.review.trialStarts        "14-day free trial — starts when you complete checkout"  "تجربة مجانية ١٤ يومًا — تبدأ عند إتمام الدفع"
signup.review.thenPrice          "Then {price}/{cycle}"     "ثم {price}/{cycle}"
signup.review.cancelAnytime      "Cancel anytime"           "يمكنك الإلغاء في أي وقت"
signup.review.reminder           "We'll remind you 3 days before any charge"  "سنذكّرك قبل ٣ أيام من أي خصم"
signup.review.promoHint          "Have a promo code? Apply it on the secure checkout page."  "لديك رمز خصم؟ يمكنك تطبيقه في صفحة الدفع الآمنة."
signup.review.paymentPageNote    ""                          "ستتم إعادة توجيهك إلى صفحة دفع آمنة (باللغة الإنجليزية)"
signup.review.editPlan           "Edit plan"                "تعديل الخطة"
signup.review.checkoutCanceled   "Checkout canceled — you can try again or change your plan."  "تم إلغاء الدفع — يمكنك المحاولة مجددًا أو تغيير الخطة."
signup.resume.title              "You have an unfinished signup"  "لديك تسجيل غير مكتمل"
signup.resume.detail             "{plan} · {workspace} · started {time}"  "{plan} · {workspace} · بدأ {time}"
signup.resume.continue           "Continue that signup"     "متابعة ذلك التسجيل"
signup.resume.startFresh         "Start fresh"              "البدء من جديد"
signup.finalize.processing       "Setting up your workspace…"  "جارٍ تجهيز مساحة عملك…"
signup.finalize.slow             "This usually completes within 15 minutes — we'll email your access link."  "يكتمل هذا عادةً خلال ١٥ دقيقة — سنرسل رابط الدخول إلى بريدك."
signup.finalize.failed           "Signup didn't complete. Your card was not charged."  "لم يكتمل التسجيل. لم يتم خصم أي مبلغ من بطاقتك."
signup.finalize.expired          "This link has expired."   "انتهت صلاحية هذا الرابط."
signup.finalize.startAgain       "Start a new signup — you were not charged"  "ابدأ تسجيلًا جديدًا — لم يتم خصم أي مبلغ"
signup.contactSales.title        "Talk to our sales team"   "تحدث مع فريق المبيعات"
signup.contactSales.success      "Thanks! We'll reply within 1 business day."  "شكرًا لك! سنرد خلال يوم عمل واحد."
signup.contactSales.fallback     "Or email us directly at {email}"  "أو راسلنا مباشرةً على {email}"
signup.workspace.subdomainHeld   "Recently started signups hold names for up to 24 hours."  "التسجيلات الحديثة تحجز الأسماء حتى ٢٤ ساعة."
```
(Plus field labels for the lead form; remove all `signup.payment.*` promo/no-card keys.)

---

## 5. PHASE 5 — Leads

**`PlatformLead`** (Entitlements; auditable, soft-delete, DSR-registered — G5):
```
Id, FullName nvarchar(200), WorkEmail nvarchar(256), Company nvarchar(200),
CompanySize int (enum: S1_10/S11_50/S51_200/S200_PLUS), Message nvarchar(2000),
InterestedEditionId NULL, InterestedCategoryId NULL, Source nvarchar(50) ("signup-wizard"),
Status int (New=1/Contacted/Qualified/Converted/Lost), ConvertedTenantId NULL,
CreatedAt / UpdatedAt / RowVersion
```
- `POST /signup/contact-sales`: 3/h/IP, 100/day global (config), `Signup.BlockDisposableEmails` applies; dedupe = same email <24h ⇒ **append** message to existing lead (newline + timestamp) and return success (U8); cap/block error response includes `salesFallbackEmail`.
- Queue lead acknowledgment (to lead, localized) + sales notification (to `SalesFallbackEmail`) via outbox.
- Admin (platform scope): permissions `entitlements.leads.view/manage`; list (filter by status/category) + detail + status transitions; **Convert to Tenant** = deep-link to the existing admin tenant-provisioning screen with query-prefilled fields; on completion set `ConvertedTenantId` + `Status=Converted`. NO notes timeline, NO analytics in v1 (R19, Arbiter-confirmed).
- Anonymize `Lost` leads >24 months (extend retention job).
- Frontend admin screens follow the existing entitlements module CRUD patterns (generic CRUD engine).

---

## 6. PHASE 6 — Testing & Acceptance

**Backend unit:** checkoutMode resolution matrix (12 editions); register branching incl. contact-sales rejection; saga compensation on Phase-2 failure; signupRef atomic single-use ×3 providers (G16); promo→Stripe mapping incl. every validation rejection; seeder invariants (12 editions, flags table §1.2, no prices on Ultimate, upsert + legacy retirement); FirstTimeOnly hash check.

**Backend integration (Stripe fixtures):** `checkout.session.completed` happy/stale-session/duplicate-delivery; `checkout.session.expired`; `customer.subscription.updated` trialing→active; `invoice.paid` idempotent-by-invoice-id + $0 trial; `invoice.payment_failed`; sweep applies a completed session with webhooks disabled; reaper never destroys when Stripe shows complete (alert instead).

**Frontend:** viewmodel branching per checkoutMode; finalize state machine (active/pending-degrade-at-2min/failed/unknown); resume prompt flows; currency picker refetch; contact-sales error fallbacks; full RTL/ar visual pass on every step.

**Manual E2E (Stripe test mode):** trial with test clock → conversion charge + our reminder email; promo code redeemed on Stripe page → discount recorded + redemption row; cancel → edit plan → new session (old expired in Dashboard); abandoned signup reaped at TTL; Arabic end-to-end incl. Arabic emails.

**Ops checklist before go-live:** Stripe Dashboard — disable Stripe receipt emails, configure trial settings; rotate + externalize ALL committed secrets in appsettings.json (G6 team flag); set `SignupSecurity:HmacKey`; configure `Signup:*` emails; register webhook endpoint + secret.

**Definition of done per the user's original 4 asks:**
1. Free flow: no promo anywhere, no payment wording, CTA "Create your workspace" (both languages). ✔ when ReviewStep free-branch ships.
2. Trials collect a card via Stripe with "free until {date}, then {price}, cancel anytime" and reminder; promo codes entered on Stripe's page only. ✔ Phases 2-4.
3. New wizard: category → plans → comparison → steps, token-based branding, ar/en + RTL, no architecture violations (views never touch data layer; all business logic backend-side via `checkoutMode`). ✔ Phase 4.
4. Localized edition names from reworked seeders; best-practice feature display; per-category: no trial on highest paid tier; consistent tier names; one contact-sales tier showing "Custom", all handled in backend. ✔ Phase 1.
