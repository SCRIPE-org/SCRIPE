# SCRIPE Current Product UI Audit

> Snapshot: 2026-07-18  
> Scope: current frontend source, supplied `/admins` screenshot, repository tooling, route inventory, and attempted live capture  
> Status: evidence-backed pre-approval audit; no production redesign performed

> **Execution update (2026-07-20):** the pre-approval findings below remain historical input, but execution is now active in the isolated `codex/ui-ux-bounded-hybrid` worktree. Wave 0/shared foundations and `/settings/ui-review` are implemented and gated; 145 baseline routes are catalogued, not redesign-complete. The owner branch and backend remain untouched.

> A deterministic port-3100 runtime now passes the 12-case public-login/authenticated-workbench matrix. The 2026-07-18 stale-server captures remain negative historical evidence rather than the current runtime state.

## Executive assessment

SCRIPE is not starting from a failed or empty interface. It has a broad shared component library, recognizable brand, deep product coverage, bilingual infrastructure, theme persistence, route guards, responsive patterns, and reusable CRUD/form/dashboard systems.

The main visual problem is fragmentation and distribution of emphasis. Four overlapping styling systems, an enormous runtime customization matrix, purple-tinted defaults, colored elevation, separate branded-auth tokens, raw per-route palette choices, and many theatrical variants prevent the product from presenting one calm operational language. The correct program is consolidation and selective migration—not a global violet-to-gray replacement.

## Evidence base and limitations

### Inspected

- 145 App Router pages and their shared shells/state patterns.
- Next.js/React/Tailwind/Radix/theme/i18n/test configuration.
- `src/app/globals.css`, Tailwind mappings, theme provider, settings applicator/defaults, shell/navigation styles, representative routes, and shared overlay sources.
- Source-only hard-coded styling scan across 3,180 TS/TSX/CSS files; generated/vendor directories excluded.
- Supplied `current-admins-dark.png` screenshot.
- Generated login capture attempt at dark/light desktop and dark narrow viewports.

### Runtime limitation

> **2026-07-19 execution-baseline update:** no frontend server is currently listening on ports 3000, 3100, 6006, or 6100. The running Node processes are Chrome DevTools/MCP helpers rather than Next.js. The stale next start and .next mismatch below remains historical negative evidence from 2026-07-18, not the current live-runtime state. Production visual verification still requires an agent-owned deterministic server on an isolated port.

The existing `next start` process is not a valid visual baseline. It began at 18:51, while `.next` was rewritten after 20:04 and now lacks the production `BUILD_ID`. `/login` returns HTML 200, but 17 referenced Next CSS/JS chunks return 500. The browser reports `Failed to load chunk ...`, and the DOM contains zero forms, inputs, buttons, or body text. The resulting dark/light/narrow captures are blank canvases.

Restarting that user-owned process was not approved by the execution safety reviewer. All findings below therefore distinguish static evidence, supplied screenshot evidence, and runtime-proven behavior. Additional live-route visual findings remain pending explicit restart approval.

Evidence:

- `agent-output/evidence/current-ui/login-dark-1440x900.png`
- `agent-output/evidence/current-ui/login-light-1440x900.png`
- `agent-output/evidence/current-ui/login-dark-390x844.png`
- `agent-output/tools/runtime-audit.mjs`

## Strengths worth preserving

### Shared architecture and state coverage

- `@core/ui` contains 221 shared sources: 82 primitives/composites, 101 layout files, 16 chart files, 15 rich-text files, and supporting notification/form/token/navigation files.
- High-leverage primitives are genuinely reused: Button 397 imports, Card 209, Badge 186, Input 146, Label 134, Dialog 65, Skeleton 59, Switch 49, Select 34, Tabs 27, and Table 25.
- `GenericCrudView`, `GenericTable`, and `GenericForm` already centralize many operational states and are viable migration leverage points.
- Radix primitives provide a sound base for dialogs, menus, popovers, tabs, selects, switches, tooltips, and other accessible interaction patterns when wrappers do not override them incorrectly.
- `next-themes` supports system/manual mode and tenant preference fallback.

### Product breadth and navigation model

- The app exposes 145 unique routes without duplicate URL paths.
- Runtime workspace visibility and locks are backend-driven rather than hard-coded solely in the shell.
- Route guards, permissions, tenant context, navigation, i18n, error boundaries, and workspace state are supplied centrally by `AppProvider`.
- The default Nexus shell has a clear two-rail/topbar/content structure and can serve as a controlled pilot shell.

### Localization and responsive foundations

- Current locale validation found 78 EN/AR pairs and 10,780 registry keys with zero EN/AR parity gaps, 30 undefined edition-comparison usages, and 5,919 dead keys.
- Inter and Cairo are locally hosted at 400/500/600/700 weights.
- Existing auth CSS includes 320 px reflow rules, short-height handling, coarse-pointer 44 px targets, mixed-direction OTP treatment, reduced data, reduced motion, and high-contrast hooks.
- Many pages use shared loading, empty, retry, confirmation, and responsive table/card patterns rather than inventing them per route.

### Brand recognition

- The canonical SCRIPE mark is distinctive and memorable.
- The product already has a consistent violet interaction signature.
- The supplied admins screenshot shows a coherent shell, recognizable active navigation, clear page identity, and a compact table foundation even though hierarchy needs correction.

## Systemic problems

### 1. Four overlapping visual systems

Current visual behavior is split across:

1. Tailwind/shadcn-style HSL semantic variables in `globals.css` and `tailwind.config.js`.
2. `next-themes` mode persistence.
3. A 61-setting runtime engine that writes `data-*` attributes and CSS variables to `<html>`.
4. A separate Auth/Vault `--sx-*`/`BRAND_TOKENS` system with tenant token injection and optional arbitrary custom CSS.

The supplied neutral-first token reference is not connected to runtime code. Adding it as a fifth system would worsen the problem.

Evidence:

- `SCRIPE-Frontend/src/app/globals.css`
- `SCRIPE-Frontend/tailwind.config.js`
- `SCRIPE-Frontend/src/core/providers/theme-provider.tsx`
- `SCRIPE-Frontend/src/core/settings/dom-applicator.ts`
- `SCRIPE-Frontend/src/core/settings/defaults.ts`
- `SCRIPE-Frontend/src/modules/shared/auth/signin/src/presentation/viewmodels/useLoginBrandingTokens.ts`

### 2. Current SCRIPE defaults contradict neutral-first intent

- Light SCRIPE preset: background `264 50% 96%`, card `264 60% 99%`, border `262 30% 88%`—an explicit lavender wash.
- Dark SCRIPE preset: background `240 40% 4%`, card `250 44% 8%`, border `262 40% 18%`—a violet-black surface stack.
- Primary is violet in both modes, which is appropriate for action/selection, but default moderate shadows derive from `--shadow-primary`, causing elevation itself to carry brand color.
- Shared `Card` applies `backdrop-blur-sm` by default.
- Buttons apply scale-up/scale-down transforms whenever animation is not `none`; the default animation level is `moderate`.
- `GenericTable` forces hover/elevation behavior even when global hover effects are disabled.

Evidence:

- `globals.css` light preset around 397–408; dark preset around 853–864; shadow system around 1348–1362.
- `src/core/ui/card.tsx`
- `src/core/ui/button.tsx`
- `src/core/crud/components/generic-table.tsx`

### 3. Customization breadth prevents coherence

The current contract includes approximately 23 primary palettes, 17 light backgrounds, 17 dark backgrounds, 47–50 dashboard layouts, 23 login layouts, 12+12 gradient themes, 12 table styles, 10 badge styles, multiple modal styles, and many select/switch/checkbox variants.

Some selectable modes are deliberately theatrical: glass, neon-like glows, large gradients, colored shadows, rotating/floating panels, and full-screen overlays. A product-wide approved language cannot be guaranteed until the owner decides which customization is supported, quarantined to previews/marketing/auth, migrated, or deprecated.

### 4. Semantic and raw color systems coexist at scale

Static source scan, excluding vendor/generated files:

| Pattern | Matches | Files |
|---|---:|---:|
| Hex literals | 1,758 | 160 |
| RGB/RGBA | 790 | 94 |
| HSL functions | 785 | 82 |
| OKLCH functions | 268 | 21 |
| Literal linear gradients | 182 | — |
| Literal radial gradients | 91 | — |
| Tailwind gradient classes | 567 | 110 |
| Arbitrary shadow classes | 193 | 36 |
| Standard shadow classes | 988 | 284 |
| Colored shadow classes | 255 | 33 |
| `glow` terms | 122 | 57 |
| Backdrop blur | 302 | 119 |
| Inline style objects | 1,649 | 317 |
| CSS variable uses | 2,400 | 183 |
| Semantic token color classes | 8,359 | 721 |
| Raw Tailwind palette classes | 7,682 | 389 |
| Explicit `dark:` variants | 2,329 | 206 |

The semantic foundation is substantial, but raw values remain large enough to create inconsistent states and theme drift. Counts include customization demos, yet default shared paths are also affected.

Top hotspots include `generic-select-base.tsx`, `generic-table.tsx`, `badge.tsx`, `custom-status-badge.tsx`, and the 3,779-line `globals.css`.

### 5. Shared status semantics are not centralized

- Badge and route code directly select green/red/yellow/blue/violet classes.
- API keys use violet scopes and emerald/amber/red status surfaces locally.
- Billing KPI cards use decorative semantic-colored gradients.
- Two chart stacks and multiple palettes coexist; some chart helpers hard-code dark tooltip/grid colors and rainbow gradients.
- Calendar has both DayPicker and a custom implementation with independently styled modern/glass/elegant/dark modes.

The risk is semantic drift: the same color may mean status, product context, category, or decoration depending on the route.

## Route-specific findings

### `/login`

Strengths:

- Tenant-aware branding, SSO/passkey hooks, security states, safe mode, preview mode, responsive auth rules, and 23 layout options.
- A focused auth surface may legitimately carry stronger SCRIPE expression.

Problems:

- Default Vault route still uses gradient text, glow, glass card blur, animated rings/orbs, hard-coded orb colors, multiple shadows, and a separate token system.
- Route subtree contains 39 hex values, 31 gradients, 231 inline styles, and 61 raw-palette classes.
- Tenant `customCss` can inject an arbitrary fifth-layer visual language.
- Current runtime cannot render because the user-owned Next process has stale/missing chunks; this is an environmental defect, not a visual judgment.

Direction implication: treat auth as a distinct branded moment, but simplify materials and make the form surface neutral and operationally clear.

### `/overview`

Strengths:

- Clear welcome → quick actions → stats → activity composition.
- Permission absence has an explicit minimal alternative; data components support loading and retry.

Problems:

- The route subtree has 54 hex values, 21 gradients, and 102 inline styles.
- Quick actions and KPI cards risk repeated icon-tile/card grammar and decorative color.
- Two parallel home implementations exist; the active root barrel exports the shared `HomeView`, creating migration ambiguity.

Direction implication: prioritize exceptions and work queues over a uniform mosaic of equal-weight metrics/actions.

### `/admins`

Supplied screenshot evidence:

- Canvas, rails, table container/header/rows, borders, and controls sit in a narrow purple-black tonal band.
- Text and action controls are small relative to the 1440-ish viewport.
- One data row occupies a very wide table while most of the canvas remains unused.
- Active navigation is visible, but content/chrome/elevation hierarchy is weak.
- A browser tab/bookmark chrome area is included in the reference; it is evidence of current use, not part of the product design.

Source evidence:

- `AdminsView` itself mostly uses semantic classes and delegates to `GenericCrudView`, `GenericTable`, `GenericModal`, `GenericForm`, dialogs, badges, and tooltips.
- It exposes many row and bulk actions—view, edit, impersonate, transfer, protection, status, roles, password reset, group assignment, resend, and delete—so action hierarchy and destructive separation are first-class needs.

Direction implication: this is the best dense-table pilot and should prove compact/comfortable density, row-action disclosure, bulk action behavior, selection, keyboard flow, and responsive adaptation.

### `/tenants/create`

Strengths:

- A real three-step workflow with validation, permission loading, edition absence, disabled controls, submission, success, and parent context.
- Child components are mostly semantic.

Problems:

- Twenty-nine raw-palette classes remain.
- The audit must verify laptop-height efficiency, helper/error grouping, progress clarity, and sticky action placement rather than merely centering a polished form card.

### `/integrations/apikeys`

- The secure one-time generated-key dialog and irreversible revoke confirmation are strong realistic overlay cases.
- Route subtree includes 132 raw-palette classes and 32 explicit dark variants.
- Local violet/emerald/amber/red treatments mix brand, classification, and status meaning.

Direction implication: prove neutral long-form overlay structure, sticky header/footer, focus trap/return, secure value emphasis, and a non-color-only irreversible state.

### `/entitlements/billing-hub`

- Platform/tenant tab variation and child loading/empty/error states make this a credible dashboard pilot.
- KPI cards currently use decorative semantic-colored gradients.
- Chart series use shared `--chart-1/2`, while other chart helpers use independent palettes.

Direction implication: data-first hierarchy, freshness/zero/stale/error labels, restrained chart color, and non-card alternatives for summary information.

### `/entitlements/editions/[id]`

- Thirty-five presentation files and heavy use of Button, Badge, Card, Table, Dialog, and Select make this a high-impact configuration pilot.
- It includes loading/not-found, conditional tabs, accordions/switches/forms, sticky unsaved actions, version save, direct-apply confirmation, and immediate discard.
- It contains 116 raw-palette and 338 semantic color classes plus local tab and sticky-bar styling.

Direction implication: prove configuration hierarchy, content/action persistence, tab/accordion density, reversible versus direct-apply semantics, and permission/read-only presentation.

## Accessibility defects and risks

### High-confidence static findings

1. Root `<html>` has no server-rendered `lang` or `dir`. `I18nProvider` adds both only in a client effect, risking incorrect initial language/direction and RTL flash; relevant to WCAG 3.1.1.
2. Default Nexus renders `<main id="nexus-content">`, while many route pages—including `/admins`—render another `<main>`, creating nested/duplicate main landmarks.
3. Shared `DialogContent` calls `preventDefault()` for both initial autofocus and focus restoration, overriding Radix behavior globally.
4. `GenericModal` uses `modal={false}` but manually applies inert/`aria-hidden`; its selector looks for `[data-radix-dialog-content]`, which the shared dialog does not add.
5. Drawer detection and placement rely on physical `right-0`; fallback dialog description and close assistive text include hard-coded English.
6. No runtime skip link was found even though customization models expose a skip-link setting.
7. The single Storybook icon-only button lacks an accessible name, and Storybook a11y is not CI-enforced.

### Tooling gaps

- Storybook 10 has a11y/Chromatic/Vitest addons but only one source story and no theme/i18n/RTL decorators.
- No axe-core, jest-axe, pa11y, screenshot assertions, or visual-regression assertions were found.
- Playwright screenshots only on failure; E2E is not a package script and is not run in CI.
- CI runs lint, build, and Vitest coverage but not E2E, Storybook build, accessibility, visual, locale, RTL, mobile, or WebKit gates.

## Arabic and RTL risks

- 354 tracked TSX files contain physical left/right utilities. This is an audit surface, not proof that all 354 are defects.
- Shared dialog, drawer, sheet, toast, sidebar, alerts, and generic modal code contain representative physical-direction rules.
- Drawers are hard-coded to enter from the right even in RTL.
- `lang`/`dir` arrive only after hydration.
- Chart axes/legends, calendars, breadcrumbs, stepper direction, mixed Arabic/Latin technical values, dates/currency/email, and focus order lack current browser evidence.
- Static EN/AR key parity is good, but parity does not prove native copy quality, clipping, icon mirroring, or usable RTL composition.

## Responsive and density findings

- Auth has unusually comprehensive width/height/coarse-pointer rules, but many global `!important` overrides and hidden elements at short heights make behavior hard to reason about and maintain.
- `GenericTable` includes responsive table/card behavior, but its 1,588-line implementation and forced visual effects require direct device/zoom testing.
- The supplied admins screenshot demonstrates that compact controls alone do not create good density; unused canvas and weak hierarchy can coexist with tiny text.
- Narrow support must preserve task order and action discoverability rather than shrink typography or convert every row into a decorative card.

## Generic AI/template patterns present

- Equal-weight quick-action and metric cards.
- Colored icon tiles without guaranteed stable meaning.
- Violet/lavender canvas and card tint used as material rather than interaction emphasis.
- Repeated gradients, glows, backdrop blur, colored shadows, and oversized style variant catalogs.
- Card, table, modal, calendar, badge, and select variants that prioritize visual novelty over one familiar product vocabulary.
- Auth gradient text and simultaneous orb/ring/grid/glow layers.

These patterns are not all active on every route, but the defaults and customization contract make them easy to activate and difficult to govern.

## Information-architecture issues

- `PAGE_REGISTRY` contains only 12 active menu-picker entries; one points to nonexistent `/profile`, while 134 real App Router routes are absent. It is not a trustworthy route source of truth.
- Fifty dashboard layouts and 23 login layouts make “the current UI” non-singular.
- Marketplace vendor routes and `/media` are placeholders but occupy the route inventory; they should not receive the same migration priority as active Release 1 operator workflows.
- Docs/commercial pages use a separate visual system and should not be blindly migrated with authenticated operations pages.

## Purely cosmetic findings

- Excess purple tint in current defaults.
- Brand-colored shadows/elevation.
- Decorative gradients, glows, blur, and scale interactions.
- Inconsistent radius/shadow/table/badge/select variants.
- Arbitrary icon and status palette choices.

Cosmetic findings matter, but they are lower risk than focus behavior, route-state gaps, semantic color, responsive overflow, and customization governance.

## Functional issues discovered during design inspection

- Current live frontend server is unusable because its production build artifacts were overwritten after process start; all chunks return 500.
- Shared dialog focus behavior intentionally disables both entry and return focus.
- `GenericModal`'s manual modal/inert behavior may not locate its own dialog content.
- `GenericCrudView` computes `canView`, `canUpdate`, and `canDelete` but does not use them directly in shared rendering; focused action-permission tests are required.
- Default shell and route wrappers can produce nested `<main>` landmarks.
- Page registry drift can make customization/navigation tooling misrepresent real routes.

No functional fix is authorized in this pre-approval design phase. These findings should enter a separate remediation backlog and receive focused tests before any behavior change.

## Highest-leverage design-system foundations

1. Decide the supported customization contract: preserve, quarantine, migrate, or retire theatrical operational variants.
2. Map neutral-first intent onto the existing semantic HSL variables; do not introduce a parallel token runtime.
3. Independently tune light/dark canvas, surfaces, text, borders, focus, status, overlay, and neutral shadow values.
4. Refactor Button, Card, Badge, Input, Select, Dialog, and GenericTable/GenericCrud before route-by-route styling.
5. Make Nexus the controlled pilot shell and establish one workspace-accent mechanism.
6. Centralize status, overlay, chart, and calendar semantics.
7. Add Storybook coverage for primitive states, density, light/dark, and EN/AR-RTL before broad migration.
8. Pilot `/admins`, `/integrations/apikeys`, `/entitlements/billing-hub`, and `/entitlements/editions/[id]`; treat Vault login as a related but distinct branded-auth workstream.
