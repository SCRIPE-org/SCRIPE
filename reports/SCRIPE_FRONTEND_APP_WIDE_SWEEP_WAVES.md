# SCRIPE Frontend — App-Wide Design-Bar Sweep (Task #25, Waves 16+)

**Status:** COMPLETE (2026-07-26). Waves 16a-22 all executed, gated
(tsc/eslint/build/locale-validate), and committed. Every package in
`src/**` is now at the same `--nx-*` token/RTL/motion/a11y bar established
by the core component rewrites (Switch/Select/Form). Commits:
`66564fd5` (16a), `93f267a1` (17), `93ff6785` (18), `b2745b12` (19),
`e304319b` (20), `6cbf33fe` (21), `f01793e3` (22, final), `feac90b5`
(post-sweep follow-up — resolves the ColorTheme-vs-workspace-hue open
question below; see resolution note).

One item deliberately NOT touched, pending explicit product-owner
authorization (see below) — not token-hygiene work:
1. `layout-group.tsx` — genuinely un-audited for design-bar compliance.
   This is a known gap, not a confirmed-clean file — do not treat its
   absence from the wave list as a pass.
2. `LoginPreviewShell.tsx` structural chrome — frozen-surface-adjacent
   (R15), needs the same sign-off as `src/modules/shared/auth/**`.

Also excluded, confirmed false positives (not violations, no action
needed): `src/modules/shared/docs/src/presentation/styles/commercial.css`
and `docs.css` — their remaining grep hits are either the commercial
page's own scoped `--com-*` token system or an already-correct
`var(--nx-shadow-sm)` reference; `tenant-plans.en.ts`/`tenant-plans.ar.ts`
— a `colorPlaceholder: "#3b82f6"` example value, not styling.

**Original plan below, retained for history.**

---

**Status (superseded, see above):** Active. Continuation of the 15-wave master remediation plan
(`reports/SCRIPE_FRONTEND_MASTER_REMEDIATION_PLAN.md`), extended to the rest
of `src/**` per explicit product-owner confirmation (2026-07-26): "App-wide
design-bar sweep... every package at the same bar as Switch/Select/Form."

**Baseline:** re-ran the master plan's section-5 "WHAT DONE LOOKS LIKE" grep
suite against the whole tree (auth frozen zone excluded). Raw count: 276
files, ~2,935 hits. After removing comment-only matches, a real bug in the
`t()||fallback` grep pattern itself (it also matched any `.closest("...")`-
style call ending in a literal `t(`), and legitimate content-color exemptions,
confirmed real remaining work: **210 files, ~1,930 hit instances, 42
packages.**

## Excluded from every wave — confirmed exempt, do not "fix"

| File(s) | Reason |
|---|---|
| `src/app/globals.css` | Token/status *definitions*, not a consumer. |
| `src/core/ui/tokens/brand.ts` | Signup-theme-only, frozen-adjacent per R15 — needs the same authorization as `src/modules/shared/auth/**`, not a normal wave item. |
| `src/modules/admin/customization/branding/src/domain/**`, `.../data/**` (StudioDraft, ThemeBundle, CanvasComponent, LayoutTemplates, DemoBundles, ThemeBundleMapper) | Literal preset color content for the theme-builder feature — the domain model IS a set of user-chosen colors. |
| `src/modules/analytics/monitoring/dashboard/src/domain/entities/DashboardThemeConfig.ts` | Same — chart-theme preset content. |
| `src/core/settings/dom-applicator.ts` (fallback color lines only) | Literal fallback defaults for a user-customizable gradient. |
| `src/modules/shared/docs/src/data/content/**` | Documentation prose quoting code samples, not live styling. |
| `src/core/ui/brand-icons.tsx` | Sanctioned `// COLOUR EXCEPTION` — real third-party brand marks. |
| `src/core/ui/rich-text-editor/ColorPickerField.tsx`, `EditorToolbar.tsx` | Content-color pickers for user-authored email/template content — the chosen hex is exported into third-party mail clients, so `--nx-*` tokens (this app's own theme) would be actively wrong. Both already carry explanatory comments; `ColorPickerField.tsx` carries the literal `// COLOUR EXCEPTION` marker. |
| `src/app/(auth)/terms/page.tsx`, `src/app/(auth)/privacy/page.tsx` | Frozen sign-in-mirror surface, out of design-bar scope per product owner order. Inside the frozen `src/app/(auth)/**` boundary — not opened, read, or modified for this exclusion entry. |
| `src/core/settings/presentation/views/settings/groups/appearance-group.tsx`, `layout-group.tsx` | Same class of exemption — literal Tailwind swatch strings ARE the preview content for a personal-theme picker, not chrome. **See open question below.** |
| `src/modules/admin/customization/branding/src/presentation/components/LoginPreviewShell.tsx` (structural chrome only — `backdrop-blur-xl`, `--login-border`) | Mirrors the frozen login page's real appearance; retokenizing needs the same product-owner sign-off as the frozen surface itself. Its `t()\|\|fallback` bugs are NOT exempt and should be fixed normally in whichever wave reaches it. |

## Open question — resolved (2026-07-26, commit `feac90b5`)

`appearance-group.tsx`'s personal `ColorTheme` picker (scripe/purple/blue/...)
set `data-theme` → the legacy `--primary` HSL variable (the pre-`nx-*`
system, still defined in `globals.css` as a 14-preset engine). Real
`--nx-accent` — what every migrated component reads — is driven by
`--workspace-hue`/`--workspace-chroma`, set by `WorkspaceProvider` from the
tenant/workspace's own brand, not by this personal setting.

Investigation found one real remaining `--primary` consumer in the migrated
tree: `core/ui/layout/shared/nav-icons.tsx`'s 4 topbar panel-toggle SVGs
(everywhere else already reads `--nx-accent` via the safe
`var(--nx-accent, hsl(var(--primary)))` fallback chain, which never actually
fires since `--nx-accent` is always defined).

**Resolution (product-owner decision, "add a customized-flag"):** the
personal ColorTheme picker stays wired, but only as an explicit opt-in
override, not a silent one:
- `Settings` gained `colorThemeCustomized: boolean` (default `false`).
- `dom-applicator` only writes the `data-theme` attribute (and thus flips
  `--primary`) once `colorThemeCustomized` is `true` — otherwise
  `--workspace-hue`/`--workspace-chroma` remain the sole accent source, so
  white-labeled tenants are never silently overridden by the `"blue"`
  default.
- `appearance-group.tsx`'s primary-color picker sets the flag on select and
  exposes a "Reset to workspace brand color" action once set.
- `nav-icons.tsx` migrated its 4 SVGs onto the standard
  `var(--nx-accent, hsl(var(--primary)))` chain.

Net effect: the studio/personal `colorTheme` setting is now preview-only
until a user explicitly customizes it (gated by `colorThemeCustomized`,
default `false`); it is not wired into the publish/tenant-brand pipeline.
Workspace brand hue remains the only source of global `--primary` for every
non-customizing user.

## Wave 17 — `core/ui` (32 files)

Foundational shared layer, done first since correctness here affects
everything downstream. Executed via Workflow, one agent per file/small
cluster, explicit false-positive guardrails (comment-only hits, legitimate
exempt content) baked into every agent's brief. Verified with tsc + eslint +
residual re-scan.

## Waves 18-22 — remaining 41 packages (~178 files)

Grouped by business domain, each wave a separate Workflow call (~15-20 agents,
above the session's "medium" default per-workflow guideline — justified by
the explicitly confirmed full-app scope):

**Wave 18 — billing/entitlements/editions cluster (20 files)**
`editions` (19) + `edition-categories` (1).

**Wave 19 — customization cluster (28 files)**
`customization/branding` presentation components only — domain/data already
excluded (18) + `customization/menus` (8) + `customization/tenant-settings`
(2).

**Wave 20 — billing/entitlements cluster, remainder (40 files)**
`tenant-plans` (14) + `leads` (11) + `billing` (3) + `user-subscriptions` (2)
+ `subscriptions` (2) + `payment-gateways` (2) + `commission-ledger` (2) +
`overrides` (1) + `payment-hub` (1) + `tenant-gateways` (1).

**Wave 21 — admin/identity + integrations cluster (46 files)**
`identity/tenants` (11) + `integrations/apikeys` (11) + `identity/roles` (5)
+ `identity/identity-providers` (5) + `identity/user-groups` (4) +
`identity/admin` (4) + `integrations/webhooks` (3) + `identity/oauth-apps`
(2) + `identity/users` (1).

**Wave 22 — remainder / tail cluster (~45 files)**
`billing/entitlements/analytics` (8) + `admin/communication/templates` (6) +
`admin/communication/message-composer` (2) + `shared/docs/src` (5, excluding
already-excluded `data/content/**`) + `shared/profile/core` (2) +
`shared/home/presentation` (2) + `plugins/plugins/definitions` (2) +
`plugins/plugins/catalog` (2) + `marketplace/marketplace/categories` (2) +
`marketplace/marketplace/app-listings` (2) + `marketplace/marketplace/{submissions,reviews,developers}`
(1 each) + `analytics/analytics/events` (1) + `admin/compliance/{reports,consent}`
(1 each) + `core/common` (2, already partly touched by wave 16a) + `app` (2)
+ `core/providers` (1) + `core/hooks` (1).

## Gate per wave

`tsc --noEmit` → `eslint` (0 errors) → residual grep re-scan (0 real hits) →
`scripe build frontend` → `scripe validate-locales` → commit → advance
superproject submodule pointer.

## Not done, deliberately

- `layout-group.tsx` — **known gap, not audited for design-bar compliance.**
  Unlike `appearance-group.tsx` (resolved above, preview-only content per the
  swatch-string exemption), this file was never actually triaged by any wave.
  Do not assume it's clean; it still needs a pass.
- `LoginPreviewShell.tsx`'s structural chrome — pending frozen-surface
  authorization, same as `src/modules/shared/auth/**` itself.
- `Storybook`/`.storybook` config and any files outside `src/**` — out of the
  master plan's stated scope.
