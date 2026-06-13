# Signup & Onboarding Redesign — Design Spec

- **Date:** 2026-06-13
- **Status:** Approved in brainstorm; pending written-spec review → implementation plan
- **Owner:** Seif Moustafa
- **Builds on:** the 2026-06-13 signup geo/currency/pricing work and the edge-security hardening (Cloudflare origin verification, server-side currency/price re-derivation). Those remain the security gatekeeper; nothing here weakens them.

---

## 1. Summary

Rebuild the SCRIPE self-service signup into a **world-class, dynamic, data-driven onboarding experience** with two tightly-coupled pillars:

1. **The Intelligence Engine** — a deterministic, **zero-AI** recommendation system. The visitor's industry (Q1) reshapes which follow-up questions they see (Q2…Qn), and their answers drive a transparent, rule-based plan recommendation. It is **fully data-driven**: a platform operator can add a whole new industry — its own questions, options, priorities, and plan-matching rules — **without any code change or redeploy**.
2. **The Experience** — every step of the journey redesigned to a top-tier visual and motion bar, in the **"Aurora Refined"** direction: SCRIPE's existing **violet/cyan brand identity is kept**, executed with more craft (refined depth instead of neon glow, real type hierarchy, purposeful motion). Full **dark + light** theming, full **EN/AR + RTL**, accessible.

It also fixes two visible bugs: the "BEST VALUE" / "RECOMMENDED FOR YOU" badge collision, and the `$USD` currency-badge treatment.

A new **platform-only admin area, "Onboarding & Plans,"** lets the platform owner manage questions, options, and recommendation rules, and preview the live flow. It is invisible to tenants.

### Goals
- Discovery that *feels* intelligent without AI: dynamic per-industry questions and an explainable recommendation.
- Infinite scalability: new verticals are pure data.
- The "greatest signup ever" visual/motion quality, on-brand, dark + light, bilingual, accessible.
- Server stays authoritative for currency, price, and access; recommendation is advisory only.
- A platform-only admin to manage it all, on the codebase's existing rails.

### Non-goals
- No AI/ML in the recommendation (explicitly excluded by request).
- No change to the authentication contract, Stripe checkout/webhook activation, or the resilient finalize/poll flow beyond what the new payload requires.
- No new third-party dependencies unless strictly necessary; no version bumps.
- Adding new spoken languages beyond EN/AR is out of scope now, but the data model must not block it.

---

## 2. Decisions locked (from the brainstorm)

| Decision | Choice |
|---|---|
| Engine ambition | **A — fully data-driven** (new DB tables, admin-editable, zero-redeploy new verticals). |
| Visual direction | **Aurora Refined** — keep brand violet/cyan, de-slopped execution. |
| Theming | **Dark + Light**, one token set, OS-aware toggle. |
| Journey | **Every step rebuilt** from scratch. |
| Admin | **Platform-only** "Onboarding & Plans" area. |
| Localization | EN/AR on all dynamic content + UI; full RTL; extensible to more languages. |
| Module home | **Entitlements** (no new module) — beside Editions/EditionCategory. |

---

## 3. The Intelligence Engine

### 3.1 Data model (4 new entities, Entitlements module)

All inherit the standard base (`Entity<Guid>` / auditable: `Id, CreatedAt/By, ModifiedAt/By, IsDeleted, DeletedAt/By, RowVersion`), soft-delete, and follow the EF-config + 3-provider-migration + idempotent-seeder conventions used by `Edition`/`EditionFeature`.

**OnboardingQuestion**
- `Key` (string, stable slug, unique) — natural key for seeding/upsert.
- `EditionCategoryId` (Guid?, FK → EditionCategory) — scopes the question to one industry; **null = global** (asked to everyone, e.g. team size).
- `QuestionType` (enum: `SingleSelect`, `MultiSelect`).
- `MinSelections` / `MaxSelections` (int) — for multi-select (e.g. priorities, pick up to 3).
- `IsRequired` (bool).
- `SortOrder` (int) — order within the flow.
- `DependsOnQuestionKey` (string?) + `DependsOnAnswerValue` (string?) — optional branching on a prior answer (beyond category scoping).
- `LabelEn` / `LabelAr`, `HintEn` / `HintAr` (localized prompt + subtext).
- `IconKey` (string?, Lucide name).
- `IsActive` (bool), `IsSystem` (bool — system questions protected from deletion).

**OnboardingAnswerOption**
- `OnboardingQuestionId` (Guid, FK).
- `Value` (string, stable slug, unique per question).
- `LabelEn` / `LabelAr`, `SublabelEn` / `SublabelAr`.
- `IconKey` (string?).
- `SortOrder` (int).
- `SignalWeight` (int, default 0) — optional contribution to scoring (e.g. "enterprise-scale" option nudges tier up).
- `IsActive` (bool).

**RecommendationRule**
- `Name` (string, stable key for seeding).
- `EditionCategoryId` (Guid?, FK) — scope; null = applies across categories.
- `ConditionJson` (string) — declarative match against collected answers, e.g. `{"team_size":"51-200","priorities":["compliance"]}`. Matching is exact-value / contains-for-multi; **no code execution** (safe, deterministic).
- `RecommendedTierLevel` (int?) and/or `RecommendedEditionId` (Guid?, FK → Edition) — what the rule pushes toward.
- `ScoreBonus` (int) — added to the matched edition's score.
- `ReasonEn` / `ReasonAr` (localized "why" string shown on the recommended card).
- `Priority` (int, tie-break / evaluation order), `IsActive` (bool), `IsSystem` (bool).

**SignupSessionAnswer**
- `SignupSessionRef` (string) or `SignupSessionId` (Guid) — ties to the in-flight `SignupSession`.
- `QuestionKey` (string).
- `ValueJson` (string) — single value or array (multi-select).
- `AnsweredAt` (DateTime).
- Purpose: resume across the Stripe round-trip, analytics, and enriching the existing `PlatformLead` CRM capture. **Not** used for access control or pricing.

### 3.2 Relationships
- `EditionCategory 1—* OnboardingQuestion 1—* OnboardingAnswerOption`
- `EditionCategory 1—* RecommendationRule —→ Edition`
- `SignupSession 1—* SignupSessionAnswer`

### 3.3 Runtime endpoints (public, server-authoritative)
Extend the existing public `SelfServiceSignupController` (or a dedicated `OnboardingController` under the same `auth/signup` route group). All anonymous, rate-limited like existing signup endpoints.

1. `GET /auth/signup/onboarding/flow?lang=` → **Q1**: active `EditionCategory` list (already data-driven) as the first question.
2. `GET /auth/signup/onboarding/flow?category={key}&lang=` → ordered follow-up questions + options for that category (global + category-scoped, branch-aware), localized.
3. `POST /auth/signup/onboarding/answer` → persists a `SignupSessionAnswer` (optional; for resume + analytics).
4. `GET /auth/signup/onboarding/recommendation?category=&answers=&lang=` → runs the rules engine server-side, returns the best `Edition` + **localized reasons**. This **replaces the static `GetSignupRecommendationQuery`** scorer with a rule-driven one (the old scorer's logic is migrated into seeded rules).

### 3.4 Scoring (deterministic, explainable)
```
score(edition) = base(tier-fit for answers)
               + Σ RecommendationRule.ScoreBonus  (for rules whose ConditionJson matches the answers, scoped to the chosen category)
               + Σ OnboardingAnswerOption.SignalWeight  (for chosen options)
```
Highest-scoring edition in the chosen category wins. Each matched rule contributes one localized `Reason` shown on the card. A human (or admin) can read exactly why a plan was recommended, and tune it live. Ties broken by `RecommendationRule.Priority`, then edition `TierLevel`.

### 3.5 Security
- Recommendation is **advisory** — it never sets price, currency, or access.
- Currency + price are still re-derived server-side from the edition price table (existing behavior); client-submitted currency/price/amount remain untrusted.
- `ConditionJson` is **data, not code** — evaluated by a fixed, safe matcher (equality / membership only). No expression evaluation.
- Public endpoints stay behind the existing rate limiting and the Cloudflare origin verification in Production.

### 3.6 Localization of dynamic content
- Dynamic content (questions, options, reasons) carries `*En` / `*Ar` columns — matching the established `EditionCategory.DisplayNameEn/Ar` / `Edition` convention. Resolved by the `lang` query param.
- Designed to extend: adding a third language later is an additive migration (new columns or a translations child table) — not blocked by this design.
- Static UI strings remain in the frontend `signup.en.ts` / `signup.ar.ts` registry; full RTL via `dir`.

---

## 4. The journey — every step rebuilt

Cross-cutting for all steps: dark+light, EN/AR+RTL, signature spring motion with `prefers-reduced-motion` fallback, full keyboard/ARIA/focus management, `min-h-[100dvh]` for stable mobile layout.

1. **Discover (adaptive).** Q1 (industry) is always first, pulled from the engine. Then **1–3 follow-ups chosen by the engine for that industry**; progress reflects the actual count (no fixed 3 dots). One question is **priorities**, feeding the live recommendation. Always escapable ("Skip — take me to plans"); no dead ends. Typewriter/headline motion kept but refined.
2. **Match — choose your plan (re-ranked).** Editions filtered to the chosen industry; the best-fit edition floated first with honest, localized reasons. **Badge collision fixed** ("Recommended for you" + "Best value" coexist cleanly). **Currency rendered elegantly** (no `$USD`), country-locked, server-verified. Monthly/Annual toggle with real savings; refined comparison table.
3. **Account.** Calm single-column form, label-above-input, inline validation, real password-strength feedback, trust cues at the point of hesitation.
4. **Verify.** Polished 6-digit code input (paste-aware, auto-advance), clear resend + cooldown.
5. **Workspace.** Name + subdomain with live availability and a real-time `name.admin.scripe.org` preview.
6. **Review & launch.** Confident recap (plan, cycle, price, workspace), one-tap "change plan", then provision (free) or Stripe (paid) — preserving the resilient finalize/poll flow.

### 4.1 Bug fixes (folded into step 2)
- **Badge collision** (`PlanCard.tsx:200–229`): the two absolutely-positioned badges currently both sit at `-top-3/-top-3.5`. Redesign: a single badge rail with deterministic placement (recommended pill centered above the card; edition/value badge inline within the card header or offset to a non-overlapping anchor), RTL-aware via `start`/`end`.
- **Currency badge** (`BillingCurrencyBadge.tsx:70–74`): `{symbol}{currency}` → a proper composed treatment (flag + symbol + spaced ISO code, e.g. "🇺🇸  $ · USD" rendered as discrete elements, not concatenated), tasteful in both themes.

---

## 5. Visual system — Aurora Refined

- **Brand kept:** `BRAND_TOKENS` violet (`#A855F7`) + cyan (`#22D3EE`) remain the identity. Refinement is in *execution*, not palette: replace neon outer-glows with 1px refraction edges + tinted depth shadows, introduce real type hierarchy and controlled tracking, add measured asymmetry, avoid pure black (use deep charcoal).
- **Dark + Light:** restructure `BRAND_TOKENS` into theme-aware tokens (semantic names: `surface`, `surface-raised`, `ink`, `ink-muted`, `border`, `accent`, `accent-contrast`, …) with a dark and light value set. OS-aware default + toggle. Light mode is the "Daylight" treatment.
- **Motion:** Framer Motion (already in use). Spring physics (`stiffness ~380, damping ~32` for step transitions), staggered reveals, refined typewriter, layout transitions for the adaptive question count. Calibrated for a signup: variance ~5, motion ~6–7, density ~3–4. All motion respects reduced-motion.
- **Icons:** keep **Lucide** (established standard) despite the design skill's Phosphor/Radix preference — platform consistency wins.

---

## 6. Platform-only admin — "Onboarding & Plans"

Mapped onto existing infrastructure (verified in code):

- **Home:** Entitlements module. Two admin screens — **Questions & Options** and **Recommendation Rules** — plus a **live Preview** that runs the real public flow.
- **Menu:** registered via `IModuleMenuProvider` → `MenuItemDefinition` with **`RequiresPlatformContext: true`**, so it appears only for the platform owner and **auto-hides for any tenant**. EN/AR labels, Lucide icons, sort order. Routes: `/admin/onboarding/questions`, `/admin/onboarding/rules`.
- **Permissions:** `onboarding-questions.{view,create,update,delete}` and `onboarding-rules.{view,create,update,delete}`, category **"Onboarding Management"**, seeded via the Entitlements `IModulePermissionProvider` (`PermissionDefinition` record).
- **Feature gate:** platform feature flag **`Entitlements.Onboarding.Enabled`** (`IsPlatformFeature: true`) via `IModuleFeatureProvider`; permissions carry it as `RequiredFeature`, menu items as `FeatureFlag`.
- **Defense in depth:** controllers use `[Authorize] [AdminOnly] [PermissionRequired("…")]`, **and** handlers assert platform context (`CurrentUser.TenantId == null`) — exactly how system Editions are protected today.
- **Seeding:** a startup `IHostedService` seeder (idempotent, upsert-by-stable-key) that **migrates today's hardcoded Q2/Q3 and the static `GetSignupRecommendation` scorer into seeded data**, so day-one behavior matches today but is now fully editable.

---

## 7. Architecture & file inventory (clean architecture, following existing conventions)

### Backend (Entitlements module)
- **Domain:** `Entities/OnboardingQuestion.cs`, `OnboardingAnswerOption.cs`, `RecommendationRule.cs`, `SignupSessionAnswer.cs`; repository interfaces in `Domain/Interfaces`.
- **Infrastructure:** EF configs in `Persistence/Configurations/`; repositories in `Persistence/Repositories/`; 3-provider migrations (`SqlServer`, `Oracle`, `PostgreSql`); seeders in `Persistence/Seeding/` (`OnboardingQuestionSeeder`, `OnboardingRecommendationRuleSeeder`); providers `EntitlementsPermissionProvider` (extended), `IModuleMenuProvider` impl, `IModuleFeatureProvider` impl; `IHostedService` startup seeder; DI registration in `DependencyInjection.cs`.
- **Application:** public queries (`GetOnboardingFlow`, `GetOnboardingRecommendation` — rule-driven, replacing the static scorer) + command (`SubmitOnboardingAnswer`); admin queries/commands (CRUD for questions, options, rules) with `[PermissionRequired]`; DTOs; FluentValidation validators; a deterministic `ConditionJson` matcher service.
- **Host/API:** extend public `SelfServiceSignupController` (or `OnboardingController`); new platform-only `OnboardingQuestionsController` + `OnboardingRulesController` (`[AdminOnly]` + permissions + platform assertion).

### Frontend
- **Signup module** (`src/modules/auth/signup`): rework `DiscoveryStep` + sub-components to render the **engine-driven** flow (questions/options fetched, adaptive count); move team-size/priorities out of `discoveryConstants.ts` into engine data; `PlanCard`/`BillingCurrencyBadge` redesigned (bugs fixed); theme-aware tokens; motion polish. Repository/service gain the new onboarding endpoints; mappers for the new DTOs.
- **Theming:** restructure `src/core/ui/tokens/brand.ts` into dark+light semantic tokens; add a theme provider/toggle (respect OS).
- **Admin module:** new pages under `src/app/(modules)/admin/onboarding/{questions,rules}` + an admin module (`src/modules/...`) with viewmodels/views and the generic CRUD engine; `PermissionGate`-wrapped; menu auto-populates from backend.
- **Locales:** extend `signup.en.ts`/`signup.ar.ts`; add admin locale keys.

---

## 8. Testing strategy
- **Backend unit:** `ConditionJson` matcher (match/no-match, multi-select membership, scoping); scoring determinism + tie-breaks; recommendation handler (given seeded rules → expected edition + reasons); platform-only enforcement (tenant context rejected); seeder idempotency.
- **Backend integration:** public flow endpoints (Q1 → category follow-ups → recommendation), localized output EN/AR; admin CRUD permission gating.
- **Frontend:** adaptive discovery rendering (variable question count), recommendation reasons rendering, plan badge non-overlap, currency badge formatting, theme toggle (dark/light), RTL; pure helpers (mappers, storage).
- Gate everything through `scripe check`, `scripe build backend`, `scripe build frontend`, `scripe test backend`.

---

## 9. Phasing (decomposition for implementation)

The two pillars are coupled but build in a sensible order. Each phase is independently shippable/verifiable:

1. **Phase 1 — Engine backend:** entities, migrations (3 providers), repositories, public flow + recommendation endpoints, `ConditionJson` matcher, seeders migrating current hardcoded content/scorer. Tests green. *Behavior identical to today, now data-driven.*
2. **Phase 2 — Platform admin:** permissions, feature flag, menu provider, admin controllers + CRUD, admin frontend pages + live preview. Platform-only enforced.
3. **Phase 3 — Experience/frontend:** theme-token refactor (dark+light), discovery rebuilt against the engine, plan step + bug fixes, motion polish, every step re-crafted, EN/AR+RTL, accessibility.

(Order can flex; Phase 1 must precede 2 and 3 since both consume the engine.)

---

## 10. Risks & open questions
- **Token refactor blast radius:** moving `brand.ts` to theme-aware semantic tokens touches many components. Mitigate by keeping the existing token *names* as aliases mapped to the new semantic tokens during transition.
- **Migrating the static scorer to rules** must reproduce current recommendations exactly on day one — pin with a test that compares old vs. new outputs for representative answer sets before deleting the old scorer.
- **3-provider migrations** (SqlServer/Oracle/PostgreSql) for 4 tables — must be authored and verified per provider.
- **Adaptive question count** must keep the Stripe round-trip resume working (persist `SignupSessionAnswer` + sessionStorage).
- Open: exact initial follow-up question set per seeded category (general/erp/healthcare) — to be finalized in the plan with sensible defaults migrated from today's `PRIORITIES_*` arrays.

---

## 11. Out of scope (now)
- New languages beyond EN/AR (data model stays open to them).
- AI/ML recommendation.
- Changes to Stripe catalog sync, webhook activation, or auth contract beyond the new payload fields.
- Tenant-facing onboarding configuration (this admin is platform-only).
