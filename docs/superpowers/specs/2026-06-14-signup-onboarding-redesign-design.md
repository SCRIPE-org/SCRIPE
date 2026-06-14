# SCRIPE Signup & Onboarding — Ground-Up Redesign (Design Spec)

> **Date:** 2026-06-14 · **Status:** Drafted, pending user sign-off (User Review Gate).
> **Author:** Claude (brainstorming + impeccable design lens).
> **Supersedes execution of:** `docs/signup-FINAL-DESIGN-2026-06-13.md` (the *intent* of that doc was correct; the shipped build diverged from it). This spec keeps the correct intent, goes deeper on adaptive intelligence, and commits a concrete world-class visual direction.
> **Companion artifacts to produce:** `SCRIPE-Frontend/PRODUCT.md` + `SCRIPE-Frontend/DESIGN.md` (impeccable register + design system).

---

## 0. Why we are redoing this

The shipped signup flow (observed live at `localhost:3000/signup`) is **not** the adaptive, intelligent, world-class flow that was agreed. Concretely, the live build shows:

| Agreed intent | What shipped (bug) | Root cause |
|---|---|---|
| Q1 = industry/vertical, asked once | Q1 = "How large is your team?" — **no industry question at all** | `OnboardingQuestionSeeder` seeds only `team_size` + `priorities`, both global, no branching |
| Plans filtered to chosen vertical, no tabs | Ugly `All / General / ERP Suite / Healthcare` tab row | Plan picker re-asks category instead of using Q1 |
| Currency auto + country-locked, **no pill** | "US $ · USD" pill still visible | Pill UI never removed |
| Fully localized | Raw key `signup.discovery.seePlans` rendered as button text | Signup locale namespace not registered into the global i18n provider; `t()` returns the key on a miss, defeating the `|| fallback` |
| Polished, equal cards | Unequal card heights; "BEST VALUE" overlaps "RECOMMENDED FOR YOU" | No equal-height grid; two badges share one corner with no slot system |

**Decision:** delete the entire signup **presentation layer** and rebuild from scratch. Keep and refine the sound domain/data layers. Fix and deepen the backend so the flow is genuinely data-driven and adaptive.

---

## 1. Locked decisions (this session)

| # | Decision | Value |
|---|---|---|
| L1 | Visual direction | **Elevate the identity** — keep SCRIPE violet/indigo brand; remove purple-glow CTAs, gradient text, glass-everywhere; premium Linear/Stripe-grade execution. Consistent with signin/forgot-password (`--sx-*`). |
| L2 | Plans category model | **Industry + elegant switch** — default to the Q1-chosen industry; a refined control (labeled dropdown / segmented) lets users peek at other industries. No ugly tab row, no "All". |
| L3 | Q2/Q3 adaptivity | **Maximum depth.** Q2 (scale) is themed per industry; Q3 (priorities) reacts to **both** Q1 (vertical) **and** Q2 (scale) — options re-filter and re-rank live when any earlier answer changes. |
| L4 | Entry | **Welcome + trust signals** — branded welcome with one CTA + seeded trust marks/logos/stats before Q1. |
| L5 | Trust/marketing data | **Backend-seeded, data-driven.** Welcome copy, "trusted by N teams" stat, customer logos, compliance marks all seeded now (test/preview-representative), replaceable by real values later. |
| L6 | Backend-first | Anything that can live in the backend lives in the backend (questions, branching, recommendation, pricing/currency, welcome content, feature comparison). Frontend is a renderer. |
| L7 | Tiers | Free / Pro / Ultra / Enterprise. Enterprise = contact-sales, no public price. |
| L8 | Currency | Auto-detected + country-locked; **no currency pill**; prices via `Intl.NumberFormat`. Optional honest "Prices in EGP · Change region" line. |

---

## 2. Scope

**Delete (rebuild from scratch, zero visual reference taken):**
`SCRIPE-Frontend/src/modules/auth/signup/src/presentation/**` — all views, components, viewmodels, the discovery components, plan picker, stepper, progress bar, badges, cards, animations.

**Keep & refine (sound layers):**
- `signup/src/domain/**` (entities, interfaces) — extend `OnboardingEntities.ts` (add option conditions; add welcome-content + recommendation request shapes).
- `signup/src/data/**` (models, mappers, `SignupService`, `SignupRepository`, interfaces) — adjust for new/optimized endpoints.
- `signup/locales/**` — rewrite content, **fix namespace registration**.

**Backend (Entitlements module — extend, don't rewrite):**
- Extend `OnboardingAnswerOption` with **option-level conditions** (new child entity + migration ×3 providers).
- Replace `OnboardingQuestionSeeder` content with the full adaptive graph (Q1 vertical → Q2 scale ×3 → Q3 priorities ×3, scale-conditioned options).
- Confirm/extend the recommendation scorer endpoint.
- Add seeded **welcome/trust content** (entities + seeder + query endpoint).
- Carry over the still-open audit fixes that touch this flow (currency server-lock, lead/convert saga, i18n interpolation) — tracked in §12.

**Explicitly out of scope for this redesign (separate follow-up the user already flagged "after"):** full admin UI to *manage* onboarding questions/trust content and leads. The data model will be admin-ready (CRUD commands largely exist); building/polishing those admin screens is the next chat phase.

---

## 3. End-to-end flow

```
WELCOME  (full-bleed, seeded trust content)
  headline + subcopy (localized, seeded)
  [ Get started → ]
  trust row: compliance marks · "trusted by N teams" · customer logos   (all seeded)
        │
        ▼
PHASE 1 · DISCOVERY  (full-bleed, asymmetric split, no progress bar)
  ┌─────────────────────────────┬──────────────────────────────────┐
  │ LEFT — the question          │ RIGHT — live "profile forming"    │
  │  Q1 vertical (single, req)   │  reflects answers as chosen:      │
  │    General / ERP / Healthcare│   "Healthcare · 200+ beds ·       │
  │  Q2 scale (themed by Q1)     │    prioritising compliance"       │
  │    beds / staff / teammates  │  previews the recommendation      │
  │  Q3 priorities (themed by    │  forming (no number yet)          │
  │    Q1 AND Q2; multi max 3 +  │                                   │
  │    "which matters most?")    │                                   │
  └─────────────────────────────┴──────────────────────────────────┘
        │ on finish → POST recommendation { vertical, scale, priorities[], topPriority }
        │           ← { recommendedEditionId, tierKey, score, reasons[] }
        ▼
PHASE 2 · PLANS  (full-bleed, progress bar visible)
  Plans for [ Healthcare ▾ ]          ← elegant switch, defaults to Q1 pick
  Monthly ⇄ Annual (save X%, from real seeded prices)
  prices in locked currency via Intl.NumberFormat — NO pill
  [ Free ][ Pro ][ Ultra ][ Enterprise ]   ← 4 EQUAL-HEIGHT cards
     ⭐ single badge slot: "Recommended — best fit for a 200-bed
        hospital that prioritises compliance"
     CTA per server checkoutMode (free / trial / checkout / contact-sales)
  [ Compare all features ▾ ] → real matrix, user's priority rows highlighted
        │
        ▼
PHASE 3 · ACCOUNT → VERIFY → WORKSPACE → REVIEW  (calm card, product-grade)
  ≤3 fields + password strength → email OTP → subdomain live-preview
  → review (CTA matches checkoutMode; free shows no payment language)
        │
        ├─ free        → provision in-page → COMPLETE
        ├─ trial/paid  → Stripe → /signup/finalize → poll → activate
        └─ enterprise  → CONTACT SALES (pre-filled lead + phone) → CRM → convert
  (+ Resume-signup modal preserved for interrupted sessions)
```

**Full step/form inventory preserved (nothing dropped):** Welcome, Discovery (Q1/Q2/Q3), Plans + feature comparison, Account, Verify (OTP), Workspace (subdomain), Review, Provisioning, Complete, Finalize (Stripe return), Contact-Sales lead, Resume modal, password-strength meter.

---

## 4. Visual design system — "Elevate" (impeccable-governed)

**Register:** product/onboarding hybrid — discovery + plans are conversion surfaces (may earn *Committed* color); account/verify/workspace are *product* task UI (stay *Restrained*).

**Identity preserved:** violet `#A855F7` (dark) / `#7C3AED` (light) + indigo + cyan, from `@core/ui/tokens/brand`. Light + dark both supported (existing toggle kept).

**What we remove (current AI-slop tells):**
- ❌ Purple **glow** box-shadows on CTAs → replace with solid accent + subtle, tinted, *non-glow* elevation shadow.
- ❌ **Gradient text** on headings (`heroText`) → solid `ink`; emphasis via weight/scale.
- ❌ **Glassmorphism as default** (`backdrop-blur` on every surface) → layered solid violet-tinted neutrals with one inset highlight; blur reserved for the sticky header only.
- ❌ Centered-everything → **asymmetric** discovery split (anti-center bias).
- ❌ Identical card grids as the only motif.

**What we commit:**
- **Color strategy:** Restrained base + Committed accent moments. Accent used for primary action, current selection, recommendation only — never decoration. Contrast verified: body ≥4.5:1, large ≥3:1 (audit the muted inks against tinted surfaces).
- **Typography:** one family, multiple weights (product register). Fixed rem scale (not fluid) for app forms; a confident — capped ≤ ~3rem — editorial scale for discovery prompts. Letter-spacing ≥ -0.04em. `text-wrap: balance` on prompts.
- **Layout:** Grid for 2D, flex for 1D. Equal-height plan cards via a shared internal row template. `min-h-[100dvh]` on full-bleed phases. Semantic z-index scale (header < sticky-progress < dropdown < modal-backdrop < modal < toast).
- **Motion (impeccable + product register):** 150–250ms, ease-out (quart/expo), state-driven. Legitimate **staggered reveal** of option grids; the recommendation "snaps into place." No bounce/elastic. **Every animation has a `prefers-reduced-motion` crossfade/instant fallback.** No orchestrated page-load on the product form steps.
- **Single badge slot:** each plan card has exactly **one** badge position (top, inline in the header row, never absolute-overlapping). Precedence: `Recommended for you` > `Most popular` > `Best value`. A card never shows two badges. **This kills the overlap bug structurally.**

**Absolute bans enforced:** no side-stripe borders, no gradient text, no default glassmorphism, no hero-metric template, no tiny uppercase tracked eyebrows on every section, no numbered section markers, no text overflow at any breakpoint.

---

## 5. The adaptive Onboarding Engine (the "super deep" requirement)

### 5.1 Current model (already in place — Entitlements module)
- `OnboardingQuestion`: `Key`, `EditionCategoryId?` (vertical scope), `QuestionType` (Single/Multi), `Min/MaxSelections`, `IsRequired`, `SortOrder`, `DependsOnQuestionKey?`, `DependsOnAnswerValue?`, bilingual `Label/Hint`, `IconKey`, `IsSystem`, `Options[]`.
- `OnboardingAnswerOption`: `Value`, bilingual `Label/Sublabel`, `IconKey`, `SortOrder`, `SignalWeight` (feeds recommendation), `IsActive`.
- Frontend already evaluates **question-level** branching (`getVisibleQuestions` honors `dependsOnQuestionKey`/`Value`).

### 5.2 The one schema gap → option-level conditions
To make **Q3 priority options change with Q2 scale** (and the user *feel* the change instantly), add option-level visibility conditions.

**New child entity `OnboardingAnswerOptionCondition`:**
```
OnboardingAnswerOptionCondition : AuditableEntity<Guid>
  AnswerOptionId        Guid     (FK → OnboardingAnswerOption)
  DependsOnQuestionKey  string   e.g. "scale_healthcare"
  MatchValues           string[] e.g. ["beds_200_plus","network"]   (stored as child rows or JSON column)
  MatchMode             enum     AnyOf (option visible if selected ∩ MatchValues ≠ ∅)
```
- An option is **visible** iff *every* attached condition matches the current answers (AND across conditions; OR within a condition's `MatchValues`). No conditions ⇒ always visible.
- **Re-ranking:** options also expose existing `SortOrder`; we add an optional per-option `RelevanceBoost` so scale-relevant priorities float up. Changing Q2 thus *re-filters and re-orders* Q3 — the visible "feel the change" effect, computed client-side from one payload.

**Migration:** `AddOnboardingOptionConditions` for SqlServer + Oracle + PostgreSql (via `scripe db add-migration`). EF config + `EntitlementsDbContext` DbSet + repository include.

### 5.3 DTO + frontend contract
- `OnboardingAnswerOptionDto` gains `conditions: [{ dependsOnQuestionKey, matchValues[], matchMode }]` and `relevanceBoost`.
- `GetOnboardingFlowQueryHandler` returns the **entire graph in one call** (questions + options + conditions), so all branching is evaluated client-side with **zero extra round-trips**.
- Frontend Zod (`OnboardingEntities.ts`): extend `OnboardingAnswerOptionSchema` with `conditions` + `relevanceBoost`. Add pure helpers `getVisibleQuestions(...)` (exists) and new `getVisibleOptions(question, answers)` + `rankOptions(...)`.

### 5.4 Seed graph (replaces the shallow `team_size` + `priorities` seed)
> All bilingual (en/ar). `business_type` answer values map 1:1 to `EditionCategory` slugs so Plans can pre-filter by vertical.

```
Q1  key=business_type        global, single, required, sort 10
      options: general | erp | healthcare   (each → EditionCategory)

Q2  key=scale_general        dependsOn business_type=general,   single, req, sort 20
      solo | 2-10 | 11-50 | 51-200 | 200+        (teammates)
    key=scale_erp            dependsOn business_type=erp,        single, req, sort 20
      lt_100 | 100_1k | 1k_5k | 5k_plus          (workforce; sublabel: sites/entities)
    key=scale_healthcare     dependsOn business_type=healthcare, single, req, sort 20
      single_clinic | beds_lt_50 | beds_50_200 | beds_200_plus | network   (capacity)

Q3  key=priorities_general   dependsOn business_type=general,   multi max 3, sort 30
    key=priorities_erp       dependsOn business_type=erp,        multi max 3, sort 30
    key=priorities_healthcare dependsOn business_type=healthcare, multi max 3, sort 30
      → each Q3 option pool is per-vertical; specific options carry CONDITIONS on the
        matching Q2 scale key so the visible list changes with scale. Examples:

      priorities_healthcare options:
        ehr_records, compliance_hipaa, scheduling, billing_claims, telehealth,
        interoperability_hl7, audit_logs,
        multi_site_mgmt   (condition: scale_healthcare ∈ {beds_200_plus, network})
        dedicated_sla     (condition: scale_healthcare ∈ {beds_50_200, beds_200_plus, network})

      priorities_erp options:
        inventory, manufacturing, procurement, financials, integrations_api,
        advanced_analytics, compliance,
        multi_entity_consolidation (condition: scale_erp ∈ {1k_5k, 5k_plus})
        dedicated_support          (condition: scale_erp ∈ {1k_5k, 5k_plus})

      priorities_general options:
        growth, automation, analytics, integrations_api, collaboration, security,
        support_sla   (condition: scale_general ∈ {large, enterprise})
        sso           (condition: scale_general ∈ {medium, large, enterprise})
```
- "Which matters most?" top-1 flag: first pick within the max-3 multi-select is the top priority (UI marks it; payload sends `topPriority`).
- Seeder stays **idempotent** (upsert by `Key` + `IsSystem`; options upserted by `Value`; conditions upserted by `(optionValue, dependsOnQuestionKey)`).

### 5.5 "Feel the change" guarantee
Because the whole graph (incl. conditions) ships in one payload and is evaluated client-side, editing Q1 or Q2 and returning to Q3 instantly recomputes the visible+ranked options — no spinner, no refetch. Going **back** and changing the vertical swaps Q2 and Q3 entirely; changing the scale reshapes Q3's option set. Answers to now-hidden options are pruned so stale selections never leak into the recommendation.

---

## 6. Recommendation engine (backend, data-driven)

- Endpoint: `POST /api/v1/auth/signup/recommendation` body `{ businessType, scaleValue, priorities[], topPriority }` → `{ recommendedEditionId, recommendedEditionName, tierKey, score, reasons[] }` (matches existing `OnboardingRecommendationSchema`).
- Scoring: `score(edition) = w1·scaleFit + w2·priorityCoverage`, using **seeded** data — `SignalWeight` per chosen option + the edition's seeded feature/limit values (seats, SSO, audit, SLA). `topPriority` weighted highest. Returns the top **self-service** edition; if the best fit is Enterprise, recommend it with reasons but keep CTA = "Contact Sales".
- `reasons[]` are honest, localized, and reference the user's own answers ("Best fit for a 200-bed hospital", "Covers HIPAA audit logs + SSO"). **FTC-safe:** never pre-select/auto-add at checkout; all tiers stay visible; no fake urgency.
- Perf: < 200ms, reads cached catalog.

---

## 7. Plans page

- **Industry switch (L2):** `Plans for [ Healthcare ▾ ]` — a refined labeled dropdown (escapes overflow via portal/`<dialog>`/popover, never clipped), defaulting to the Q1 vertical. Switching refetches that vertical's catalog. No tab row, no "All".
- **4 equal-height cards** (Free/Pro/Ultra/Enterprise) via a grid with a fixed internal row template (header / price / divider / feature list / CTA aligned across all cards). Responsive: 1-col (mobile) → 2-col (tablet) → 4-col (desktop).
- **Single badge slot** (§4) — recommendation badge wins precedence.
- **Currency (L8):** prices via `Intl.NumberFormat(locale, { style:'currency', currency })`; locked to detected billing country; **no pill**; Arabic locales get correct symbol + digits automatically. Optional one-line "Prices in EGP · Change region" (region picker, not currency picker).
- **Per-card CTA** by server `checkoutMode`: free→"Get started free"; trial→"Start 14-day trial"; checkout→"Subscribe — {price}/mo"; contact-sales→"Contact Sales".
- **Feature comparison** (`[ Compare all features ▾ ]`): real matrix from the seeded `EditionFeature` catalog, grouped rows, **user's Q3 priority rows highlighted**, Enterprise column = "Custom". (The current build never rendered the table body — this fixes it.)

---

## 8. Welcome + seeded trust content (L4/L5)

**New seeded, data-driven content** so testers see the production look now.

- **Data model (Entitlements module):**
  - `SignupWelcomeContent` (singleton-ish, bilingual): `HeadlineEn/Ar`, `SubcopyEn/Ar`, `CtaLabelEn/Ar`, `TrustedByCount` (int, e.g. 2400), `TrustedByLabelEn/Ar`.
  - `SignupTrustMark`: `Kind` (compliance | award | metric), `LabelEn/Ar`, `IconKey` or `AssetUrl`, `SortOrder`, `IsActive`.
  - `SignupCustomerLogo`: `Name`, `AssetUrl`, `SortOrder`, `IsActive`.
- **Seed (preview-representative, clearly demo):** realistic invented enterprise names (no "Acme"/"Nexus" slop — e.g. *Meridian Health Group*, *Atlas Manufacturing*, *Northwind Logistics*), placeholder logo assets in `public/seed/logos/`, compliance marks relevant to verticals (SOC 2, ISO 27001, GDPR, HIPAA), `TrustedByCount = 2400`.
- **Endpoint:** `GET /api/v1/auth/signup/welcome-content?lang=` → one payload (copy + marks + logos). Cached.
- **Governance note:** seeded marks are for **dev/test/preview** to demonstrate the production layout. A config flag (`Signup:TrustSignals:Mode = Seeded|Live`) gates them; **public production must show only truthful, earned marks** — real values replace seeds via admin/config. This keeps us honest while satisfying "show testers the production look."
- **Admin-ready:** entities modeled for future CRUD (next phase).

---

## 9. Account / Verify / Workspace / Review + branches

Product-grade, calm, every interactive control has default/hover/focus/active/disabled/loading/error; skeletons not spinners; empty/error states that teach.
- **Account:** ≤3 core fields + live password-strength meter. Inline validation, labels above inputs.
- **Verify:** email OTP, resend with cooldown, paste-friendly.
- **Workspace:** subdomain with live availability preview (debounced).
- **Review:** summary; CTA + copy match `checkoutMode` (free shows no payment language). Arabic note: "you'll be redirected to an English payment page" before Stripe.
- **Branches:** free → in-page provisioning → complete; trial/paid → Stripe → `/signup/finalize` (poll → activate); enterprise → Contact-Sales.
- **Resume modal:** preserved; offers resume / change plan / start fresh.

---

## 10. Contact-sales / leads (reconsidered)

- Contact-sales editions are **visible** in the picker but **never self-service-purchasable** (existing double-gate kept).
- `ContactSalesStep`: pre-filled from Discovery (vertical, scale, priorities) + name/email/**phone**; disposable-email block; sanitized inputs (HtmlEncode + length caps) before any HTML email.
- Lead lifecycle: `PlatformLead(New)` → Sales CRM → qualify → **Convert-to-Tenant** (edition + negotiated custom price + entitlements + payment rail) → tenant provisioned → lead `Converted`. (The convert saga + permissions + soft-delete fixes are tracked in §12; the *signup-side* lead capture is in scope here, the admin CRM screens are the next phase.)

---

## 11. Currency & i18n (concrete fixes)

- **i18n namespace registration:** register the signup locale (`signup.*`) into the global i18n provider so `t("signup.…")` resolves. Add a **dev-mode missing-key surface** (console error or visible marker) so a raw key like `signup.discovery.seePlans` can never silently ship again. Audit/replace the `t(key) || "fallback"` anti-pattern.
- **Interpolation:** fix `{x}` → `{{x}}` in all new strings; add a `validate-locales` check (en/ar parity, interpolation tokens match).
- **RTL:** arrows, `mailto`, checkmarks, dropdown direction all RTL-aware; `dir` driven by language.
- **Currency:** `Intl.NumberFormat` everywhere (kill any hardcoded `$`); thread `{ currency, locale }` into every price render.

---

## 12. Backend changes (summary, backend-first per L6)

1. **Onboarding option conditions** — new `OnboardingAnswerOptionCondition` entity + EF config + DbSet + repository include + migration ×3 providers + DTO + flow-query projection.
2. **Re-seed onboarding graph** — `OnboardingQuestionSeeder` rewritten to the §5.4 graph (idempotent), mapping `business_type` values to `EditionCategory`.
3. **Recommendation endpoint** — confirm/extend scorer (§6).
4. **Welcome/trust content** — entities + seeder + `GET welcome-content` query (§8).
5. **Currency server-lock** — currency derived/validated server-side from billing country; client cannot override to arbitrage price (carry-over audit fix).
6. **Lead/convert saga** — `TenantProvisioner` runs Create→AssignEdition(custom price, SkipPayment); compensation on failure; convert endpoint dual-gated (`tenants.create` + `leads.convert`); real soft-delete; sanitize emails. (Capture in plan; admin UI = next phase.)
7. **Secrets** — `SignupSecurity:HmacKey`, Stripe keys, `Leads:SalesNotificationEmail` from env/secret store; placeholders only in committed config.
8. **Endpoint optimization** — one `onboarding-flow` call (full graph), one `recommendation`, one `welcome-content`, one `plans?category&currency&lang`, one pricing-context (geo). Avoid N+1 in flow/catalog projections; cache catalog per `{vertical|all}:{currency}:{lang}` and pricing-context 24h.

All backend work via `scripe` CLI (migrations/build/test), Clean Architecture / CQRS / `Result<T>`, repository + UoW, soft delete, Guid IDs.

---

## 13. Frontend architecture (rebuilt presentation layer)

Strict Modular Clean Architecture / MVVM. Proposed tree (final names in the implementation plan):
```
signup/src/presentation/
  views/
    SignupView.tsx            // orchestrator (phase switch + chrome)
    SignupFinalizeView.tsx    // Stripe return
  viewmodels/
    useSignupWizardViewModel.ts
    usePlanPickerViewModel.ts
    hooks/ (otp, subdomain, provisioning, …)
  components/
    welcome/        WelcomeScreen, TrustRow, LogoMarquee
    discovery/      DiscoveryStage (split), QuestionPanel, OptionGrid, ProfilePreview, ProgressDots
    plans/          PlanGrid, PlanCard (equal-height, single badge slot), IndustrySwitch,
                    BillingCycleToggle, FeatureComparison, RegionLine
    account/        AccountStep, PasswordStrengthMeter
    verify/         VerificationStep
    workspace/      WorkspaceStep
    review/         ReviewStep
    sales/          ContactSalesStep
    provisioning/   ProvisioningStep, CompleteStep
    common/         SignupShell, ProgressBar, ThemeToggle, ResumeSignupModal
```
- Views dumb; viewmodels hold logic/state; viewmodels use repository abstractions (never `IApiService` directly).
- All storage keys via `@core/config/storage-keys.ts`.
- Theme via existing `signup-theme` hook (global next-themes); no second context.
- Both en/ar; RTL-aware.

---

## 14. Non-functional requirements

- **Responsive (explicit):**
  - *Mobile <640px:* discovery split collapses to a single stacked column (question first, profile-preview below or as a compact summary chip); plan cards 1-col; touch targets ≥44px; `min-h-[100dvh]`; no horizontal scroll at any width.
  - *Tablet 640–1024px:* discovery may keep a reduced split; plan cards 2-col.
  - *Desktop >1024px:* full asymmetric split; plan cards 4-col, equal height.
  - Test heading copy at every breakpoint — no overflow.
- **A11y:** WCAG AA contrast; keyboard nav across all steps; `aria-pressed` on option toggles; focus-visible rings; focus moved to the new step heading on transition; `prefers-reduced-motion` honored everywhere; screen-reader labels for icons.
- **Performance:** single payload per phase; cached catalog/flow; client-side branching (no refetch on answer change); images optimized; motion via transform/opacity only.
- **Security:** signupRef DB-backed single-use; currency server-locked; custom prices never public; lead inputs sanitized; secrets from env.

---

## 15. Acceptance criteria (bugs that must be gone)

1. Q1 is the **industry** question; Q2 scale + Q3 priorities are **themed and adaptive**; changing Q1/Q2 visibly changes Q3.
2. Plans show the **Q1 vertical** with an **elegant switch** — no tab row, no "All".
3. **No currency pill**; prices localized via `Intl.NumberFormat`.
4. **No raw i18n keys** anywhere (dev surfaces misses); full en/ar.
5. Plan cards are **equal height**; **one badge per card**, never overlapping.
6. Welcome shows **seeded** copy, trust marks, logos, "trusted by N teams".
7. Works flawlessly mobile/tablet/desktop; reduced-motion respected.
8. Backend-driven throughout; endpoints consolidated.

---

## 16. Open items to confirm at build time (not blocking)

- Exact EGP/SAR hand-set price points for Pro/Ultra per vertical (business call).
- Final seeded trust copy, logo names/assets, and which compliance marks to show in preview vs gate for production.
- Whether ERP needs a secondary scale sub-question (sites/entities) beyond workforce size, or whether a sublabel suffices (recommend: sublabel for v1).
