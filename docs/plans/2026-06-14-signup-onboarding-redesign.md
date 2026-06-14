# Signup & Onboarding Ground-Up Redesign — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (this session) to implement task-by-task. Use **impeccable** (`craft`/`live`/`polish`) for every UI component, with browser screenshot verification. Use the **scripe CLI** for all build/test/migration ops (never raw dotnet/pnpm).

**Goal:** Replace the broken signup flow with a world-class, fully adaptive, backend-driven onboarding: industry → themed scale → priorities that react to both, a polished plan picker, and a seeded branded welcome — then really delete the old presentation layer.

**Architecture:** Backend-first (Entitlements module owns the adaptive question graph, recommendation scorer, and seeded welcome/trust content). Frontend signup module keeps its sound domain/data layers and gets a brand-new MVVM presentation layer built with impeccable. One payload per phase; all branching evaluated client-side.

**Tech Stack:** .NET 10 (Clean Architecture, CQRS, EF Core, 3 DB providers), Next.js 16 / React 19, Tailwind, Framer Motion, next-themes, Zod, TanStack Query, Vitest, `scripe` CLI.

**Design source of truth:** [`docs/superpowers/specs/2026-06-14-signup-onboarding-redesign-design.md`](../superpowers/specs/2026-06-14-signup-onboarding-redesign-design.md). Read it before starting any task.

**Note on UI granularity:** Backend logic + pure helpers are built test-first (real Vitest/xUnit tests). UI components are specified by contract (props, states, responsive behavior, motion, acceptance criteria, impeccable rules) and verified in the browser via impeccable screenshots — JSX is crafted iteratively, not pre-written in this plan (pre-writing pixel-perfect JSX would be fiction).

---

## Phase A — Foundations

### Task A1: impeccable PRODUCT.md + DESIGN.md
**Files:** Create `SCRIPE-Frontend/PRODUCT.md`, `SCRIPE-Frontend/DESIGN.md`.
- PRODUCT.md: register = product/onboarding hybrid; who/where/why; verticals (General/ERP/Healthcare); tone.
- DESIGN.md: capture the Aurora Refined system from `@core/ui/tokens/brand` (violet/indigo/cyan, dark+light), the "Elevate" rules from spec §4, the absolute bans, motion timings, z-index scale.
- Verify: `node .claude/.../impeccable/scripts/context.mjs` no longer reports `NO_PRODUCT_MD`.
- Commit.

### Task A2: Fix i18n so raw keys can never ship
**Files:** Modify the global i18n provider (`@core/providers/i18n-provider`), `signup/locales/index.ts`, `signup/locales/signup.en.ts`, `signup/locales/signup.ar.ts`.
- Register the `signup.*` namespace into the global dictionary so `t("signup.…")` resolves.
- Dev-mode: surface missing keys (console.error / visible `⟦key⟧` marker) instead of silently returning the key.
- Fix `{x}` → `{{x}}` interpolation in all signup strings; en/ar parity.
- Add a `validate-locales` script (en/ar key + token parity) and run it.
- Test: render a component using `t("signup.discovery.seePlans")` → shows translated copy, never the raw key.
- Commit.

---

## Phase B — Backend: Adaptive engine + recommendation

### Task B1: `OnboardingAnswerOptionCondition` entity
**Files:** Create `Entitlements.Domain/Entities/OnboardingAnswerOptionCondition.cs`; modify `OnboardingAnswerOption.cs` (add `Conditions` collection + `RelevanceBoost int`); `Entitlements.Infrastructure/Persistence/Configurations/OnboardingAnswerOptionConditionConfiguration.cs`; `EntitlementsDbContext.cs` (DbSet); `IOnboardingQuestionRepository` includes.
- Fields per spec §5.2: `AnswerOptionId`, `DependsOnQuestionKey`, `MatchValues` (child rows or JSON), `MatchMode (AnyOf)`.
- xUnit test: an option with a condition is included/excluded correctly given answers.
- Commit.

### Task B2: Migration (3 providers)
- `scripe db add-migration AddOnboardingOptionConditions -m Entitlements` (SqlServer/Oracle/PostgreSql).
- `scripe db update -m Entitlements` on the dev provider; verify schema.
- Commit.

### Task B3: DTO + flow projection
**Files:** `OnboardingAnswerOptionDto.cs` (+`conditions[]`, `relevanceBoost`); `GetOnboardingFlowQueryHandler.cs` (project conditions; single query, no N+1).
- Test: flow query returns conditions for a seeded option.
- Commit.

### Task B4: Re-seed the adaptive graph
**Files:** Rewrite `OnboardingQuestionSeeder.cs` per spec §5.4 (idempotent upsert incl. conditions); map `business_type` values → `EditionCategory` slugs.
- Q1 `business_type` (general/erp/healthcare); Q2 `scale_{vertical}` ×3 (dependsOn business_type); Q3 `priorities_{vertical}` ×3 (dependsOn business_type, multi max 3, scale-conditioned options).
- en/ar for all.
- Run `scripe db seed --dev`; verify graph via the flow endpoint.
- Commit.

### Task B5: Recommendation scorer
**Files:** recommendation query/handler/endpoint (`POST /api/v1/auth/signup/recommendation`) returning `{recommendedEditionId, recommendedEditionName, tierKey, score, reasons[]}`.
- Score = w1·scaleFit + w2·priorityCoverage using seeded `SignalWeight` + edition features; `topPriority` weighted highest; honest localized reasons; FTC-safe.
- xUnit tests: healthcare+200beds+compliance → Ultra/Enterprise with compliance reason; solo+general → Free/Pro.
- Commit.

---

## Phase C — Backend: Seeded welcome / trust content

### Task C1: Entities
**Files:** `SignupWelcomeContent.cs`, `SignupTrustMark.cs`, `SignupCustomerLogo.cs` (+ EF configs, DbSets) per spec §8.
- Migration `AddSignupWelcomeContent` (3 providers) via scripe; update dev.
- Commit.

### Task C2: Seeder + governance flag
**Files:** `SignupWelcomeContentSeeder.cs`; config `Signup:TrustSignals:Mode = Seeded|Live`.
- Seed preview-representative data: headline/subcopy/cta (en/ar), `TrustedByCount=2400`, compliance marks (SOC 2, ISO 27001, GDPR, HIPAA), realistic customer names (no slop names).
- `scripe db seed --dev`; verify.
- Commit.

### Task C3: Endpoint + assets
**Files:** `GET /api/v1/auth/signup/welcome-content?lang=` query/handler/DTO; placeholder logo assets in `SCRIPE-Frontend/public/seed/logos/`.
- Test: endpoint returns localized content + marks + logos.
- Commit.

---

## Phase D — Backend: currency lock, consolidation, lead capture

### Task D1: Server-side currency lock
- Currency derived/validated server-side from billing country; client cannot override to arbitrage. Tests for override rejection. Keep geo fallback. Commit.

### Task D2: Endpoint consolidation + caching
- One `onboarding-flow`, one `recommendation`, one `welcome-content`, one `plans?category&currency&lang`, one pricing-context. Cache catalog per `{vertical|all}:{currency}:{lang}`; pricing-context 24h. Commit.

### Task D3: Contact-sales lead capture (signup-side only)
- Sanitize inputs (HtmlEncode + length caps) before HTML email; disposable-email block; pre-fill from discovery + phone. Tests. Commit.
- *(Admin-side convert saga/screens → NEXT PHASE.)*

---

## Phase E — Frontend domain/data

### Task E1: Extend entities + pure helpers (test-first)
**Files:** `OnboardingEntities.ts` (+`conditions`, `relevanceBoost`, welcome-content schema, recommendation request); Create `discovery/visibility.ts` (`getVisibleQuestions`, `getVisibleOptions`, `rankOptions`, prune-stale-answers).
- Vitest: changing scale answer re-filters/re-ranks Q3 options; hidden-question answers pruned.
- Commit.

### Task E2: Models/mappers/service/repository/DI
**Files:** `SignupModels.ts`, `SignupMapper.ts`, `ISignupService.ts`, `SignupService.ts`, `ISignupRepository.ts`, `SignupRepository.ts`, `signup` + parent `auth` `di.ts`.
- Add welcome-content + recommendation + consolidated endpoints; mappers DTO↔entity; wire DI; views/VMs never touch IApiService directly.
- Vitest for mappers. Commit.

---

## Phase F — Frontend presentation rebuild (impeccable craft)

> Each task: `impeccable craft` the component to the spec contract, verify in browser (mobile/tablet/desktop) via screenshots, ensure build green, commit. All copy localized (en/ar, RTL). All storage keys via `@core/config/storage-keys.ts`.

- **F1 SignupShell + chrome** — header (logo + sign-in), animated progress band, theme toggle, ambient background (no glow slop), footer. Phase switch (full-bleed vs card). `min-h-[100dvh]`, z-index scale.
- **F2 Welcome** — `WelcomeScreen`, `TrustRow`, `LogoMarquee` from seeded `welcome-content`. One CTA → Q1. Reduced-motion fallback.
- **F3 Discovery** — asymmetric split: `QuestionPanel`, `OptionGrid` (staggered reveal, aria-pressed, equal tiles), `ProfilePreview` (live "profile forming"), `ProgressDots`. Adaptive: live `getVisibleQuestions`/`getVisibleOptions`; changing Q1/Q2 visibly reshapes Q3; back-nav swaps Q2/Q3; prune stale answers. Mobile collapses to stacked single column.
- **F4 Plans** — `PlanGrid` (equal-height, 1/2/4 col), `PlanCard` (**single badge slot**, precedence Recommended>Popular>Best-value), `IndustrySwitch` (labeled dropdown, portal — not clipped, no tabs), `BillingCycleToggle`, `RegionLine` (no currency pill, `Intl.NumberFormat`), `FeatureComparison` (real matrix, priority rows highlighted, Enterprise=Custom). Per-card CTA by checkoutMode.
- **F5 Account** — `AccountStep` (≤3 fields, labels above), `PasswordStrengthMeter`; full control states.
- **F6 Verify** — OTP, resend cooldown, paste-friendly.
- **F7 Workspace** — subdomain live availability (debounced).
- **F8 Review + branches** — CTA/copy per checkoutMode; free=no payment language; Arabic English-payment note.
- **F9 ContactSales** — pre-filled lead + phone.
- **F10 Provisioning / Complete / Finalize / Resume** — in-page provision; Stripe return poll→activate; resume modal (resume/change-plan/fresh).
- **F11 Orchestrator + route swap** — new `SignupView` wires phases; point `app/(auth)/signup/page.tsx` at the new public API; build green.

---

## Phase G — REAL DELETE of the old presentation layer

### Task G1: Delete every old presentation file (force, real)
**Files:** Delete the entire pre-redesign `signup/src/presentation/**` set that the new build replaced (old `SignupView`, `DiscoveryStep`, `DiscoveryQuestion`, `PlanPickerStep`, `PlanCard`, `SignupStepper`, `SignupProgressBar`, `BillingCurrencyBadge`, old steps/components, old viewmodels) — anything superseded.
- Grep the whole frontend for imports of each deleted path → must be **zero** references.
- `scripe build frontend` → green.
- **End-state verification:** `git status` shows the old files as deleted; `ls` confirms they no longer exist on disk.
- Commit: `refactor(signup): remove old signup presentation layer (replaced)`.

---

## Phase H — Verification & polish

- **H1:** `scripe build all` → green (backend + frontend).
- **H2:** `scripe test backend` + `scripe test frontend` → green.
- **H3:** impeccable browser pass on mobile/tablet/desktop + reduced-motion; walk the **acceptance criteria (spec §15)** — every listed bug must be gone (industry Q1, adaptive Q3, no tabs, no currency pill, no raw keys, equal cards/single badge, seeded welcome).
- **H4:** Final code review (spec compliance + quality); commit; report.

---

## ⚠️ NEXT PHASE — DEFERRED (do NOT lose; surface to user at the end)

These are intentionally **out of this build** and must be reported to the user as "what's next":

1. **Admin UI — Onboarding questions:** CRUD screens to manage questions, options, **option conditions**, and branching (data model + most backend CRUD already exist; UI is the gap).
2. **Admin UI — Welcome/trust content:** manage welcome copy, trust marks, customer logos, `TrustedByCount`; flip `TrustSignals:Mode` Seeded→Live.
3. **Leads CRM screens:** Convert-to-Tenant dialog (edition + custom price + entitlements + payment rail), Assign-to-admin dropdown, Activity timeline.
4. **Lead/convert saga hardening (backend):** `TenantProvisioner` full saga (Create→AssignEdition w/ custom price + SkipPayment), compensation on failure, dual-gate permissions (`tenants.create` + `leads.convert`), real soft-delete for `DELETE /leads/{id}`, validate `AssignedToAdminId`.
5. **Real pricing:** hand-set EGP/SAR price points for Pro/Ultra per vertical (business input).
6. **Trust signals go-live:** replace seeded marks/logos with real, earned ones; only truthful marks in public production.
7. **Broader review the user requested:** re-review the admin pages / management screens / leads built earlier in the chat for correctness and polish.
8. **`IBillingProvider` port + Stripe adapter** (gateway-agnostic billing) per spec §6 of the prior FINAL-DESIGN, if/when Enterprise online-payment rails are needed.

---

## Execution discipline
- DRY, YAGNI, frequent commits (one per task).
- Backend logic + helpers test-first; UI verified in browser.
- All infra ops via `scripe` CLI.
- Architecture rules enforced (MVVM, Clean Architecture/CQRS/Result, repository+UoW, storage-keys, en/ar).
- After every implementation task: spec-compliance review, then code-quality review (subagent-driven-development).
