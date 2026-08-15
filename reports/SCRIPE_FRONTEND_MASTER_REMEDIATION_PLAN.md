# SCRIPE-Frontend — Master Remediation Plan

**Status:** Execution contract. Binding on every builder agent for the duration of the plan.
**Design authority:** `DESIGN_BAR.md` (the ten laws, the token names, the composition recipes). Where this plan and the design bar disagree, the design bar wins and this plan is corrected.
**Scope:** `src/**` except `src/modules/shared/auth/**` and `src/app/(auth)/**` — **frozen by product-owner order.** Do not read, do not edit, do not cite. (R15.)
**Input:** a ten-cluster audit of 742 surfaces, decomposed into 78 work packages.
**Shape:** 15 waves, W0 → W14. Each wave is 3–6 packages that run **in parallel**, with **strictly disjoint file ownership**, and each wave is independently shippable and gate-green.

### Path aliases used throughout

`.../` elides `src/presentation`.

| Alias | Expands to |
|---|---|
| `$CORE` | `src/core` |
| `$APP` | `src/app` |
| `$ENT` | `src/modules/billing/entitlements` |
| `$ID` | `src/modules/admin/identity` |
| `$CUS` | `src/modules/admin/customization` |
| `$COMP` | `src/modules/admin/compliance` |
| `$INT` | `src/modules/admin/integrations` |
| `$COMM` | `src/modules/admin/communication` |
| `$ECO` | `src/modules/admin/ecosystem` |
| `$MON` | `src/modules/analytics/monitoring` |
| `$MKT` | `src/modules/marketplace/marketplace` |
| `$PLG` | `src/modules/plugins/plugins` |
| `$HOME` | `src/modules/shared/home/presentation` |
| `$PROF` | `src/modules/shared/profile/core/src/presentation` |
| `$DOCS` | `src/modules/shared/docs/src/presentation` |

### Two conventions this plan invents, both landed in W0-1

1. **Locale shards.** A module locale is no longer one file. `<module>/locales/index.ts` becomes a barrel that deep-merges `./shards/<PACKAGE-ID>.ts`, one shard per work package that adds copy. Each shard exports `{ en, ar }`. **A package owns exactly its own shard and never opens a barrel.** Without this, twelve packages that touch `$ENT/subscriptions` cannot run in parallel at all — they all write one file.
2. **`// COLOUR EXCEPTION`.** Exactly one file in `src/**` is permitted to carry a hex literal: `$CORE/ui/brand-icons.tsx`, where third-party marks (Stripe, Google, Microsoft, Okta, Visa…) legitimately have fixed brand colour. It carries the marker comment. Everywhere else, `rg -n "#[0-9a-fA-F]{6}" src` is a hard zero.

---

## 1. HONEST SCORECARD

**742 surfaces audited across 742 files in 10 clusters. 78 work packages.**

### By verdict

| Verdict | Files | Share |
|---|---:|---:|
| **meet-bar** | 74 | 10.0% |
| **needs-work** | 358 | 48.2% |
| **bad** | 310 | 41.8% |
| **Total** | **742** | 100% |

### By kind

| Kind | Files | meet-bar | needs-work | bad |
|---|---:|---:|---:|---:|
| Route files (`$APP/**`) | 137 | 6 | 74 | 57 |
| Views (`.../views/*.tsx`) | 118 | 4 | 51 | 63 |
| Components & panels | 286 | 28 | 143 | 115 |
| Dialogs, sheets & overlays | 61 | 5 | 31 | 25 |
| Tables, lists & data grids | 25 | 2 | 12 | 11 |
| Charts & visualisations | 19 | 3 | 9 | 7 |
| Forms & field editors | 34 | 1 | 15 | 18 |
| Viewmodels | 12 | 0 | 5 | 7 |
| Locale packs & shards | 33 | 21 | 8 | 4 |
| Stylesheets, token & config files | 17 | 4 | 10 | 3 |
| **Total** | **742** | **74** | **358** | **310** |

### By cluster

| Cluster | Files | meet-bar | needs-work | bad |
|---|---:|---:|---:|---:|
| billing-entitlements-core | 79 | 4 | 41 | 34 |
| billing-entitlements-commerce | 61 | 3 | 29 | 29 |
| billing-entitlements-tail | 32 | 1 | 17 | 14 |
| admin-identity | 91 | 14 | 44 | 33 |
| admin-customization | 54 | 1 | 25 | 28 |
| admin-rest | 69 | 5 | 38 | 26 |
| shared-docs | 54 | 2 | 23 | 29 |
| app-routes | 137 | 6 | 74 | 57 |
| modules-tail | 86 | 12 | 33 | 41 |
| core-leftovers | 79 | 26 | 34 | 19 |
| **Total** | **742** | **74** | **358** | **310** |

### Aggregates

| Measure | Count | Per file |
|---|---:|---:|
| Hardcoded colours (hex, `rgb()`/`hsl()` literals, Tailwind palette families, retired shadcn tokens) | **5,707** | 7.7 |
| Hardcoded English strings in a bilingual product | **3,811** | 5.1 |
| Idle animations (`animate-pulse` / `spin` / `bounce` / `ping` / `infinite` keyframes outside a real loader) | **273** | — |
| Hand-rolled primitives (headers, tables, dialogs, skeletons, empty states, selects, inputs) | **459** | — |

### Defects

| Severity | Count |
|---|---:|
| **blocker** | 203 |
| **major** | 278 |
| **minor** | 51 |
| **Total** | **532** |

### The plain statement

One file in ten meets the bar this product published for itself. Four in ten are bad — not "needs a pass", but wrong in ways a user can see: provider tiles that render with zero padding because `p-4.5` is not a Tailwind class; a hub landing page whose ink is white-alpha and therefore invisible in light theme; a commercial stylesheet with 3,504 lines and no light theme at all; an admin who is told their tenant has no permissions when the API is simply down; a "Pay Now" button on a tenant-facing invoice page whose `onClick` body is empty; six invented customer testimonials presented as real social proof on a live commercial page; a one-time plaintext API key rendered in a raw `<input>`; a backup-codes modal with no focus trap and no Escape. There are 203 blockers across 742 files — one every 3.7 files. The design system exists, is measured, and is correct: `$CORE/ui/page-header.tsx` has **zero** consumers, `$CORE/ui/skeleton.tsx` is bypassed in 41 files, `$CORE/ui/loading-spinner.tsx` in 101. This is not a design problem. It is 78 surfaces that were each built as if they were the first, and the cost of that is 5,707 colour decisions taken by hand instead of once.

---

## 2. SYSTEMIC DEFECTS — fix once, not 200 times

Eighteen defects account for the overwhelming majority of the 532. **S1–S11 have a single root file and become Waves 0–2.** S12–S18 have no single root component — they are contracts; each is enforced by a wave gate and its one structural fix is scheduled at the named package. Nothing per-module starts before S1–S11 are landed, because every module package would otherwise re-solve them locally and the count would go up, not down.

---

### S1 — `PageHeader` has zero consumers

**Root:** `$CORE/ui/page-header.tsx` (+ `$CORE/crud/components/generic-crud-view.tsx` L714-724, where the *engine itself* hand-rolls one).
**Wrong:** every page cuts its own header: an `h1` at `text-2xl`/`text-3xl` — louder than the system's own h1 at `text-xl` (`page-header.tsx` L94) — plus a bespoke icon tile, a bespoke description, a bespoke action row. Both grep hits for `PageHeader` in `src/` are module-local re-implementations (`TenantSettingsView.tsx` L95, `FeatureDefinitionPageHeader.tsx`). The component owns the 48px accent icon tile, the h1, the `max-w-[80ch]` description, the `ms-auto` action slot, the ruled meta strip and the tab slot; none of that is being reused.
**Single fix:** make `GenericCrudView` the first adopter (**W0-4**). Every hand-rolled header downstream then becomes a *delete*, not a design decision.
**Stops being broken:** ~120 CRUD surfaces immediately, plus ~118 files whose hand-cut h1 becomes a deletion instead of a redesign.

### S2 — the CRUD engine ships three defects into every list, create, edit and view surface

**Root:** `$CORE/crud/components/generic-crud-view.tsx`.
**Wrong:** L714-724 hand-rolls the page header at `text-2xl`; L791 puts `className="gradient-primary"` on the primary Add CTA (a raw gradient on the one button whose variant *is* the primary treatment); L848/L871 pass `description={\`Add a new ${title.toLowerCase()} below.\`}` — hardcoded, uninflected English composed at runtime, in a product that ships Arabic.
**Single fix:** three edits in one file (**W0-4**).
**Stops being broken:** every CRUD route in the product — ~120 surfaces — none of which need to be visited to be fixed.

### S3 — `SelectStyle` has 26 values, 25 of which are invented design systems

**Root:** `$CORE/crud/components/generic-select-base.tsx` — a 464-line `switch` in `getGenericSelectStyles`.
**Wrong:** 26 "designs" (glass, neon, cyberpunk, phoenix, aurora, retro…) each re-cutting colour, radius, shadow and motion off the ladder. The value is **persisted in user settings**, so it is not dead code — it is 26 live skins.
**Single fix:** one token skin, collapse the union to `"default"`, and ship `migrateStoredSettings` normalising all 26 stored values in the *same commit* (**W1-1**, R1).
**Stops being broken:** every `<GenericSelect>` call site in the product plus the settings surface; deletes 26 off-ladder skins from one file.

### S4 — there is no shared "label → value" row, so 30 files invented one

**Root:** absence. The closest thing is `$ENT/subscriptions/.../subscription-detail/InfoRow.tsx`, which is module-private.
**Wrong:** `InfoRow`, `MetaRow`, `DetailRow`, anonymous `<div className="flex justify-between">` — re-cut in `ReportMetadataGrid.tsx`, `OAuthAppMetadataCard.tsx`, `DsrDetailInfo.tsx`, `DsrDetailMetadata.tsx`, the platform-stripe cards, `PlanDetailsCard.tsx`, `StripeCard.tsx`, `BillingCard.tsx` and ~20 more, each with different ink, different alignment, and money without `tabular-nums`.
**Single fix:** one `$CORE/ui/detail-row.tsx` exporting `DetailRow` (label `text-nx-ink-3`, value `text-nx-ink` + `tabular-nums`, `text-start`/`text-end` logical, optional `copyable`) — **W0-3**.
**Stops being broken:** ~30 files, and the label/value rhythm stops differing between two cards on the same screen.

### S5 — third-party brand hex is smeared across modules

**Root:** absence of a brand-marks module.
**Wrong:** `#635bff` / `#80e9ff` / `#5851ea` (Stripe) at 14 sites in `$ENT/platform-stripe`; `IdentityProviderFormSections.tsx` L552-566 mixes legitimate third-party marks with **four Scripe brand hexes** (`#A855F7`, `#7C3AED`, `#4F46E5`) — the product accent is workspace-owned `--nx-accent` and must never be a fixed violet; `subscription-detail/BillingCard.tsx` L89-97 carries three card-brand hexes plus a ✋ emoji.
**Single fix:** one `$CORE/ui/brand-icons.tsx`, marked `// COLOUR EXCEPTION`, exporting `IDP_BRAND_MARKS`, `StripeMark` and `CardBrandMark` (**W0-3**). The four Scripe entries are **deleted**, not moved.
**Stops being broken:** ~12 files — and more importantly it makes `rg -n "#[0-9a-fA-F]{6}" src` a hard-zero gate for the remaining 741.

### S6 — placeholders breathe and glyphs spin at rest

**Root:** `$CORE/ui/skeleton.tsx` L50, `$CORE/ui/loading-spinner.tsx`, `$CORE/ui/section-state.tsx` L18-21 — all three already solve this and are simply not imported.
**Wrong:** `animate-pulse` in **41 files** outside `skeleton.tsx`; `animate-spin` in **101 files** outside `loading-spinner.tsx`; `animate-bounce`/`animate-ping` in 4 more; 13 `infinite` keyframe animations in `commercial.css`; three mesh keyframes injected as a `<style>` block on `/hub`; a `Loader2 animate-spin` baked into a *status badge*. A placeholder is the absence of data; absence does not breathe.
**Single fix:** no new primitive — an enforced import plus the `SectionState` recipe, gated per wave with `rg -n "animate-(pulse|bounce|ping|spin)"` → 0.
**Stops being broken:** 142 files, 273 idle animations.

### S7 — every failure path in core is untranslated and hand-cut

**Root:** `$CORE/ui/module-error-boundary.tsx` L70-103 — a **class** component, so it cannot call `useI18n`, so its four strings are hardcoded English, and its `moduleName` prop is a raw English display string.
**Wrong:** the crash heading a user sees in Arabic reads `Admin Management`. `$CORE/ui/error-boundary.tsx` and `$CORE/components/ComingSoonView.tsx` repeat the pattern.
**Single fix:** extract `ModuleErrorFallback({ moduleName, error, onRetry })` as a **function** component that calls `useI18n` and resolves `moduleName` as a **dot-key** through `t()`; the class renders it (**W0-2**). This is the contract W12-4's six new `error.tsx` files and all 126 route wrappers in W13/W14 compose against.
**Stops being broken:** 126 routes + 6 new boundaries.

### S8 — there is no per-package locale ownership

**Root:** `$CORE/locales/module-registry.ts` + every `<module>/locales/index.ts`.
**Wrong:** one locale file per module, and up to five packages per module. `$ENT/subscriptions` is touched by three packages, `$CUS/branding` by five, `$ID/tenants` by three. Parallel execution is impossible: every package writing a key writes the same file. Separately, core copy has nowhere to live — `$CORE/locales/en.ts` is a single flat file and nine core packages need to add to it.
**Single fix:** the shard convention plus a pre-declared core pack registry, both in **W0-1**. `packs/index.ts` imports all nine core packs up front; every module barrel imports every downstream shard as a typed empty stub. **No package after W0-1 ever edits a barrel or an index.**
**Stops being broken:** this unblocks *all fifteen waves*. Without it the plan does not run.

### S9 — the frozen `--sx-*` sign-in vault palette is being used as product chrome, and re-cut as hex when a token is missing

**Root:** `$CORE/ui/layout/common/theme-switcher.tsx` L62-64 — it imports `useSignupTheme` and paints `tokens.surfaceRaised` / `tokens.borderCard` / `tokens.inkMuted` into the **product topbar**.
**Wrong:** `--sx-*` is the frozen signup/sign-in vault surface (`globals.css` L177-215). A past prefix collision already silently recoloured the sign-in page once. The leak now runs both ways: `SubscriptionStatusBox.tsx` and `ChangePlanDialog.tsx` paint vault tokens into billing chrome; `SSOButtonPreview.tsx` re-implements the vault palette **by hand in 46 raw literals**; `LoginPreviewShell.tsx` writes the vault tokens as hex *fallbacks* (`var(--sx-surface, #131316)`), which is a second, unmeasured source of truth.
**Single fix:** `theme-switcher` moves to `useTheme()` from next-themes and nx tokens (**W1-4**); the standing rule is then enforced by grep — **`--sx-*` may be referenced inside the frozen tree, never redefined, never given a hex fallback, never read from product chrome. If no nx token fits, escalate; do not write a literal** (DESIGN_BAR §0 correction; R15).
**Stops being broken:** 5 files directly, and the frozen-surface boundary stops eroding.

### S10 — CSS custom properties that were never declared

**Root:** `$DOCS/styles/docs.css` and `$DOCS/styles/commercial.css`.
**Wrong:** six variables are used across the 13 interactive doc widgets and **declared nowhere**: `--bg-primary`, `--bg-secondary`, `--bg-tertiary`, `--text-primary`, `--text-secondary`, `--text-tertiary`. They resolve to nothing, so `CliCommandInput`, `ConfigBuilder`, `PipelineSimulator`, `LifecycleTracer`, `InteractiveDiagram`, `FileExplorer` and `InteractiveTerminal` render on transparent surfaces with inherited ink **today, in production**. Separately, `CommercialSidebar`'s ten `categoryColors` point at `--commercial-accent-*` vars that are also never defined, so `--cat-accent` and `--item-accent` are unset on every category button and the entire colour-coded sidebar affordance is dead.
**Single fix:** one remap table (`--bg-*` → `--nx-ground/surface/raised`, `--text-*` → `--nx-ink/-2/-3`) applied at the stylesheet `:root`, then the call sites. `docs.css` lands in **W2-4**; `commercial.css` in W10-6 (values) and W12-1 (names + the sidebar).
**Stops being broken:** 20 files.

### S11 — whole surfaces exist only in dark theme

**Root:** `$DOCS/styles/commercial.css` (3,504 lines, **zero** light-theme overrides, no `prefers-color-scheme`, no `:root:not(.dark)`) and `$HOME/views/WorkspaceHubView.tsx` (94 raw colour values in inline styles).
**Wrong:** `HubTopBar` pins the notification-dot ring to `#0A0E1A`, so it draws a dark halo on any other ground; every ink value on `/hub` is a white-alpha that **inverts to invisible in light theme**. `(hub)/hub/page.tsx` forces a three-stop hex gradient as an inline style — a dark canvas that overrides the user's theme choice outright. These surfaces have never been rendered in light theme.
**Single fix:** no new primitive — the ladder already flips itself (`--nx-hover` is a `color-mix` off `--nx-ink`; every surface and ink token has a `:root:not(.dark)` twin). **Replacing the raw values with nx tokens *is* the light-theme fix.** The gate is procedural: screenshot every touched route in dark **and** light, EN **and** AR.
**Stops being broken:** 2 clusters, ~20 files, and one entire theme.

---

The remaining seven are contracts, not components. Each is graded by grep at every wave gate.

| # | Contract | Where it bites hardest | The one structural fix | Files |
|---|---|---|---|---:|
| **S12** | **Overlays are hand-built.** `$CORE/ui/dialog.tsx` L18-28 already exports the entire overlay language (`overlayScrimClasses`, `modalSurfaceClasses`, `overlayHeaderClasses`, `overlayFooterClasses`, `overlayCloseButtonClasses`) so Dialog/AlertDialog/Sheet cannot drift. It is bypassed anyway. | `BackupCodesDialog` (`fixed inset-0 z-50`, no focus trap, no Escape, no `aria-modal`, a `✕` text node as the close control), `DocsSearch` (no `role="dialog"`, no focus restore, `<div onClick>` result rows), `PublishBar`'s dropdown, `GatewaySelectionDialog` (no `DialogTitle` → no accessible name) | Compose. No new code. W9-5, W11-5, W5-6, W6-2. | ~14 |
| **S13** | **Hand-built `<table>` markup.** `$CORE/ui/table.tsx` already has `sticky`, `sortable`, `selected`, `clickable`, `variant="numeric"`, `[data-table-style]` skins and settings-driven density as props. | `widgets.tsx`, `HealthTab`, `ApiKeyActivityLog`, both editions pricing grids, and 5 more in `$DOCS` | Compose, and **delete the now-dangling `.docs-api-table` / `.docs-matrix-table` / `.docs-schema-*` skins** rather than orphaning them. W3-2, W4-6, W5-4, W8-2, W12-2. R10. | 25 |
| **S14** | **Direction is physical.** `ml-` 92 · `mr-` 123 · `pl-` 48 · `pr-` 29 · `text-left` 33 · `text-right` 67, plus `space-x-`, `border-l/r`, `left-/right-`. | credential fields: `TenantPaymentGatewaysView` pads the secret key `pr-10` and pins the show/hide eye at `right-0`, so **in Arabic the eye button sits on top of the credential being typed**; `CreateTenantStep2`'s Mail glyph at `left-3` overlaps the typed email | The substitution table (DESIGN_BAR §7.1) plus the three sanctioned exceptions (§7.2). Every wave gate greps it. | ~200 |
| **S15** | **Class names that do not exist, or that Tailwind cannot see.** Two families: (a) invented steps — `h-4.5`, `w-4.5`, `p-4.5`, `ml-10.5`, `py-4.5`, `ring-dashed` — which emit **nothing**; (b) class names assembled at runtime — `bg-${x}`, `text-${x}`, `accent.replace("text-","border-")`, `.split(" ")[1]` — which Tailwind never emits because it only scans literal text (`page-header.tsx` L30-41). | `WellKnownProviderGallery` L526: every provider tile currently renders with **zero padding**. 23 icons across the billing cluster silently render at lucide's intrinsic 24px instead of 18px. The leads kanban column headers render **unstyled** because their border colour is derived by string surgery at runtime. | Literal classes only. This defect is invisible in code review — **only the grep finds it**, so the grep is in every wave gate and in the done-criteria. | ~30 |
| **S16** | **`$APP` has no error, loading or not-found boundaries.** `find src/app -name error.tsx` returns **nothing**. | 126 routes with no segment error UI; `global-error.tsx` renders its own `<html>` **without the `.dark` class**, so a dark-theme user hitting a fatal error gets a white flash; `(modules)/loading.tsx` is 56 lines of hand-built skeleton with 17 legacy tokens and an unmeasured `opacity-35` veil | W12-4 creates them on `ErrorMessage`/`Skeleton`/`SectionState`; the **contract** they compose (the boundary's `t()` and dot-key `moduleName`) is set in **W0-2**. | 126 |
| **S17** | **`\| SCRIPE` is typed 126 times.** `$APP/layout.tsx` sets `metadata.title` to the bare string `"SCRIPE"`, so every route appends the suffix by hand — including two `\| Scripe` mis-casings in `user-groups`. | 16 further route titles leak PascalCase and camelCase identifiers straight into the browser tab (`"StaffMembers \| SCRIPE"`, `"Manage partyOrganizations"`) | `{ default: "SCRIPE", template: "%s \| SCRIPE" }` once (W12-5) **and** strip the suffixes (W13/W14) **in the same release train** — R7. | 126 |
| **S18** | **Viewmodels expose no `error`, so the error branch is unwritable and a failed fetch renders the *empty* state.** | The product tells a tenant it has **no subscription**, an admin their tenant has **no permissions**, a user they have **no plan** — when the API is simply down. `useAnalyticsViewModel` has no error field at all; `useOverridesViewModel` has one the view ignores; same for `usePermissionsViewModel`, `useTemplateFormViewModel`, `useConnectViewModel`, `useTenantGatewaysViewModel`, `useOAuthAppsViewModel`, `useIdentityProvidersViewModel`, `useTenantFeatureDefinitionsViewModel`. | `{ error, refetch }` on every viewmodel and an `<ErrorMessage>` branch **ahead of** the empty branch. Each viewmodel is named in **exactly one** package's file list — R14. | ~12 modules / ~40 views |

---

## 3. THE WAVE PLAN — Waves 0 through 4

### Ordering rules — verified, not asserted

1. **Systemic and primitive fixes first.** Waves 0–2 contain S1–S11. No module package runs before the primitive it is supposed to compose exists and is correct. The only exceptions are three module packages scheduled early *because they are producers*: W0-3 (produces `DetailRow` + `brand-icons`), W2-3 (first six-header `PageHeader` adopter, proving W0-4), W3-3 (produces the shared `MatrixCell` that W9-2 imports).
2. **Deepest-shared before modules; modules before routes.** `$CORE` is Waves 0–2. Modules are Waves 2–11. `$APP` is Waves 12–14. The only `$APP` work before Wave 12 is none.
3. **3–6 packages per wave, all runnable in parallel.** Waves 0/1/2 carry 4; Wave 3 carries 3; Wave 4 onward carry 5–6.
4. **Strictly disjoint file ownership inside a wave.** **I verified this by expanding every glob in every package's `Owns` cell to a literal file list and intersecting the lists pairwise within each wave. For Waves 0, 1, 2, 3 and 4 the pairwise intersection is empty in every case.** The three near-collisions that forced a design decision are called out explicitly in the prose under each wave: `$CORE/locales/packs/errors.ts` and `packs/crud.ts` (W0-1 does **not** stub them — their owners create them), `$ENT/platform-stripe/locales/**` (W0-1 does **not** convert that barrel — W0-3 does), and `$ENT/editions/.../views/EditionComparisonView.tsx` (owned by W3-3, excluded from W8-2's `views/**` glob).
5. **Each wave independently shippable and gate-green.** Every wave ends with `scripe gate <wave paths>` at exit 0, the wave's verify block at zero, and EN/AR key parity across every shard the wave added.
6. **78 packages, all accounted for.** Waves 0–3 carry 15; Waves 4–14 carry 63.

---

### WAVE 0 — Primitives, contracts and the parallelism unlock (4 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W0-1** | core-leftovers WP1 | **DELETE** `$CORE/ui/layout/shared/{nav-renderer,sidebar,header,footer,command-palette,logout-button,user-card}.tsx`, `$CORE/ui/{sidebar,carousel,aspect-ratio}.tsx`, `$CORE/ui/layout/footer.tsx`; **REWRITE** `$CORE/ui/layout/shared/index.ts`, `$CORE/locales/{en.ts,ar.ts}`, `$CORE/locales/module-registry.ts`; **NEW** `$CORE/locales/packs/index.ts` + stubs `packs/{nav,shell,editor-toolbar,editor-blocks,chrome,select}.ts`; **NEW** shard barrels + empty typed shard stubs for every `<module>/locales/index.ts` under `src/modules/**` **except `$ENT/platform-stripe`** |
| **W0-2** | core-leftovers WP5 | `$CORE/ui/module-error-boundary.tsx`, `$CORE/ui/error-boundary.tsx`, `$CORE/components/{ComingSoonView,PaymentWallDialog,GracePeriodBanner}.tsx`, `$CORE/plugins/plugin-sdk/PluginFrame.tsx`, `$CORE/plugins/tier1/ModuleFederationLoader.tsx`, **NEW** `$CORE/locales/packs/errors.ts` |
| **W0-3** | commerce WP1 | **NEW** `$CORE/ui/brand-icons.tsx`, **NEW** `$CORE/ui/detail-row.tsx`; `$ENT/platform-stripe/.../views/PlatformStripeDashboardView.tsx`, `components/{AccountHeroCard,BalanceCards,ConnectSummaryCard,TransactionsCard,PayoutsCard,QuickLinksCard}.tsx`, `components/utils.ts`, `$ENT/platform-stripe/locales/{index.ts,platform-stripe.en.ts,platform-stripe.ar.ts,shards/W0-3.ts}` |
| **W0-4** | core-leftovers WP8 | `$CORE/crud/components/{generic-crud-view,generic-table,generic-modal,generic-tree-view,generic-chart}.tsx`, **NEW** `$CORE/locales/packs/crud.ts` |

**Disjointness.** W0-1 owns `$CORE/ui/layout/**` and `$CORE/locales/**` *minus* `packs/errors.ts` (W0-2) and `packs/crud.ts` (W0-4), and *minus* the `$ENT/platform-stripe` barrel (W0-3). W0-2 owns `$CORE/ui/*-boundary.tsx`, `$CORE/components/**`, `$CORE/plugins/**`. W0-3 owns two brand-new `$CORE/ui/*` files nobody else names, plus one module. W0-4 owns `$CORE/crud/components/**` *minus* `generic-select*.tsx` (W1-1, next wave). Pairwise intersection: empty.

**W0-1 — this is the package that makes the other 77 possible.** Deletion first: all twelve listed component files have **zero importers outside their own barrel** — `rg -n 'layout/shared"' src` returns nothing, and `@core/ui/sidebar`, `@core/ui/carousel`, `AspectRatio` and `layout/footer` have no consumers. **The two live members of `layout/shared` are `nav-icons.tsx` (imported by `nexus/_parts/topbar-parts.tsx`) and `tenant-context-banner.tsx` — do not delete them, and do not edit `tenant-context-banner.tsx`, which W1-4 owns.** Re-grep the barrel *after* deletion (R12). Then the registry: `packs/index.ts` **eagerly imports all nine pack modules by name**, and every module barrel **eagerly imports every downstream shard as a typed empty stub** (`export const en = {} as const; export const ar = {} as const;`). This is the whole point — a later package fills its shard and never opens a barrel, so a wave's locale writes are as disjoint as its component writes. Shard files are named for their package (`shards/W6-2.ts`). Do **not** invent a glob-based loader: Tailwind and the bundler both need literal, statically analysable imports, and `module-registry.ts` merges eagerly at import time so there is zero flash on first render (`i18n-provider.tsx` L91-98 `deepMerge`).

**W0-2 — the boundary contract every route in Waves 12–14 composes.** Extract `$CORE/ui/module-error-boundary.tsx` L70-103 into a function component `ModuleErrorFallback({ moduleName, error, onRetry })` that calls `useI18n` and renders `<ErrorMessage message={t("errors.module.description", { module: t(moduleName) })} onRetry={onRetry} />` plus a Home `<Button>`; the class simply renders it. **`moduleName` is redefined as a dot-key** (`identity.admins`), not a display string — that is the contract W12-4 and all 126 route wrappers depend on, and it is why W13/W14's uniform contract can say "a raw English display string would leak straight back into the crash heading". `ComingSoonView` gets `EmptyState` + a real action slot. **`PluginFrame.tsx` is security-sensitive (R3): the `postMessage` origin checks are a security boundary — change labels, tokens and a11y wiring only, add no logging near the bridge, and do not touch the origin comparison.**

**W0-3 — two shared exports, proved out on one module.** `brand-icons.tsx` is the **only** file in `src/**` permitted to carry hex; it opens with `// COLOUR EXCEPTION` and a one-line justification. It exports `IDP_BRAND_MARKS` (consumed by W4-1), `StripeMark` (this package) and `CardBrandMark` (W5-2). **The four Scripe entries from `IdentityProviderFormSections.tsx` L552-566 — `#A855F7`, `#7C3AED`, `#4F46E5` — are deleted, not migrated: the product accent is workspace-owned `--nx-accent` and is never a fixed violet.** `detail-row.tsx` exports `DetailRow` (label `text-nx-ink-3`, value `text-nx-ink` with `tabular-nums`, logical `text-start`/`text-end`, optional `copyable` wired to `t("common.copy")`); W5-2 deletes the local `InfoRow` and adopts it. Then platform-stripe itself: 14 hex sites → `text-nx-accent` / `bg-nx-accent-wash` or **no colour at all** where the glyph is decorative; L32-37 `animate-spin` → `<LoadingSpinner/>`; L41-55 → `<ErrorMessage message={t("entitlements.platformStripe.errorDescription")} onRetry={refetch}/>`; the KPI cards → `<StatCard>`; the section bodies → `<SectionState>`. **W0-3 converts its own locale barrel to a shard barrel — W0-1 skips `$ENT/platform-stripe` for exactly this reason.**

**W0-4 — the engine.** Delete the hand-rolled header at L714-723 and render `<PageHeader icon={getPageIcon()} title={title} description={subtitle} actions={…}/>`, moving the L724-802 action cluster into the `actions` slot. **This gives `PageHeader` its first real adopter and takes `text-2xl` out of the engine.** Delete `className="gradient-primary"` at L791 — the primary variant *is* the primary treatment. Replace `description={\`Add a new ${title.toLowerCase()} below.\`}` at L848/L871 with `t("crud.modal.createDescription", { entity })` from the new `packs/crud.ts`. `generic-tree-view.tsx` gets logical properties for its indent rail. **Do not touch `FieldConfig.name` anywhere — it is the API payload key (R2), and this file is upstream of ~93 forms. After the change, actually submit a create AND an edit through `GenericModal`/`GenericForm` before the gate.**

**Wave 0 verify:**
```
rg --files src/core/ui/layout/shared | wc -l                                        → 3
rg -n 'layout/shared"|@core/ui/sidebar|@core/ui/carousel|AspectRatio' src           → 0
rg --files src/core/locales/packs | wc -l                                           → 10
rg --files src/modules -g 'locales/shards/*.ts' | wc -l                             → ≥ 61
rg -n "useI18n|t\(" src/core/ui/module-error-boundary.tsx                           → ≥ 1
rg -n "COLOUR EXCEPTION" src --files-with-matches                                   → src/core/ui/brand-icons.tsx only
rg -n "#[0-9a-fA-F]{6}" src/core src/modules/billing/entitlements/platform-stripe -g '!brand-icons.tsx' → 0
rg -n "gradient-primary|text-2xl|Add a new " src/core/crud                          → 0
rg -n "<PageHeader" src/core/crud/components/generic-crud-view.tsx                  → 1
rg -n "animate-(pulse|spin)" src/core/crud src/core/components                      → 0
scripe gate src/core src/modules/billing/entitlements/platform-stripe               → exit 0
```

---

### WAVE 1 — The shell and the settings surface (4 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W1-1** | core-leftovers WP2 | `$CORE/crud/components/{generic-select-base,generic-select}.tsx`, `$CORE/settings/{types.ts,defaults.ts}`, `$CORE/settings/presentation/views/settings/groups/components-group.tsx`, `$CORE/settings/presentation/views/settings/settings-map.ts`, `$CORE/locales/packs/select.ts` |
| **W1-2** | core-leftovers WP3 | `$CORE/ui/layout/nexus/{nexus-primary-rail,nexus-secondary-rail,nexus-topbar,nexus-layout}.tsx`, `$CORE/ui/layout/nexus/_parts/{primary-rail-parts,secondary-rail-parts,topbar-parts,nexus-footer}.tsx`, `$CORE/locales/packs/nav.ts` |
| **W1-3** | core-leftovers WP4 | `$CORE/ui/layout/nexus/{nexus-app-launcher,nexus-workspace-loader,nexus-transition}.tsx`, `$CORE/ui/layout/dashboard-layout.tsx`, `$CORE/ui/routing-progress-bar.tsx`, `$CORE/providers/route-guard.tsx`, `$CORE/locales/packs/shell.ts` |
| **W1-4** | core-leftovers WP9 | `$CORE/ui/layout/common/{language-switcher,theme-switcher,search-input}.tsx`, `$CORE/ui/layout/shared/tenant-context-banner.tsx`, `$CORE/ui/collapsible-section.tsx`, `$CORE/locales/packs/chrome.ts` |

**Disjointness.** Four non-overlapping directories plus four distinct pack files, all stubbed by W0-1 in the previous wave. W1-2 owns `nexus-layout.tsx`; W1-3 owns `nexus-transition.tsx` — `nexus-layout` renders `nexus-transition`, but neither package edits the other's file. Pairwise intersection: empty.

**W1-1 — the highest-value single file in `$CORE`, and the one migration that can break a live user.** Delete the entire 464-line `switch` in `getGenericSelectStyles` and replace it with one token skin: trigger `"flex min-h-10 w-full items-center justify-between rounded-nx-control border border-nx-line bg-nx-ground px-3 text-sm text-nx-ink text-start transition-[color,background-color,border-color,box-shadow] duration-nx-micro ease-nx-enter motion-reduce:transition-none hover:border-nx-line-hi focus-visible:outline-none focus-visible:shadow-nx-focus disabled:bg-nx-raised disabled:text-nx-ink-3"`; panel on `bg-nx-popover shadow-nx-popover rounded-nx-md`; item hover `bg-nx-hover`, selected `bg-nx-accent-wash text-nx-accent`. Collapse `SelectStyle` in `types.ts` to `"default"`.

> **R1 — this type change is checked against *persisted* user values. A stored `"cyberpunk"` fails at runtime.** `migrateStoredSettings` must ship **in the same commit**, enumerating all 26 legacy names and normalising each to `"default"`. It lives in `$CORE/settings/defaults.ts` and is called at the single point where persisted settings are parsed; **if that call site turns out to be a file outside this list, it is added to W1-1's ownership and to no other package's.** Manual test before the gate: seed `localStorage` with `"phoenix"`, hard-reload, confirm no throw and a `"default"` select.

W1-1 also **exports `COLOR_THEME_SWATCHES`** from `$CORE/settings/defaults.ts` — `{ id: ColorTheme; hue: number; chroma: number }[]`, the workspace hue/chroma pairs, **no hex**. The swatch button renders its colour as `oklch(0.68 var(--sw-c) var(--sw-h))` from the two `@property`-registered numbers and carries `aria-label={t("settings.colorTheme." + id)}`. **W6-6 imports this list — do not rename it and do not change its element shape.**

**W1-2 — six mechanical sweeps, in this order.** (1) Motion: delete every `hover:scale-*`, `active:scale-*` and `-translate-y-px` (`primary-rail-parts` L103/L224/L271, `nexus-primary-rail` L574, `topbar-parts` L372/L451/L516); where a `<span className="transition-transform …">` wrapper existed only to carry the scale, delete the wrapper too. (2) Replace all eight `transition-all` with the scoped property list. (3) Radius → the `rounded-nx-*` ladder. (4) Delete every `backdrop-blur` — the scrim works by taking light away, not by frosting. (5) `z-[…]` → the semantic ladder. (6) `focus:` → `focus-visible:shadow-nx-focus` on every rail item. **`nexus-layout.tsx` L270 emits `<main id="nexus-content">` — that landmark is the reason 120 route files must delete their nested `<main>` in Waves 13–14. Do not remove it, do not rename the id.** The hub launcher's ambient wash (`nexus-layout.tsx` L143-172) is the *one* sanctioned sub-glow ambient in the product; leave it, and do not copy it.

**W1-3 — the surfaces a user sees before anything else renders.** `dashboard-layout.tsx`: replace `LayoutLoadingShimmer`'s whole body (L32-41) with `<div className="flex h-screen items-center justify-center bg-nx-ground"><LoadingSpinner /></div>`. In `LoginWelcomeLoader` delete the injected `<style>` block (L74-83) and the `.animate-indeterminate` bar (L142-149) and replace with `<LoadingSpinner/>`. **`route-guard.tsx` is security-sensitive (R3): the gate logic at L245-317 is a permission boundary. Change the *rendered* fallback — its tokens, its `t()` calls, its composition — and change nothing about when the gate allows or denies.**

**W1-4 — fix S9 first, before anything else in this package.** `theme-switcher.tsx` imports `useSignupTheme` and paints the frozen `--sx-*` vault tokens into the product topbar. Switch to `useTheme()` from next-themes and style the solid variant `"rounded-full border border-nx-line bg-nx-raised p-2 text-nx-ink-2 hover:text-nx-ink focus-visible:outline-none focus-visible:shadow-nx-focus"`. **R15 caveat: `theme-switcher` is also imported by a signup surface. If that import exists, split the component — a product (nx) variant here, and an untouched `--sx-*` variant that stays inside the frozen tree. Do not "fix" the frozen copy.** Then: `language-switcher` and `search-input` get real accessible names and `focus-visible:shadow-nx-focus`; `collapsible-section` moves its chevron to state-rotation (which does not mirror) rather than a directional glyph (which would).

**Wave 1 verify:**
```
rg -n "cyberpunk|phoenix|aurora|neon|retro|glassmorph" src/core                      → 0
rg -n "migrateStoredSettings" src/core/settings                                      → ≥ 1, covering all 26 legacy values
rg -n "COLOR_THEME_SWATCHES" src/core/settings                                       → exported
rg -n "useSignupTheme|\-\-sx-" src/core                                              → 0
rg -n "hover:scale-|active:scale-|translate-y-|transition-all" src/core/ui/layout    → 0
rg -n "backdrop-blur|z-\[|rounded-\[|shadow-(sm|md|lg|xl|2xl)\b" src/core/ui/layout  → 0
rg -n "animate-(pulse|spin)|<style|@keyframes|animate-indeterminate" src/core/ui/layout src/core/providers → 0
rg -n "focus:(?!visible)" src/core/ui/layout                                         → 0
rg -n "<main" src/core/ui/layout/nexus/nexus-layout.tsx                              → 1
scripe gate src/core                                                                 → exit 0
```

---

### WAVE 2 — Editor chrome, the compliance shells, and the docs RTL shell (4 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W2-1** | core-leftovers WP6 | `$CORE/ui/rich-text-editor/{EditorToolbar,ToolbarButton,HeadingDropdown,EditorColorPicker,LinkPopover,ImageInsert,RichTextEditor}.tsx`, `$CORE/locales/packs/editor-toolbar.ts` |
| **W2-2** | core-leftovers WP7 | `$CORE/ui/rich-text-editor/{ButtonDesigner,SocialBlock,ColorPickerField,VariablePicker,VariableValuesPanel,EmailHtmlBlockView}.tsx`, `$CORE/locales/packs/editor-blocks.ts` |
| **W2-3** | admin-rest WP-A | `$COMP/dashboard/.../views/ComplianceDashboardView.tsx`, `$COMP/consent/.../views/ConsentView.tsx`, `$COMP/regulations/.../{views/RegulationView.tsx,components/RegulationCard.tsx}`, `$COMP/retention/.../{views/RetentionView.tsx,components/PolicyCard.tsx}`, `$COMP/reports/.../views/{ReportsView,ReportDetailView}.tsx`, `$COMP/reports/.../components/{ReportStatusCard,ReportMetadataGrid}.tsx`, `$COMP/inventory/.../views/InventoryView.tsx`, `$COMP/{dashboard,consent,regulations,retention,reports,inventory}/locales/shards/W2-3.ts` |
| **W2-4** | docs WP6 | `$DOCS/providers/DocsI18nProvider.tsx`, `$DOCS/components/layout/DocsLayout.tsx`, `$DOCS/components/content/{InfoBlock,FeatureGrid,ComparisonBlock,BilingualGlossary,StepGuide,TabGroup,CodeBlock,FlowChart}.tsx`, `$DOCS/components/ui/{GlossaryCard,ReadingProgress}.tsx`, `$DOCS/styles/docs.css` |

**Disjointness.** W2-1 and W2-2 split `$CORE/ui/rich-text-editor/` by an explicit file list with no overlap — note `EditorColorPicker.tsx` (W2-1) and `ColorPickerField.tsx` (W2-2) are two different files; do not conflate them. W2-3 is `$COMP/**` minus `dsr/**` (W4-4). W2-4 is `$DOCS` minus everything W10-6/W11-5/W12-1/W12-2/W12-3 own. Pairwise intersection: empty.

**W2-1 — the toolbar is currently 100% untranslated AND 100% nameless to assistive tech.** `ToolbarButton.tsx`: add `aria-label={title}` to the `<Button>` — **a tooltip is not an accessible name** — and change L27 `active && "bg-accent text-accent-foreground"` to `active && "bg-nx-accent-wash text-nx-accent"`. `EditorToolbar.tsx`: all 24 hardcoded English `title` props (L119-L294) become `t("editor.toolbar.*")` from the new pack, and each pairs with a `Tooltip` **plus** the `aria-label`. `EditorColorPicker` swatches must not be hex — they are the `--chart-1..8` slots plus the semantic tokens, rendered through `var()`.

**W2-2 — four create/edit forms with 40+ untranslated strings between them.** `ButtonDesigner.tsx` alone carries 13. Wrap every field in the `FormItem → FormLabel → FormControl → FormDescription → FormMessage` anatomy from `@core/ui/form` so `FormControl` sets `id`, `aria-describedby` and `aria-invalid` and the designed invalid skin fires (`input.tsx` L40-43). **`EmailHtmlBlockView.tsx` is the one legitimate exception in this package:** it emits email HTML, which genuinely requires inline styles and literal colour because mail clients do not resolve CSS variables. Mark it `// COLOUR EXCEPTION — email HTML output, not product chrome`, keep the literals **inside the generated markup only**, and make sure the surrounding React chrome is on tokens. Wave 8's verify block already excepts "documented email-HTML" — this is that document.

**W2-3 — the first six-header `PageHeader` adoption, and the first `DetailRow` consumer.** Replace six hand-rolled headers — `ComplianceDashboardView` L106-125, `ConsentView` L236-275, `RegulationView` L98-139, `RetentionView` L97-142, `ReportsView` L321-372, `ReportDetailView` L62-80 — with `<PageHeader icon title description meta actions/>`. Delete every local `h2 text-2xl` and every `rounded-xl border border-*/20 bg-gradient-to-*` hero wrapper. `ReportMetadataGrid.tsx` becomes a stack of `<DetailRow>` (W0-3) — this is the proof that the primitive is right before eight more waves depend on it. **Do not touch `$COMP/dsr/**` — that is W4-4, and DSR's typed-`"CONFIRM"` erasure guard is a destructive-action safeguard that must not be weakened by anyone (R5).** `ConsentView` and `ReportsView` carry `FILE-EXCEPTION` comments: **the exception covers length and density only — never tokens, motion, i18n or semantics (R16).** Composing the primitives shortens both; where it does not, extract a child rather than growing the file.

**W2-4 — the single highest-value fix in the docs cluster, and the one with a hydration trap.** In `DocsI18nProvider` add an effect keyed on `direction` and `language` that sets `document.documentElement.dir` and `lang` and applies the Arabic font class, exactly as `$CORE/providers/i18n-provider.tsx` L145-159 does.

> **R8 — there will be three writers of `<html dir>`: this provider, the existing `LanguageProvider`, and (from W12-5) the server. Make this effect a strict no-op when the attribute already equals the target** — read first, compare, return early. Smoke-test a hard refresh on `/docs` in Arabic and confirm zero hydration warnings.

Then S10: replace all six never-declared vars (`--bg-primary/-secondary/-tertiary`, `--text-primary/-secondary/-tertiary`) with `var(--nx-ground/surface/raised)` and `var(--nx-ink/-2/-3)` at the `docs.css` `:root` and at every call site in the files this package owns. **Do not delete the per-view `dir={direction}` props in `TechnicalDocsView` or `CommercialDocsView` — those files belong to W12-2 and W12-1. A redundant `dir` that matches its ancestor is harmless; a cross-wave edit is not.** **Ownership of `docs.css` transfers to W12-2 at Wave 12** — after this wave, W2-4 does not touch it again.

**Wave 2 verify:**
```
rg -n 'title="' src/core/ui/rich-text-editor                                          → 0
rg -n "aria-label" src/core/ui/rich-text-editor/ToolbarButton.tsx                     → ≥ 1
rg -n "#[0-9a-fA-F]{6}|rgba?\(" src/core/ui/rich-text-editor -g '!EmailHtmlBlockView.tsx' → 0
rg -n "bg-accent|text-accent-foreground|text-muted-foreground" src/core/ui/rich-text-editor → 0
rg -n "text-2xl|text-3xl|bg-gradient" src/modules/admin/compliance -g '!dsr/**'       → 0
rg -n "<PageHeader" src/modules/admin/compliance --files-with-matches | wc -l         → 6
rg -n "\-\-bg-(primary|secondary|tertiary)|\-\-text-(primary|secondary|tertiary)" src/modules/shared/docs → 0
rg -n "documentElement.dir" src/modules/shared/docs/src/presentation/providers/DocsI18nProvider.tsx → 1, guarded by an equality check
rg -n 't\("[^"]+"\)\s*\|\|' src/core/ui/rich-text-editor src/modules/admin/compliance → 0
scripe gate src/core/ui/rich-text-editor src/modules/admin/compliance                 → exit 0
```

---

### WAVE 3 — The reference implementations and the shared matrix cell (3 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W3-1** | identity WP9 | `$ID/roles/.../views/{RolesView,RoleDetailView}.tsx`, `components/{RoleDetailHeader,RoleInfoCard,PermissionTreeCard,PermissionModuleMatrix,PermissionTreeSkeleton,BulkScopeMenu,PermissionConfigDialog,RolePermissionsDialog,RoleDeleteDialog}.tsx`, `$ID/roles/locales/shards/W3-1.ts` |
| **W3-2** | modules-tail WP-B | `$MON/dashboard/.../components/dashboard-builder/{widgets,DashboardBuilderPanel}.tsx`, `$MON/dashboard/.../components/DashboardStudioPanel.tsx`, `$MON/dashboard/locales/shards/W3-2.ts` |
| **W3-3** | ent-core WP8 | `$ENT/editions/.../views/EditionComparisonView.tsx`, `$ENT/editions/.../components/comparison/{EditionPricingCard,RecommendationBadge,FloatingCompareButton,BooleanIndicator,CategorySectionHeader,ComparisonColumnHeader,ComparisonDataRow,ComparisonSectionRow,FeatureValueCell,PriceCell}.tsx`, **NEW** `$CORE/ui/matrix-cell.tsx`, `$ENT/editions/locales/shards/W3-3.ts` |

**Disjointness.** Three different modules. W3-2 owns three files inside `$MON/dashboard/.../components/` that W4-5 and W5-5 do not name (they own `views/**` + `KPICardsSection` + `DashboardThemeConfig.*`, and the chart components respectively), and the locale shards keep the copy disjoint. **W3-3 is the only Wave-3 package permitted to add a file under `$CORE/ui/`, and it adds exactly one.** Pairwise intersection: empty.

**W3-1 — this module already MEETS THE BAR from wave H. It is the calibration reference for the other eight identity packages, so it lands before all of them.** Scope is narrow polish; **do not restructure.** `RoleDetailHeader.tsx`: replace the hand-assembled L35-64 header with `<PageHeader icon={Shield} title={roleName ?? ""} description={role?.code} actions={<Button onClick={onSave} loading={isSaving} disabled={isLoading}>…</Button>}/>`. Two forward contracts this package must set up, because later packages assume them:

- **`RolePermissionsDialog` must keep its full prop surface.** W7-1 deletes `$ID/tenants/.../TenantPermissionsDialog.tsx` and re-points at this component. Check the `@modules/identity/core` barrel before and after (R12), and do **not** narrow the props (R13).
- **`RoleDetailView` gains an optional `roleId?: string` prop** that takes precedence over its internal `useParams()` derivation. `roles/[id]/page.tsx` declares a dynamic segment but renders `<RoleDetailView/>` with zero props; W13-4 fixes the route by passing `roleId`. Adding the optional prop *now* turns that into a one-line route change instead of a cross-wave breaking change.

**W3-2 — 1,534 lines carrying 87 legacy shadcn tokens, ~59 English literals, a raw `<table>`, 9 hand-rolled cards and every banned motion pattern.** `widgets.tsx` L162-190: the raw `<table>/<thead>/<tr>/<th>/<td>` → `Table/TableHeader/TableRow/TableHead/TableBody/TableCell`, date column as `<TableCell variant="numeric">`. All nine `rounded-xl border border-*` hand-cut cards → `Card` + `CardHeader` + `CardContent`. **R11 — `DashboardBuilderPanel`'s `PaletteItem` is a dnd-kit draggable: when you convert the draggable `<div>` into a `<button type="button">`, keep `{...listeners}` and `{...attributes}` on the *same* element, and do not touch the drop-position arithmetic or the `dragCounterRef` bookkeeping. Manual drag test before the gate.** `DashboardStudioPanel` is the studio's widget catalogue and shares nothing with `$CUS/branding`'s studio — do not merge them.

**W3-3 — de-hex the comparison surface and promote the one cell everybody re-cuts.** Blocker first: `RecommendationBadge` — delete `labelToHue` (L9-16), the three `oklch(...)` template literals (L29-31) and the inline `style` prop (L38). Render `<Badge variant="info">{label}</Badge>`, or for an accent pill the shipped tint `"rounded-full border-[color:color-mix(in_srgb,var(--nx-accent)_30%,transparent)] bg-nx-accent-wash text-nx-accent"`. **Its `{ label, size }` prop shape is frozen (R13).** Then the promotion: extract one `MatrixCell` into **`$CORE/ui/matrix-cell.tsx`** — `({ value }: { value: boolean | string | number | null })` — rendering the boolean case through the existing `BooleanIndicator`, the numeric case as `text-end tabular-nums`, and `null` as an em-dash with an `sr-only` `t("common.notIncluded")`. It absorbs the four zero-consumer comparison files (`ComparisonDataRow`, `ComparisonSectionRow`, `FeatureValueCell`, `PriceCell`), which are then **deleted — after the R12 barrel grep, and re-grepped after.** `BooleanIndicator`, `ComparisonColumnHeader` and `CategorySectionHeader` are consumed cross-module through the comparison barrel and **survive with frozen props (R13)**.

> **Cross-wave ownership note:** `EditionComparisonView.tsx` is owned **here**. W8-2's `$ENT/editions/.../views/**` glob must exclude it. The comparison view is finished at the end of Wave 3 and is not reopened in Wave 8.

> **W9-2 depends on this package.** `TenantPlanComparisonView` imports the promoted `MatrixCell` rather than hand-rolling its own. Ship `matrix-cell.tsx` with a stable export name and prop shape.

**Wave 3 verify:**
```
rg --files src/core/ui -g 'matrix-cell.tsx'                                          → 1
rg -n "oklch\(|labelToHue|style=\{\{" src/modules/billing/entitlements/editions/src/presentation/components/comparison → 0
rg --files src/modules/billing/entitlements/editions/src/presentation/components/comparison | wc -l → 6
rg -n "<table|<thead|<tbody|<th |<td " src/modules/analytics/monitoring/dashboard/src/presentation/components → 0
rg -n "text-muted-foreground|bg-muted|bg-card|bg-background|border-border" src/modules/admin/identity/roles src/modules/analytics/monitoring/dashboard/src/presentation/components/dashboard-builder → 0
rg -n "animate-(pulse|spin)|hover:scale-|hover:-translate-y|transition-all" <wave paths> → 0
rg -n 't\("[^"]+"\)\s*\|\|' <wave paths>                                             → 0
rg -n "roleId" src/modules/admin/identity/roles/src/presentation/views/RoleDetailView.tsx → optional prop present
scripe gate <wave paths>                                                             → exit 0
```

---

### WAVE 4 — (6 packages, parallel)

*First module wave. Six clusters, six owners, no shared file — verified by pairwise expansion of every glob below.*

| Package | Source | Owns |
|---|---|---|
| **W4-1** | identity WP4 | `$ID/identity-providers/.../views/{IdentityProvidersView,IdentityProviderDetailView}.tsx`, `components/{IdentityProviderCard,IdentityProviderStatsBar,IdentityProviderFormSections,WellKnownProviderGallery,SSOButtonPreview,ClaimMappingEditor,CallbackUrlCard}.tsx`, `viewmodels/useIdentityProvidersViewModel.tsx` + `$ID/identity-providers/locales/shards/W4-1.ts` |
| **W4-2** | ent-core WP1 | `$ENT/subscriptions/.../views/SubscriptionsOverviewView.tsx`, `components/{SubscriptionsKpiGrid,Subscri

ptionsDistributionCharts,UpcomingRenewalsTimeline,SubscriptionsDataTable,SubscriptionsExportDialog}.tsx` + `$ENT/subscriptions/locales/shards/W4-2.ts` |
| **W4-3** | commerce WP4 | `$ENT/leads/.../views/LeadsView.tsx`, `components/{LeadsKanbanView,KanbanCard,BulkActionBar,StatPill,LeadDetailDrawer}.tsx`, `components/drawer/**` (6 files) + `$ENT/leads/locales/shards/W4-3.ts` |
| **W4-4** | admin-rest WP-B | `$COMP/dsr/src/presentation/**` (14 files) + `$COMP/dsr/locales/shards/W4-4.ts` |
| **W4-5** | modules-tail WP-C | `$MON/{dashboard,audit,security,analytics}/src/presentation/views/*.tsx` (4 views), `$MON/dashboard/.../KPICardsSection.tsx`, `$MON/security/.../ThreatSummaryCards.tsx`, `$MON/analytics/.../TenantMetricsCards.tsx`, `$MON/dashboard/.../DashboardThemeConfig.*` |
| **W4-6** | ent-tail WP1 | `$ENT/analytics/src/presentation/**` (9 files + viewmodel) + `$ENT/analytics/locales/shards/W4-6.ts` |

**W4-1 blockers.** `SSOButtonPreview.tsx` re-implements the **frozen `--sx-*` sign-in vault palette by hand** in 46 raw literals — replace each with the matching `var(--sx-*)`; if a value has no token, **escalate rather than invent** (S9). `IdentityProviderFormSections.tsx` L552-566: keep the third-party marks (move to `IDP_BRAND_MARKS` from W0-3) but **delete the four Scripe entries** (`#A855F7`, `#7C3AED`, `#4F46E5`) — accent is workspace-owned. `WellKnownProviderGallery` L526 `p-4.5` is a dead class, so every provider tile currently renders with **zero padding** (S15). `IdentityProviderCard` stacks `backdrop-blur-md` + `transition-all` + `hover:-translate-y-0.5` + `hover:shadow-lg` + `group-hover:scale-105` on one card. Eight gradient CTAs with `text-white` → bare `<Button>`.

**W4-2.** All twelve KPI tiles → `<StatCard>` in the shipped grid; delete the eight gradient wash divs pinned with physical `right-0`/`rounded-bl-full`; **remove every `h-4.5 w-4.5`** (23 icons across the cluster silently render at lucide's intrinsic 24 px). Charts → `ChartContainer` + `chartColor(n)` (delete `stroke="hsl(var(--muted-foreground))"` and the hand-built tooltips). `SubscriptionsOverviewView` has **no error branch** — a failed fetch renders the empty state.

**W4-3.** Six `animate-pulse` placeholders → `<Skeleton>`; `accent.replace("text-","border-")` performs **string surgery on Tailwind class names at runtime**, so the kanban column headers render unstyled — replace with explicit literal fields; `BulkActionBar` `z-50 + left-1/2 -translate-x-1/2 + shadow-2xl + backdrop-blur-md + rounded-2xl`; `DrawerActionBar` paints `bg-success/80 text-success` (invisible ink) and re-implements `DetailSheetFooter`; timeline dot `left-0 -translate-x-1/2` → `start-0 -ms-[5px]`; `console.error` → `appLogger`.

**W4-5.** Adopt `PageHeader` in all four monitoring views — **gate the header on `isStandalone`**, because `DashboardView` embeds the other three as tabs and would otherwise render two page headers. Delete `motion-safe:animate-pulse` from the connection dot in both `DashboardView` and `AuditView`. Audit `DashboardThemeConfig`'s `CardRadius`/`ShadowLevel` maps and clamp them to the nx ladder — they are threaded as `cardClasses` into the three `StatCard` grids that currently pass.

**W4-6.** `HealthTab` raw `<table>` → `Table` primitives; `useAnalyticsViewModel` exposes **no error field at all** (S18) — add `error`+`refetch` per query and an `<ErrorMessage>` branch ahead of the empty branch in all seven tabs; delete the hero's two `blur-3xl` orbs and `shadow-lg` gradient tile; `RetentionTab` heatmap `hover:scale-110 hover:shadow-md` (a chart cell must not move); `ReportsTab` hand-cut spinner ring → `<LoadingSpinner/>`.

**Wave 4 verify:**
```
rg -n "h-4\.5|w-4\.5|p-4\.5|ml-10\.5|py-4\.5" <wave paths>                        → 0
rg -n "#[0-9a-fA-F]{6}" <wave paths>                                              → 0  (brand-icons excepted)
rg -n "animate-pulse|animate-spin" <wave paths>                                   → 0
rg -n "\.replace\(\"text-|\.split\(\" \"\)\[1\]" <wave paths>                      → 0
rg -n "backdrop-blur|hover:-translate-y|hover:scale-|hover:shadow-" <wave paths>   → 0
rg -n "\bz-\[|shadow-2xl|rounded-2xl" <wave paths>                                → 0
```

---

### WAVE 5 — (6 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W5-1** | identity WP5 | `$ID/oauth-apps/.../views/{OAuthAppsView,OAuthAppDetailView,OAuthConsentView}.tsx`, `viewmodels/useOAuthAppsViewModel.tsx`, `components/{OAuthAppCard,OAuthAppMetadataCard,ClientCredentialsCard,DangerZoneCard,NewSecretDialog,GeneratedSecretAlert,OAuthAppWizard,ProtocolSelectionSection}.tsx` |
| **W5-2** | ent-core WP2 | `$ENT/subscriptions/.../views/SubscriptionsView.tsx`, `components/subscription-detail/**` (8 files incl. `status-styles.ts`) + `$ENT/subscriptions/locales/shards/W5-2.ts` |
| **W5-3** | commerce WP2 | `$ENT/stripe-connect/.../views/{TenantStripeConnectView,PayoutsView}.tsx`, `components/{StripeConnectHero,StripeOnboardingStepper,StripeAccountKpis,StripeTransactionsLog}.tsx`, `components/payouts/**` (6 files) |
| **W5-4** | admin-rest WP-C | `$INT/apikeys/src/presentation/**` (12 files) + `$INT/apikeys/locales/{apikeys.en.ts,apikeys.ar.ts}` |
| **W5-5** | modules-tail WP-D | `$MON/dashboard/.../components/{LoginActivityChart,EventDistributionChart,RecentChangesSection,SecurityEventsSection,BlockedIPsSection}.tsx`, `$MON/security/.../{FailedLoginsHeatmap,BlockedIPsTable,SecurityTimeline}.tsx`, `$MON/analytics/.../{AdminDistributionPie,LoginComparisonChart}.tsx` |
| **W5-6** | customization WP-1 | `$CUS/branding/.../views/CustomizerStudioView.tsx`, `components/{PublishBar,StudioSidebar,StudioPreview,AuthPageTabs,DeviceToggle,DashboardLayoutPreview,ColorInput,SliderInput}.tsx` |

**W5-1 blocker:** `OAuthConsentView.tsx` L87 sets **both** `text-foreground` and `text-muted-foreground` on one element — which wins is decided by emitted rule order, so the contrast of the scope-list heading on the one page third-party users see is unspecified. `OAuthAppCard` uses `title="Edit application"` as the **only** name on three icon-only buttons; identity has 25 `size="icon"` buttons and **zero** `aria-label`s. Four invented `shadow-[0_0_Npx_hsl(var(--primary)/…)]` glows.

**W5-2:** delete `shadow-lg ${style.glow}` + the full-bleed gradient overlay from `HeroCard` and strip `glow`/`gradient` from `status-styles.ts` (**type change — `HeroCard` and `HistorySection` are the only two consumers**). `BillingCard` L89-97: three brand hexes + a ✋ emoji → `brand-icons` or a neutral `<Wallet aria-hidden>`. `SubscriptionsView` has no `vm.error` branch: a failed fetch tells the tenant it has **no subscription**. Adopt `DetailRow` (W0-3) and delete the local `InfoRow`.

**W5-4:** `GeneratedKeyDialog` renders the one-time **plaintext API key in a raw `<input>`** with hand-written classes and an untranslated `<span className="sr-only">Copy</span>` — swap to the `Input` primitive and `t("common.copy")`, changing **nothing** about when the value is rendered. `ApiKeyChartSection` bypasses `ChartContainer` with 25 inline `hsl(var(--…))` style objects and 5 English series names. `ApiKeyActivityLog` re-implements `sortable`/`sticky`/`Pagination` by hand with four English `title=` page buttons. `ApiKeyHeroBand` `backdrop-blur` + `supports-[backdrop-filter]` + raw `z-10`.

**W5-5:** `EventDistributionChart` slots 6-8 are raw `hsl(210,70%,50%)` / `hsl(280,60%,50%)` / `hsl(30,80%,50%)` — outside the `--chart-*` ladder and never CVD-validated → `chartPalette`. Delete `className="stroke-muted"` from every `CartesianGrid` (3 sites) — `ChartContainer` already strokes it. `FailedLoginsHeatmap`'s `chartConfig` is declared at **module scope**, so its `"Failed Logins"` label can never be translated — move it into a `useMemo([t])`. `SecurityTimeline` has two loading systems (a hand-rolled skeleton branch *and* `SectionState` with `isLoading={false}`).

**W5-6:** `CustomizerStudioView` owns three `postMessage` sync effects and a builder-store bridge — **touch className/JSX/strings only; never the `useEffect` dependency arrays or the `hasInitializedBuilder`/`sync3PageRef`/`skipNextSync3` guards.** Replace `PublishBar`'s hand-rolled dropdown (no focus trap, no Escape, no `aria-expanded`, raw `z-50`) with `DropdownMenu` and delete the click-outside `useEffect`.

**Wave 5 verify:**
```
rg -n "text-foreground.*text-muted-foreground|text-muted-foreground.*text-foreground" <wave paths> → 0
rg -n "title=\"" <wave paths>                                                                      → 0
rg -n "stroke-muted|contentStyle|labelStyle|itemStyle" <wave paths>                                → 0
rg -n "hsl\(1?[0-9]{1,3},"  <wave paths>                                                           → 0
rg -n "<input |<textarea |<select " <wave paths>                                                   → 0
rg -n "shadow-\[0_0_" <wave paths>                                                                 → 0
```

---

### WAVE 6 — (6 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W6-1** | identity WP6 | `$ID/oauth-apps/.../components/{GeneralSection,EndpointsSection,SecuritySection,TokenConfigSection,ScopesGrantsSection,SamlSection,IdpMetadataSection,BrandingSection,OidcEditTabs,SamlEditTabs}.tsx` |
| **W6-2** | ent-core WP3 | `$ENT/subscriptions/.../components/{AssignDialog,ChangeDialog,CancelDialog,SuspendDialog,ConvertDialog,CheckoutDialog,CancelGatewayDialog,GatewaySelectionDialog,ChangeCurrencyDialog,CurrencySelect,SubscriptionTypeSelect,PromotionPicker,RefundOptions}.tsx` + `$ENT/subscriptions/locales/shards/W6-2.ts` |
| **W6-3** | commerce WP3 | `$ENT/stripe-connect/.../views/{CommissionDashboardView,ConnectOnboardingView}.tsx`, `components/{CommissionChart,CommissionKpiCards,CommissionRateConfig,OnboardingStatusCard}.tsx`, `viewmodels/useConnectViewModel.tsx`, `$ENT/stripe-connect/locales/*` |
| **W6-4** | admin-rest WP-D | `$INT/webhooks/.../views/{WebhooksView,WebhookDetailView}.tsx`, `components/{WebhookForm,WebhookFormEndpointSection,WebhookFormEventsSection,WebhookFormOptionsSection,WebhookStatsCards,WebhookHealthDashboard,WebhookStatusBadge,DeleteWebhookDialog}.tsx`, `$INT/webhooks/locales/*` |
| **W6-5** | modules-tail WP-E | `$MON/audit/.../components/{AuditFilterPanel,AuditLogTable,AuditDetailDialog,AuditExportDialog}.tsx`, `$MON/audit/locales/shards/W6-5.ts` |
| **W6-6** | customization WP-2 | `$CUS/branding/.../components/{LayoutPanel,StylePanel,AdvancedPanel,AccessibilityPanel,BlockPanel,BlockEditors,BrandingPanel,TokenPanel}.tsx` |

**W6-2 payment-flow package — see Risk Register R4.** `GatewaySelectionDialog` strips `border-0 bg-transparent p-0 shadow-none` onto `DialogContent`, has **no `DialogTitle`** (so no accessible name) and contains **zero `t()`**. `CheckoutDialog` `bg-white` QR plate → `bg-[var(--nx-on-fill)]`, untranslated `alt`, and a 1 Hz `setInterval` that runs while the dialog is closed and measures from mount rather than the server-issued expiry. Three destructive confirms (`Cancel`/`Suspend`/`CancelGateway`) sit on `Dialog` not `AlertDialog` and stay dismissable while the mutation is in flight — Escape can orphan a half-finished cancel.

**W6-5 blocker:** `AuditFilterPanel` renders **45 raw English enum identifiers** (`EVENT_TYPE_GROUPS` + `ENTITY_TYPES`) directly into `SelectLabel`/`SelectItem`. Keep the enum as the `value`, render `t()` as the label, and enumerate the dictionaries **from the `AuditEventType`/`EntityType` enums**, not from the current hardcoded arrays. `AuditLogTable` puts `role="button"` on `TableRow` while the real Eye button carries `tabIndex={-1}` — use `<TableRow clickable>` and make the Eye a focusable `<Button aria-label>`.

**W6-6:** `LayoutPanel` is the worst legacy-colour file in the cluster (144 lines of shadcn colour, 89 off-ladder radii, 23 hand-drawn thumbnails, 3 raw `<select>` with 17 English `<option>`s, a raw `<input type=range>`). `StylePanel` uses emoji (📐 ☀️ 🎨 🔲 🌐 🖼️ 🌙) as section iconography and ← → ↖ ↘ glyphs as the only label on direction buttons. `AdvancedPanel`'s Textarea placeholder is a 45-line English CSS sample containing 8 hex literals. `BlockPanel.createDefaultBlock` seeds 21 English literals **into persisted tenant data** rendered on the live login page — localize the seeds; **do not change block prop shapes or the type union.** `StylePanel`'s `BgControls` is module-level to prevent remount/focus-loss — leave it there. `LAYOUT_THUMBNAILS` must stay exhaustive over `LoginLayout` or the build breaks. Import the swatch list from `COLOR_THEME_SWATCHES` (exported by W1-1).

**Wave 6 verify:**
```
rg -n "<select|<option|<input type=\"range\"|<input type=\"color\"" <wave paths>   → 0
rg -n "[\x{1F300}-\x{1FAFF}\x{2190}-\x{21FF}\x{2600}-\x{27BF}]" <wave paths>      → 0
rg -n "aria-label" <icon-only buttons in wave paths>                              → present on all
rg -n "text-muted-foreground|bg-muted|bg-card|bg-background|border-border" <wave paths> → 0
rg -n 't\("[^"]+"\)\s*\|\|' <wave paths>                                          → 0
```

---

### WAVE 7 — (6 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W7-1** | identity WP1 | `$ID/tenants/.../components/cards/TenantSubscriptionCard.tsx`, `components/{TenantSettingsEditDialog,TenantPermissionsDialog,PermissionsPicker,TenantDialogs}.tsx`, `components/tabs/{TenantSettingsTab,TenantDomainsTab,TenantEntitlementsTab}.tsx` |
| **W7-2** | ent-core WP5 | `$ENT/tenant-plans/.../components/{GeneralTab,FeaturesTab,PricingTab,PromotionsTab,VersionsTab}.tsx`, `components/features-tab/**`, `components/pricing-tab/**` (10 files) + shard |
| **W7-3** | commerce WP5 | `$ENT/leads/.../components/{CreateLeadDialog,AssignLeadDialog,SendLeadEmailDialog,ConvertToTenantDialog}.tsx`, `components/wizard/**` (4 files) + `$ENT/leads/locales/shards/W7-3.ts` |
| **W7-4** | admin-rest WP-E | `$INT/webhooks/.../components/{DeliveryLogTable,DeadLetterQueue,DeliveryStatusBadge,WebhookAnalyticsChart,WebhookSecretPanel,TestPingButton}.tsx`, `$ECO/recycle-bin/src/presentation/**` |
| **W7-5** | modules-tail WP-F | `$PLG/{catalog,installed,logs,definitions,settings}/src/presentation/**` (15 files) |
| **W7-6** | customization WP-3 | `$CUS/branding/.../components/builder/**` (7 files) |

**W7-1 is the largest single file in the audit** (`TenantSubscriptionCard.tsx`, 1,883 lines): 30 physical-direction classes on every money figure, 39 non-ladder radii, 77 legacy tokens, 158 dead `|| "English"` fallbacks, two raw `Loader2`, 🌍/🏷️ emoji, money without `tabular-nums`. The RTL substitution is mechanical but **the file must be re-read in Arabic after the change**. `TenantSettingsTab` L67 renders `Error loading settings: {vm.error.message}` — a hardcoded English prefix plus a raw backend exception. `TenantPermissionsDialog` duplicates the permission editor `$ID/roles/RolePermissionsDialog` already solves; prefer deletion + re-point (**check the `@modules/identity/core` barrel first**).

**W7-4 security-sensitive — see R3.** `WebhookSecretPanel`'s reveal/copy buttons for the **HMAC signing secret** have no accessible name; their only labels are hardcoded English `TooltipContent`. Add `aria-label`, `aria-hidden` on the glyphs — and change **nothing** about the masking logic or the copy path. `WebhookAnalyticsChart` hardcodes `hsl(152,69%,41%) /* emerald-500 */` and `hsl(0,72%,51%) /* red-500 */` in the one file that already imports `@core/ui/chart`. `DeliveryStatusBadge` has **no `useI18n` at all** — four English lifecycle labels on the densest table in the module.

**W7-6:** `BuilderPropsPanel` has **21 raw `<select>` with 76 English `<option>`s, 7 raw `<input type=color>`, 3 raw `<input type=range>` and ~60 hardcoded `<Label>` texts**. Preserve every `<option>` `value` byte-for-byte — they are persisted into tenant canvas JSON. `DraggableCanvasItem` carries hand-written RTL drag/resize maths and a zoom-compensated dnd-kit transform: **refactor className/markup/aria only, never the mouse handlers.**

**Wave 7 verify:**
```
rg -n "\b(ml|mr|pl|pr)-[0-9]|text-(left|right)|space-x-|border-(l|r)\b" <wave paths> → 0
rg -n "hsl\([0-9]" <wave paths>                                                      → 0
rg -n "Error loading|Failed to |Please " <wave paths>                                → 0
rg -n "onClick" <div/span in wave paths>                                             → 0 without role+tabIndex+onKeyDown
```

---

### WAVE 8 — (6 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W8-1** | identity WP2 | `$ID/tenants/.../views/{TenantsView,TenantDetailPage}.tsx`, `components/{TenantHeader,TenantTabs,TenantListHeader,TenantStats,TenantNodeCard,TenantNodeCardProgress,TenantDeleteDialog}.tsx`, `components/TenantNodeCard/**` (5 files) |
| **W8-2** | ent-core WP7 | `$ENT/editions/.../views/**` (6 files), `components/{FeaturesTab,PricingTab,PromotionsTab,VersionsTab,ChangeActionBar}.tsx`, `components/wizard/**` (5 files) |
| **W8-3** | commerce WP6 | `$ENT/user-subscriptions/src/presentation/**` (8 files) + locales |
| **W8-4** | admin-rest WP-F | `$COMM/message-composer/src/presentation/**` (8 files), `$COMM/send/.../NotificationSenderView.tsx`, `$COMM/core/locales/shards/W8-4.ts` |
| **W8-5** | modules-tail WP-G | `$HOME/views/{WorkspaceHubView,HomeView}.tsx`, `$HOME/components/**` (13 files) |
| **W8-6** | customization WP-4 | `$CUS/branding/.../views/{ThemeGalleryView,ThemeManagementView}.tsx`, `components/{ThemeMarketplacePanel,ThemeDetailModal,SaveAsThemeModal,BundleCard,BundleDetailModal,BundleGalleryTab,SaveBundleDialog,LayoutPreviewThumbnail}.tsx`, `constants/layerDisplay.ts` |

**W8-2 first commit is an encoding fix, alone:** re-save `$ENT/editions/.../components/PricingTab.tsx` as UTF-8 and replace every `â€"` with `—` — the mojibake currently ships into the **visible** currency dropdown label. Then: `z-50` sticky bars render *behind* `z-header(100)`; seven `gradient-primary` CTAs; two raw `<table>` pricing grids; a `Loader2 animate-spin` baked into the **"Rolling" status badge** (infinite motion in a data readout); 48 dead fallbacks in `EditionOverviewView` alone. **Split into wave A (4 views + ChangeActionBar + WizardStepIndicator) and wave B (4 tabs + 4 wizard steps) if a builder stalls.**

**W8-5 is the post-login landing page and is built as a parallel design system in inline styles — 94 raw colour values.** Delete the injected `<style>` block with three `14s/18s/16s ease-in-out infinite` mesh keyframes. `HubTopBar` pins the notification-dot ring to `#0A0E1A`, so it draws a dark halo on any other ground; every ink value is a white-alpha that **inverts to invisible in light theme**. `HubModuleTile` stacks `hover:-translate-y-1` + `group-hover:scale-[1.08]` + a per-tile glow (§5.6 allows **one** per screen; a 20-tile grid violates it by construction). `HubSearch` is a raw `<input>` with a hand-rolled `boxShadow` focus ring. **This surface has never been rendered in light theme and will look broken there until the white-alpha values are replaced — screenshot before and after.**

**W8-6 blocker:** `ThemeDetailModal` is the only file in the customization cluster using raw Tailwind palette families (`slate-700/40`, `bg-slate-900/80`, `gray-200`, `gray-50`) plus `#0f172a`/`#f8fafc`. `layerDisplay.ts` hardcodes five brand-agnostic hexes applied via inline `style` in three consumers → `chartSlot: 1|2|3|4|5` resolved through `chartColor(n)`. **`theme.accentColor`/`bundle.accentColor` are tenant-supplied arbitrary hex — every derived surface goes through `color-mix` and never places raw white/black ink on them.**

**Wave 8 verify:**
```
rg -n "(text|bg|border)-(gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]" <wave paths> → 0
rg -n "â€|Ã©|â€"" <wave paths>                                       → 0
rg -n "infinite|@keyframes|<style" <wave paths>                     → 0
rg -n "rgba\(|style=\{\{" <wave paths>                              → 0 (except documented email-HTML)
rg -n "z-50|z-40|z-\[" <wave paths>                                 → 0
```

---

### WAVE 9 — (6 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W9-1** | identity WP3 | `$ID/tenants/.../views/CreateTenantView.tsx`, `components/create-tenant/**` (5 files), `components/tabs/{SubTenantsTab,TenantAdminsTab,TenantRolesTab,TenantUserGroupsTab}.tsx` |
| **W9-2** | ent-core WP4 | `$ENT/tenant-plans/.../views/**` (5 files), `components/{TenantPlanPricingCard,shared-helpers}.tsx` |
| **W9-3** | commerce WP7 | `$ENT/signup-content/src/presentation/**` (7 files), `$ENT/signup-content/locales/*`, `schemas/signup-content.schema.ts` |
| **W9-4** | admin-rest WP-G | `$COMM/templates/src/presentation/**` (7 files incl. `useTemplateFormViewModel.ts`) |
| **W9-5** | modules-tail WP-H | `$PROF/components/{BackupCodesDialog,TwoFactorSetupDialog,TwoFactorDisableDialog,TwoFactorStatus,ProfileSecurityTab,PasswordChangeForm,PasswordExpiryBanner,ExternalLoginsSection}.tsx` |
| **W9-6** | customization WP-5 | `$CUS/branding/.../components/{LoginPreviewShell,DashboardPreviewShell}.tsx`, `components/builder/{CanvasRenderer,ComponentRenderer,components/index}.tsx` |

**W9-1 blocker:** `CreateTenantStep2` uses `left-3` on the Mail glyph with `pl-10 text-left` on the email Input — in Arabic the icon overlaps the typed email. `CreateTenantStep3` has six ungated `animate-in … slide-in-from-bottom-2` at `duration-300`; `CreateTenantSuccess` runs `zoom-in-50 duration-500` plus `delay-100/200/300` staged slide-ins. If threading react-hook-form through `useCreateTenantViewModel` is too invasive, **the L69/L76/L102 RTL fixes are still non-negotiable.**

**W9-2 depends on W3-3** (imports the promoted `MatrixCell`). `TenantPlanPricingCard` builds a bespoke two-layer `box-shadow` from raw `hsl(var(--primary))` and lifts on hover; the recommended state becomes `border-nx-accent … shadow-nx-glow` — **this is the compare page's one sanctioned glow.** `TenantPlanComparisonView` pins `sticky left-0` on the feature column (detaches in Arabic) and ships a fake, uncomputed `"Save ~20%"` marketing claim — delete it or compute it.

**W9-4 blocker:** `TemplateFormView` backs **both** `/templates/new` and `/templates/[id]/edit` and branches only on `isFetching`. A failed edit-fetch or bad id silently renders a blank *create*-shaped form that will **create a new template instead of editing**. Add `fetchError`/`refetch`/`loadedTemplate` to the viewmodel and both branches. `PreviewDialog` and `EmailPreviewDialog` use `bg-gray-50`/`text-gray-400` on chrome — the simulated email canvas keeps `bg-white`, the chrome does not.

**W9-5 security-sensitive — see R3.** `BackupCodesDialog` is a hand-built modal (`fixed inset-0 z-50`, `bg-black/50 backdrop-blur-sm`, `shadow-2xl`, a `✕` text node as the close control) with **no focus trap, no Escape, no `aria-modal`** — rebuild on `Dialog`. Twelve `InputOTPSlot` copies repeat `transition-all … focus-within:ring-primary/20`, bypassing `shadow-nx-focus` — extract one `OTP_SLOT` constant. `ExternalLoginsSection` paints `backgroundColor: provider.buttonColor` (server-supplied, unbounded) with `text-white` on top.

**W9-6:** `LoginPreviewShell` (1,957 lines) injects a DOM badge via **`innerHTML` with untranslated English**, a `rgba()` background, `#fff` ink, a physical `right:16px` and `zIndex:"99999"` — render it as JSX instead. It also hardcodes the frozen `--sx-*` vault palette as hex fallbacks (S9). `builder/components/index.tsx` hardcodes all 24 login-preview strings in English, so **an Arabic admin previews an English page**. These render inside sandboxed iframes: **the `postMessage` origin checks (`LoginPreviewShell` L85/L107, `DashboardPreviewShell` L190) and the `VALID_SETTINGS_KEYS` whitelist are security boundaries — do not touch them.**

**Wave 9 verify:**
```
rg -n "innerHTML" <wave paths>                                                   → 0
rg -n "left-3|left-0|right-0|text-left|pl-10" <wave paths>                       → 0
rg -n "delay-[0-9]|duration-(400|500|700|1000)|zoom-in-50" <wave paths>          → 0
rg -n "z-50|bg-black/|shadow-2xl" <wave paths>                                   → 0
rg -n "\-\-sx-[a-z-]+\s*,\s*#" <wave paths>                                      → 0
```

---

### WAVE 10 — (6 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W10-1** | identity WP7 | `$ID/user-groups/src/presentation/**` (9 files), `$ID/users/.../UsersView.tsx`, `$ID/user-groups/locales/*` |
| **W10-2** | ent-core WP6 | `$ENT/tenant-plans/.../views/{TenantFeatureDefinitionsView,FeatureDefinitionFormView}.tsx`, `viewmodels/useTenantFeatureDefinitionsViewModel.tsx`, `components/feature-definitions/**`, `components/wizard/{TenantPlanStepBasics,TenantPlanStepBilling,TenantPlanStepReview}.tsx` |
| **W10-3** | ent-tail WP2 | `$ENT/activate-workspace/**` (incl. `__tests__/ActivateWorkspaceView.test.tsx`), `$ENT/billing/src/presentation/**`, `$ENT/billing-hub/.../BillingHubView.tsx`, `$ENT/payment-hub/.../PaymentHubView.tsx` |
| **W10-4** | modules-tail WP-I | `$PROF/views/{ProfileSettingsView,ForceChangePasswordView}.tsx`, `$PROF/components/{ProfileHeader,ProfileNav,ProfileGeneralTab,ProfileInfoForm,AvatarUpload,ProfileSessionsTab,SessionCard,ProfileActivityTab,ActivityTimeline}.tsx` |
| **W10-5** | customization WP-6 | `$CUS/menus/src/presentation/**` (9 files), `$CUS/tenant-settings/src/presentation/**` (5 files) |
| **W10-6** | docs WP1 | `$DOCS/components/content/{LandingHeroBlock,StatsStripBlock,ValuePropsBlock,CtaBannerBlock,PersonaSelector,CommercialContent}.tsx`, `$DOCS/views/CommercialHomeLanding.tsx`, `$DOCS/styles/commercial.css` |

**W10-2 blocker:** `FeatureDefinitionFormView` enforces view mode with an **invisible `absolute inset-0 z-10` click-blocker** — keyboard users tab straight past it into still-focusable buttons. Delete it; the buttons already carry `disabled={isViewMode}`. **Do not rename any `FieldConfig.name`** — it is the API payload key.

**W10-3 (S9):** `SubscriptionStatusBox` and `ChangePlanDialog` paint the **frozen `--sx-*` vault tokens** into product chrome and render nine `isRtl ? "عربي" : "English"` inline ternaries. `ActivateWorkspaceView` ships `#ffffff` and two inline `linear-gradient()`s. `PaymentHubView`'s nine hub tiles are `onClick` on a `<Card>` div — the whole hub is keyboard-dead. **`ActivateWorkspaceView.test.tsx` asserts on the token bag and must be pruned in the same commit.** Screenshot `/activate-workspace` in dark+light × EN+AR — it renders inside `SignupShell`.

**W10-6 (S11):** `commercial.css` has **zero light-theme overrides across 3,504 lines**. Do the token remap as a mechanical replacement of the `--com-*` **values** at `:root` first (keeping the names as aliases), verify visually, then rename. Delete all 13 `infinite` animations and their `@keyframes` (the two marquees become static `overflow-x` rows; the "live" dots become a static `--nx-secondary` disc). Delete the imperative 3D mouse-tilt in `LandingHeroBlock` (`rotateY/rotateX/translateY(-6px)` at 80 ms/700 ms) and `useTilt` in `ValuePropsBlock`. **Delete `StatsStripBlock`'s six invented named customer testimonials outright** — they are presented on a live commercial page as genuine social proof. Same for the fabricated hero metrics (2,400+ users, $84k MRR, 148 tenants). Add the single `:focus-visible` rule — `rg ":focus" commercial.css` currently returns **0**.

**Wave 10 verify:**
```
rg -n "useSignupTheme|\-\-sx-" src/modules/billing/entitlements                     → 0
rg -n "isRtl \?|language === \"ar\" \?" <wave paths>                                → 0
rg -n "infinite|:focus\b" $DOCS/styles/commercial.css        → 0 infinite / ≥1 focus-visible rule
rg -n "prefers-color-scheme|:root:not\(\.dark\)" $DOCS/styles/commercial.css        → light overrides present
rg -n "absolute inset-0 z-10" <wave paths>                                          → 0
```

---

### WAVE 11 — (5 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W11-1** | identity WP8 | `$ID/admin/src/presentation/**` (4 files), `$ID/permissions/src/presentation/**` (4 files) |
| **W11-2** | ent-tail WP3 | `$ENT/features/src/presentation/**`, `$ENT/onboarding-questions/**`, `$ENT/recommendation-rules/**` (+ their locales) |
| **W11-3** | ent-tail WP4 | `$ENT/overrides/**`, `$ENT/tenant-gateways/**` (incl. `domain/entities/TenantGateway.ts`), `$ENT/commission-ledger/**`, `$ENT/edition-categories/**`, `$ENT/core/locales/entitlements.{en,ar}.ts` |
| **W11-4** | modules-tail WP-A | `$MKT/{app-listings,categories,developers,financials,reviews,submissions}/src/presentation/**` (13 files), `$MKT/locales/index.ts` |
| **W11-5** | docs WP3 | `$DOCS/components/ui/DocsSearch.tsx`, `$DOCS/components/layout/{DocsMobileNav,DocsHeader,DocsSidebar,DocsToc,DocsBreadcrumb,DocsPrevNext,DocsIcons}.tsx` |

**W11-1:** `PermissionsView` has **no error branch** — a failed `/permissions/grouped` call renders "No permissions found", telling the admin their tenant has no permissions. `AdminRoleDialogs` renders the literal `Global` and `+ children` per role row. **`AdminsView` is re-used inside `$ID/tenants/tabs/TenantAdminsTab` with a `tenantId` prop — the prop contract must not change.**

**W11-3 blockers:** `CommissionInvoicesView`'s tenant-facing **"Pay Now" primary CTA has an empty `onClick` body** — enabled, focusable, does nothing. Wire it or render it `disabled` with a Tooltip. `TenantPaymentGatewaysView` pads the secret-key field with `pr-10` and pins the show/hide toggle at `right-0`, so **in Arabic the eye button sits on top of the credential being typed**. `TenantGateway.statusText` returns English literals from the entity — change it to return locale keys. `OverridesView` ignores the `error` its viewmodel already exposes.

**W11-4:** ten of thirteen files have **no `useI18n` import at all** (~93 English strings). `SubmissionsView` fires an irreversible rejection immediately with a **hardcoded English reviewer note the admin never wrote** — route through `ConfirmationDialog` + a `Textarea`. Six hand-rolled `animate-pulse` skeletons. `AppDetailView` carousel uses `left-3`/`right-3` with non-mirroring chevrons.

**W11-5:** delete `DocsIcons.tsx` (690 lines) **and** `DocsSidebar.tsx` L11-479 — a key-for-key duplicate of the same 26 icons, both re-cutting `lucide-react`, a declared dependency. Export one lucide map; **W12-1 consumes it for `CommercialSidebar`, so W11-5 must land first.** `DocsSearch` is a hand-built overlay with no `role="dialog"`, no focus trap, no focus restore, and result rows that are `<div onClick>`; the advertised **Cmd+K can never open it** (the handler only fires when `isOpen` is already true, inside a component that unmounts when closed) — move the listener up into the two views. Use `ChevronDown` + state rotation for every disclosure so no glyph needs mirroring.

**Wave 11 verify:**
```
rg -n "onClick=\{\(\) => \{\s*/\*|onClick=\{\(\) => \{\}\}" <wave paths>   → 0 (no dead CTAs)
rg -n "pr-10|right-0|left-3" <wave paths>                                  → 0
rg -n "role=\"dialog\"" $DOCS --files-with-matches                          → 0 hand-built
rg --files $DOCS -g 'DocsIcons.tsx'                                         → 0
rg -n "useI18n" $MKT --files-without-match                                  → 0
```

---

### WAVE 12 — Docs finish + route boundaries (5 packages, parallel)

| Package | Source | Owns |
|---|---|---|
| **W12-1** | docs WP2 | `$DOCS/components/layout/{CommercialHeader,CommercialSidebar}.tsx`, `$DOCS/views/{CommercialDocsView,CommercialPageConnector}.tsx`, **`$DOCS/styles/commercial.css`** (ownership transferred from W10-6) |
| **W12-2** | docs WP4 | `$DOCS/components/content/{ApiTable,CompatibilityMatrix,SchemaVisualizer,DocContent}.tsx`, `$DOCS/components/ui/{SchemaColumnRow,MatrixCellBadge}.tsx`, `$DOCS/views/{TechnicalDocsView,TechnicalPageConnector}.tsx`, **`$DOCS/styles/docs.css`** (ownership transferred from W2-4) |
| **W12-3** | docs WP5 | `$DOCS/components/content/{CliSimulator,ConfigBuilder,PipelineSimulator,LifecycleTracer,InteractiveDiagram,FileExplorer,InteractiveTerminal}.tsx`, `$DOCS/components/ui/{CliCommandInput,PipelineNodeItem,LifecycleStepItem,DiagramNodeItem,FileTreeNode,TerminalTab}.tsx` |
| **W12-4** | routes WP-A | **new files only:** `$APP/(modules)/{error,not-found}.tsx`, `$APP/{(hub),(studio),(docs),(com-docs)}/error.tsx`, `$APP/(modules)/(workspace-{admin,billing,marketplace,hrms,party-kernel,plugins})/loading.tsx` |
| **W12-5** | routes WP-B | `$APP/layout.tsx`, `$APP/global-error.tsx`, `$APP/not-found.tsx`, `$APP/(modules)/{layout,loading,page}.tsx` |

**W12-1:** `CommercialSidebar`'s ten `categoryColors` point at `--commercial-accent-*` vars that are **never defined**, so `--cat-accent`/`--item-accent` are unset on every category button — the entire colour-coded sidebar affordance is dead (S10). `NAV_SECTIONS` hardcodes 46 English strings. The mega-menu opens on `mouseEnter` of a plain div with a raw `zIndex:98` click-catcher and no focus management. The footer ships two dead `href="#"` links.

**W12-2:** replace all five hand-built tables with the `Table` primitives and **delete the now-dangling `.docs-api-table`/`.docs-matrix-table`/`.docs-table`/`.docs-schema-*` skin rules from `docs.css` rather than leaving them orphaned.** The primitive's density comes from `settings.spacingSize` and may render denser than the current hand-tuned padding — screenshot. `TechnicalDocsView`'s reader toolbar uses `title=` as the only name on five controls and a hand-built English 404.

**W12-4 is the highest-leverage route fix in the plan (S16).** `find src/app -name error.tsx` currently returns **nothing**. Each new `error.tsx` is `"use client"`, takes `{ error, reset }`, logs via `appLogger`, and returns `<ErrorMessage message={t("common.error")} onRetry={reset}/>`. Group `loading.tsx` files compose `Skeleton` + `SectionState` — **never `animate-pulse`**. Depends on W0-2 (the boundary's `t()` and dot-key contract).

**W12-5:** root `metadata.title` becomes `{ default: "SCRIPE", template: "%s | SCRIPE" }` — **this makes every downstream package's title edit mandatory in the same release, or titles read "Admins | SCRIPE | SCRIPE".** Emit `<html lang dir>` server-side from a cookie (today the first paint of every page is unlabelled and LTR). `global-error.tsx` renders its own `<html>` **with no `.dark` class**, so a dark-theme user hitting a fatal error gets a white flash. `(modules)/loading.tsx` is 56 lines of hand-built skeleton with 17 legacy tokens and an unmeasured `opacity-35` veil.

**Wave 12 verify:**
```
rg --files src/app -g 'error.tsx' | wc -l                                    → ≥ 6
rg -n "\-\-commercial-accent" src                                            → 0
rg -n "<table|<thead|<th |<td " $DOCS                                        → 0
rg -n "docs-api-table|docs-matrix-table|docs-schema-" $DOCS/styles/docs.css  → 0
rg -n "\| SCRIPE" src/app | wc -l                                            → 0 after W13/W14
rg -n "animate-pulse" src/app                                                → 0
```

---

### WAVE 13 — Routes, part 1 (5 packages, parallel — path-disjoint by construction)

| Package | Source | Owns |
|---|---|---|
| **W13-1** | routes WP-C | `$APP/(hub)/**`, `$APP/(studio)/**`, `$APP/(docs)/**`, `$APP/(com-docs)/**` (11 files) |
| **W13-2** | routes WP-D | `$APP/(modules)/(workspace-admin)/{admins,analytics,audit,communication,compliance}/**` (18 files) |
| **W13-3** | routes WP-E | `$APP/(modules)/(workspace-admin)/{customization,integrations,overview,profile,recycle-bin}/**` (12 files) |
| **W13-4** | routes WP-F | `$APP/(modules)/(workspace-admin)/{roles,security,settings,tenants,user-groups,users}/**` (17 files) |
| **W13-5** | routes WP-G | `$APP/(modules)/(workspace-billing)/entitlements/{analytics,billing-hub,commission-*,commissions,edition-categories,editions}/**` (12 files) |

**Uniform contract for every route file in Waves 13-14:**
1. **Delete the nested `<main>`** — `nexus-layout.tsx` L270 already emits `<main id="nexus-content">`; 120 routes currently produce two `main` landmarks.
2. `moduleName="Admin Management"` → a stable dot-key (`identity.admins`). The boundary now resolves it through `t()` (W0-2); a raw English display string would leak straight back into the crash heading.
3. Strip the trailing `" | SCRIPE"` from every `metadata.title` — the root template (W12-5) supplies it. This also fixes the two `" | Scripe"` mis-casings in `user-groups`.
4. Change nothing else. These are thin wrappers and must stay thin.

**Package-specific blockers:**
- **W13-1:** `hub/page.tsx` forces a three-stop hex gradient (`#0A0E1A`/`#0D1225`) as an inline style — a dark canvas in light theme. Move the single `<main>` into `(hub)/layout.tsx` and delete the duplicate metadata. Add `generateMetadata` to both `[...slug]` catch-alls (today every doc page and every public commercial page shares one tab title and one OG description).
- **W13-2:** `compliance/dsr/[id]` and `compliance/reports/[id]` type `params` as a plain object and read `params.id` synchronously — **broken at runtime under Next 16.2.5.** Convert to `Promise<{id:string}>` + `await`, copying `tenants/[id]/page.tsx` L16-21 exactly.
- **W13-3:** `integrations/apikeys/[id]` is the only `"use client"` page route, has no metadata, no boundary, and a dead `use(params)` whose result is discarded — **so the route's `[id]` never reaches the view.**
- **W13-4:** `roles/[id]` declares a dynamic segment but takes no `params` and renders `<RoleDetailView/>` with zero props.
- **W13-5:** `billing-hub` hand-rolls its Suspense fallback as `text-muted-foreground` + the hardcoded English `"Loading billing console..."`.

**Wave 13 verify:**
```
rg -n "<main" src/app/\(modules\)                                                    → 0
rg -n "params\s*\}\s*:\s*\{\s*params:\s*\{" src/app                                  → 0
rg -n "\| SCRIPE|\| Scripe" <wave paths>                                             → 0
rg -n "moduleName=\"[A-Z][a-z]+ " <wave paths>                                       → 0 (dot-keys only)
rg -n "#[0-9a-fA-F]{6}|use\(params\)" <wave paths>                                   → 0
```

---

### WAVE 14 — Routes, part 2 (6 packages, parallel — path-disjoint by construction)

| Package | Source | Owns |
|---|---|---|
| **W14-1** | routes WP-H | `$APP/(modules)/(workspace-billing)/entitlements/{features,invoices,leads,onboarding,overrides,payouts,platform-stripe,signup-content,subscriptions}/**` (10 files) |
| **W14-2** | routes WP-I | `$APP/(modules)/(workspace-billing)/entitlements/{tenant-feature-definitions,tenant-plans,user-subscriptions}/**`, `(workspace-billing)/{my-payment-methods,my-stripe-account,my-subscription,payment-gateways}/**` (14 files) |
| **W14-3** | routes WP-J | `$APP/(modules)/(workspace-hrms)/hrms/**` (8 files) |
| **W14-4** | routes WP-K | `$APP/(modules)/(workspace-party-kernel)/party-kernel/**` (8 files) |
| **W14-5** | routes WP-L | `$APP/(modules)/(workspace-marketplace)/marketplace/**` (10 files) |
| **W14-6** | routes WP-M | `$APP/(modules)/(workspace-plugins)/plugins/**`, `(workspace-media)/media/**`, `(workspace-custom-fields)/custom-fields/**`, `(workspace-work-management)/work-items/**`, `(workspace-analytics)/dashboard/**` (11 files) |

**Blockers:**
- **W14-1:** `entitlements/payouts/page.tsx` is a four-line bare view import — **no metadata, no `ModuleErrorBoundary`, no `<main>`. A money-movement route with zero error containment.**
- **W14-2:** `tenant-plans/[id]/edit` reads `params.id` synchronously **and** has no boundary and no metadata description; `tenant-plans/create` is a multi-step wizard with no boundary — a mid-flow crash discards all entered plan data.
- **W14-3 / W14-4** are raw CLI-generator output. **Three passes, in this order:** (1) formatter only, as an isolated commit — zero indentation and split imports make every diff unreadable today; (2) copy — replace `"StaffMembers | SCRIPE"`/`"Manage staffMembers"`, `"PartyOrganizations"`/`"Manage partyOrganizations"`, `"Manage Hrms"`, `"Manage PartyKernel"` (16 placeholder titles/descriptions leaking PascalCase and camelCase identifiers into the browser tab); (3) the uniform contract, giving each route a distinct dot-key instead of the shared `moduleName="Hrms"`/`"PartyKernel"`. **Then fix the CLI page template in the same wave or this regresses on the next scaffold.**
- **W14-5:** three shipped, nav-reachable stubs (`my-earnings`, `my-profile`, `my-submissions`) each hand-roll a `text-2xl` h1 + a muted paragraph ending "This feature is coming soon." — all hardcoded English, no `EmptyState`, no action. `my-profile`'s h1 contradicts its own metadata title. These become the second `PageHeader` + `EmptyState` adopters.
- **W14-6:** add a route-local `error.tsx` beside `plugins/[installationId]/page.tsx` — it hosts third-party plugin UI through the `PluginFrame` postMessage bridge and is the single most likely uncaught failure in the app.

**Wave 14 verify:**
```
rg -n "Manage [a-z]|Manage [A-Z][a-z]+[A-Z]" src/app                        → 0
rg -n "ModuleErrorBoundary" src/app/\(modules\) --files-without-match        → 0
rg -n "coming soon|Coming Soon" src/app                                      → 0
scripe gate src/app                                                          → exit 0
```

---

## 4. RISK REGISTER

| # | Risk | Blast radius | Guard |
|---|---|---|---|
| **R1** | **Settings migration.** Collapsing `SelectStyle` (26 → 1) type-checks against **persisted** user values; a stored `"cyberpunk"` fails at runtime. | Every user with a saved workspace setting | W1-1 **must** ship a `migrateStoredSettings` clause normalising all 26 legacy values to `"default"` **in the same commit** as the type change. Manual test: seed localStorage with `"phoenix"`, reload. |
| **R2** | **Forms that must still submit.** `GenericModal`/`GenericForm` (every CRUD create+edit), `CreateLeadDialog` (`PhoneInput` takes an `error` prop, not `aria-invalid`), `TemplateFormView` (create *and* edit share one component), `WebhookForm`, `TenantDialogs`, `CreateTenantStep1-3`, `DefinitionFormDialog`, `DynamicSettingsForm`, `ConfigBuilder`. | ~93 forms | Never rename a `FieldConfig.name` or a `<select>`/`<option>` `value` — they are API payload keys. After every Form-anatomy migration, **submit the form for real** (create AND edit paths) before the wave gate. Keep `isValidPhoneNumber` wired through the zod schema. |
| **R3** | **Security-sensitive surfaces.** One-time plaintext API key (`GeneratedKeyDialog`, `RotateKeyDialog`), webhook HMAC signing secret (`WebhookSecretPanel`), tenant gateway secret fields, 2FA setup/disable/backup codes, `OAuthConsentView` (public third-party consent), `route-guard`, `permission-gate`, `PluginFrame` origin checks, preview-shell `postMessage` whitelists. | Credential exposure | Change **labels, tokens and a11y wiring only**. Never alter *when* a secret is rendered, the masking logic, the copy path, the origin check, the `VALID_SETTINGS_KEYS` whitelist, or `route-guard`'s gate logic (L245-317). Add no logging near a secret. Re-run the auth/permission smoke suite at the end of Waves 5, 7 and 9. |
| **R4** | **Payment and subscription flows.** `CheckoutDialog` (countdown + gateway session), `GatewaySelectionStep`/`GatewaySelectionDialog` (double-submit opens two checkout sessions), Cancel/Suspend/CancelGateway confirms, `payouts`, `commission-invoices`, `PaymentWallDialog`, `GracePeriodBanner`, Stripe Connect onboarding. | Revenue + irreversible tenant state | Converting `Dialog`→`AlertDialog` keeps the same `open`/`onOpenChange` contract — **no viewmodel edits**. Add the in-flight dismissal lock (`confirmation-dialog.tsx` L112-118) so Escape cannot orphan a half-finished cancel. Add a `disabled`/`loading` state to gateway buttons. If `checkoutExpiresAt` cannot be added to the viewmodel in-wave, reset the interval from a prop rather than mount time and **flag the follow-up** — do not silently keep the mount-time countdown. |
| **R5** | **Destructive actions currently firing with no confirmation.** `CustomizationSection.rollback` (irreversible tenant-wide branding revert), `TrustMarksSection`/`CustomerLogosSection` delete, `SubmissionsView.reject` (with a hardcoded English note), `ActiveOverridesList` remove, `BuilderPanel` delete-template, menu delete. | Irreversible tenant data loss | Each gets `ConfirmationDialog` with the correct `variant` and an `isLoading` lock. `SubmissionsView` must collect the reviewer note in a `Textarea` — **never submit a note on the admin's behalf.** Do not weaken the DSR erasure `"CONFIRM"` typed-token guard. |
| **R6** | **Deleting `\|\| "English"` before the AR key exists.** Turns "English everywhere" into "raw dot-paths everywhere". | Every localized surface | For every fallback removed, assert the key exists in **both** `.en.ts` and `.ar.ts` in the same commit. Wave gate grep: `rg -n 't\("[^"]+"\)\s*\|\|' <paths>` → 0 **and** a key-parity check between the EN and AR shard. |
| **R7** | **Root metadata template + title stripping split across waves.** W12-5 adds `template: "%s \| SCRIPE"`; W13/W14 strip the suffixes. If they ship apart, every tab reads `"X \| SCRIPE \| SCRIPE"`. | 126 pages | W12-5 and W13/W14 ship in the same release train. If W12-5 must ship alone, land the template **last** in that release. |
| **R8** | **`<html dir>` written server-side (W12-5) vs `LanguageProvider`'s effect (existing) and `DocsI18nProvider`'s new effect (W2-4).** Two writers → hydration warning or a flash. | Every page in Arabic | Make each provider a no-op when the attribute already matches the target. Smoke-test a hard refresh on `/overview` and `/docs` in Arabic and confirm zero hydration warnings. |
| **R9** | **`PageHeader` adoption inside embedded tabs.** `DashboardView` embeds `AuditView`, `SecurityDashboardView`, `TenantAnalyticsView` as tabs; `TenantDetailPage` embeds `AdminsView`. Naive adoption renders two page headers. | 4 dashboards, tenant detail | Gate the header on the existing `isStandalone`/pathname check, or lift it to the route page. Screenshot both the standalone route and the embedded tab. |
| **R10** | **`Table` primitive density and skin change.** Swapping ~14 hand-built tables moves padding onto `settings.spacingSize` and the `[data-table-style]` skins; hand-tuned rows will shift. | 25 tables | Screenshot each converted table at `compact`, `default` and `comfortable`; verify pagination and sort still bind to the same viewmodel fields. Delete the orphaned `.docs-*-table` CSS rather than leaving it dangling. |
| **R11** | **dnd-kit / HTML5 drag handlers.** `DashboardBuilderPanel` `PaletteItem`, `DraggableCanvasItem` (hand-written RTL sign inversion + zoom-compensated transform), `MenusView`/`MenuTreeItem` 3-zone drop maths, `BlockPanel`, `LeadsKanbanView`. | Builder + menu reordering | When converting a draggable `<div>` to a `<button>`, keep `{...listeners} {...attributes}` on the **same** element. Never touch the drop-position arithmetic or the `dragCounterRef` bookkeeping. Manual drag test per file. |
| **R12** | **Deleting files that are barrel-exported.** `FeatureDefinitionPageHeader`, `StatPill`, `TokenPanel`, `CommercialSubNav`, `InvestorLandingView`, `DocsIcons`, the four zero-consumer comparison cells, the four orphan `my-subscription/*` cards, `$CORE/ui/layout/shared/*`. | Build break | Grep the module barrel (`index.ts`) **and** `@modules/*/core` re-exports before every deletion; re-run the grep after. `my-subscription/*`: **confirm with the product owner** — they may be a half-landed redesign; if so, invert the package. |
| **R13** | **Cross-package prop contracts.** `TenantPlanDetailView`→5 tabs (~25 props), `EditionDetailView`→`FeaturesTab` (~18 props), `AdminsView` `tenantId`, `CascadeDeleteDialog`/`CascadeStatusDialog` `itemName`, `RecommendationBadge` `{label,size}`, `BooleanIndicator`/`ComparisonColumnHeader`/`CategorySectionHeader` (cross-module via the comparison barrel), the three tenant-plan wizard steps (`{form, updateForm, t}`). | Cross-cluster build breaks | These props are **frozen** for the duration of the plan. A package that needs a new prop adds it as optional and files a follow-up. `PricingTab` is `memo()`'d — keep the props object shape stable. |
| **R14** | **Viewmodels gaining `error`/`refetch`.** ~12 packages add fields to `use*ViewModel` files that are outside their nominal presentation ownership. | Duplicate edits | Each such viewmodel is named explicitly in exactly one package's file list (W4-6 `useAnalyticsViewModel`, W9-4 `useTemplateFormViewModel`, W11-1 `usePermissionsViewModel`, W11-3 `useOverridesViewModel`/`useTenantGatewaysViewModel`, W6-3 `useConnectViewModel`, W5-1 `useOAuthAppsViewModel`, W4-1 `useIdentityProvidersViewModel`, W10-2 `useTenantFeatureDefinitionsViewModel`). No other package may edit them. |
| **R15** | **Frozen surfaces.** `src/modules/shared/auth/**` and `src/app/(auth)/**`. Several packages sit adjacent (`ForceChangePasswordView`, `ActivateWorkspaceView`, `SSOButtonPreview`, `LoginPreviewShell`, `theme-switcher` — which is also imported by signup). | Product-owner order | No package may read or edit the frozen trees. If `theme-switcher` is consumed by an auth surface, split it: a product (nx) variant and an untouched `--sx-*` variant inside the frozen tree. `--sx-*` tokens may be **referenced**, never redefined, and never given hex fallbacks. |
| **R16** | **File-length exceptions used as a licence to skip work.** `ConsentView`, `ReportsView`, `LeadsView`, `StripeTransactionsLog`, `DeliveryLogTable`, `DeadLetterQueue`, `TenantSubscriptionCard`, `widgets.tsx`, `DashboardBuilderPanel`, `AppDetailView`, `TwoFactor*Dialog`, `DefinitionFormDialog`, `AuditExportDialog` carry `FILE-EXCEPTION`/`UI-EXCEPTION` comments. | Silent non-compliance | The exception covers **length and density only** — never tokens, motion, i18n or semantics. Composing the primitives shortens most of these; where it does not, extract a child component rather than growing the file. |
| **R17** | **Generator template regression.** The HRMS and party-kernel route defects (16 files) and the module scaffolds that produced them will re-emit on the next `scripe generate`. | Future waves | W14-3/W14-4 fix the CLI page template in the same wave. Add a gate step: run the generator into a scratch dir and pipe the output through `scripe gate`. |

---

## 5. WHAT "DONE" LOOKS LIKE

After Wave 14 the following must all hold across `src/**` (auth excluded):

```
scripe gate src                                                          → exit 0
rg -n "(text|bg|border|from|to)-(gray|slate|zinc|neutral|stone|red|orange|amber|yellow|
   lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]" src → 0
rg -n "text-muted-foreground|bg-muted|bg-card|bg-background|border-border" src            → 0
rg -n "rounded-\[|shadow-(sm|md|lg|xl|2xl)\b|drop-shadow|backdrop-blur|z-\[" src          → 0
rg -n "animate-(pulse|bounce|ping|spin)" src -g '!**/skeleton.tsx' -g '!**/loading-spinner.tsx' → 0
rg -n "transition-all|duration-\[|duration-(300|500|700|1000)|ease-(in|out|linear|in-out)" src → 0
rg -n "\b(ml|mr|pl|pr)-[0-9]|text-(left|right)|space-x-|border-(l|r)\b" src               → 0
rg -n "<table|<thead|<tbody|<th |<td |<input |<textarea |<select " src -g '!**/core/ui/**' → 0
rg -n 't\("[^"]+"\)\s*\|\|' src                                                            → 0
rg -n "#[0-9a-fA-F]{6}" src                                    → only in files carrying // COLOUR EXCEPTION
rg -n "language === \"ar\" \?|isRtl \? \"" src                                             → 0
rg -n "h-4\.5|w-4\.5|p-4\.5|ml-10\.5|py-4\.5|ring-dashed|bg-\$\{|text-\$\{" src            → 0
rg --files src/app -g 'error.tsx' | wc -l                                                  → ≥ 6
rg -n "<main" src/app/\(modules\)                                                          → 0
rg -n "params\s*\}\s*:\s*\{\s*params:\s*\{" src/app                                        → 0
```

Plus: EN/AR key parity across every shard; screenshots of every touched route in dark and light, EN and AR; and `page-header.tsx` with **more than one hundred** consumers instead of zero.