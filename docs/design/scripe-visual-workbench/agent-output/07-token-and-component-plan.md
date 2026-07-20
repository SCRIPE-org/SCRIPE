# SCRIPE Token and Component Migration Plan

> Status: post-approval implementation contract  
> Design authority: `06-approved-design-language.md`  
> Stack: Next.js 16.2.5, React 19.2.4, Tailwind CSS 3.4.17, Radix primitives, CVA, `next-themes`, Vitest 4.1.2, Playwright 1.58.2, Storybook 10.3.3  
> Strategy: evolve the existing semantic-variable and `@core/ui` system; do not install or layer a replacement component library

## 1. Outcome

Create one semantic, accessible, themeable product foundation that can migrate all SCRIPE routes without changing domain behavior. Shared tokens and components must carry most of the visual change so route work becomes deliberate composition and state verification rather than repeated local restyling.

## 2. Current production reality

SCRIPE already has the correct architectural ingredients but they overlap:

1. shadcn-style HSL variables in `src/app/globals.css` mapped through `tailwind.config.js`;
2. `next-themes` mode persistence;
3. 61 runtime settings applied as root `data-*` attributes and inline CSS variables;
4. a separate auth `--sx-*` and branding-token system;
5. hundreds of route-local raw palette, gradient, shadow, blur, and inline-style decisions.

High-leverage shared sources include:

- `src/app/globals.css`;
- `tailwind.config.js`;
- `src/core/settings/defaults.ts`, `types.ts`, and `dom-applicator.ts`;
- `src/core/providers/theme-provider.tsx`, `settings-provider.tsx`, and `i18n-provider.tsx`;
- `src/core/ui/*`, especially Button, Card, Input, Select, Badge, Dialog, Drawer/Sheet, Table, Tabs, Switch, Skeleton, alerts, toasts, and charts;
- `src/core/crud/components/generic-crud-view.tsx`, `generic-table.tsx`, and shared modal/confirmation components;
- `src/core/ui/forms/generic-form.tsx`;
- Nexus/dashboard layout, navigation, breadcrumbs, page state, and module-error surfaces;
- Auth/Vault layout and branding-token adapters.

Observed defaults that the plan must correct include violet-tinted canvas/card variables, brand-colored shadows, default card backdrop blur, routine button scale animation, a shared dialog that suppresses initial and return focus, physical-right drawer detection, arbitrary overlay z-index values, and gradient-primary form actions.

## 3. Consolidation rule

The migration must reduce visual systems, not add one.

- Existing shadcn-compatible variables remain the compatibility API used by Tailwind classes and current components.
- A new semantic layer supplies their values and adds missing operational roles.
- Runtime settings map onto the semantic layer instead of bypassing it.
- Auth tokens become bounded aliases/overrides of the same foundation where possible.
- Route-local raw values are replaced only as the owning route is migrated.
- Unsupported legacy modes remain visually isolated in preview/customizer surfaces until a separate compatibility decision deprecates them.

## 4. Token hierarchy

```text
Foundation ramps
  -> semantic roles
      -> component roles
          -> state variants
```

Foundation ramps are implementation details. Product code consumes semantic or component roles. New product code must not select `violet-500`, `green-600`, raw hex, or arbitrary shadow values directly.

### 4.1 Canonical semantic roles

| Category | Canonical roles | Compatibility aliases / consumers |
|---|---|---|
| Surface | `surface-canvas`, `surface-chrome`, `surface`, `surface-raised`, `surface-overlay`, `surface-selected`, `surface-sunken` | `background`, `card`, `popover`, `secondary`, `muted`, `accent` |
| Text | `text`, `text-muted`, `text-subtle`, `text-inverse`, `text-link`, `text-on-action` | `foreground`, `card-foreground`, `popover-foreground`, `muted-foreground`, `primary-foreground` |
| Border | `border-subtle`, `border`, `border-strong`, `border-interactive`, `border-selected` | `border`, `input`, `ring` |
| Action | `action`, `action-hover`, `action-active`, `action-soft`, `action-foreground` | `primary`, `accent` |
| Status | `success`, `warning`, `danger`, `info`, each with `foreground`, `surface`, and `border` roles | `destructive` plus new status utilities/components |
| Focus | `focus-ring`, `focus-offset`, `focus-inverse` | `ring`, ring-offset utilities |
| Data | ordered categorical series, positive/negative/neutral, target/reference, grid, axis, tooltip | both Chart.js and Recharts adapters |
| Elevation | `elevation-none`, `elevation-raised`, `elevation-overlay`, `elevation-toast` | legacy shadow variables during migration |
| Shape | `radius-control`, `radius-surface`, `radius-overlay`, `radius-pill` | `--radius`, existing rounded utilities through component CVA |
| Layout | page max, readable measure, shell widths, header height, section gaps, control gaps | shell, page header, form, table, drawer |
| Motion | fast/standard/slow durations and standard easing | Radix states, navigation, feedback only |
| Layer | base, sticky, dropdown, overlay, modal, toast, tooltip | `modal-tokens.ts`, portal components |
| Density | compact, default, comfortable control/row/section values | settings adapter plus archetype-scoped context |

### 4.2 Initial canonical SCRIPE defaults

The following HSL-component values are the implementation baseline because the current Tailwind mapping consumes HSL custom properties. They are not a license for route-local HSL use. Automated contrast checks must lock or adjust them before the token wave exits.

| Role | Light | Dark |
|---|---|---|
| canvas | `220 20% 98%` | `225 24% 7%` |
| chrome | `220 17% 96%` | `224 21% 9%` |
| surface | `0 0% 100%` | `224 20% 10%` |
| raised | `0 0% 100%` | `222 19% 13%` |
| selected/soft action | `263 100% 97%` | `263 35% 18%` |
| text | `222 35% 12%` | `210 20% 96%` |
| muted text | `217 14% 38%` | `216 14% 72%` |
| subtle border | `220 14% 90%` | `220 14% 18%` |
| border | `220 14% 84%` | `220 14% 24%` |
| interactive border | `218 14% 70%` | `218 14% 34%` |
| action | `263 72% 47%` | `263 83% 72%` |
| action foreground | `0 0% 100%` | `225 24% 8%` |
| focus | `263 72% 47%` | `263 83% 72%` |
| danger | `0 70% 44%` | `0 72% 68%` |
| success | `151 59% 32%` | `151 55% 60%` |
| warning | `35 92% 36%` | `42 88% 62%` |
| info | `211 78% 42%` | `207 82% 66%` |

Status surfaces and borders use low-chroma/lightness-adjusted derivatives with explicit foreground roles; they must pass text and non-text contrast in both themes. Placeholder text uses the accessible muted-text role, not a weaker ornamental gray.

### 4.3 Shape, elevation, motion, and layer defaults

| System | Contract |
|---|---|
| Control radius | 6 px default; 8 px for large controls; pills only for tags or explicitly pill-shaped actions |
| Surface radius | 8–12 px according to object scale |
| Overlay radius | 12 px desktop; edge-to-edge or small radius on narrow/full-height presentation |
| Raised elevation | neutral `0 1px 2px rgb(0 0 0 / .06)` or border, not both decoratively |
| Overlay elevation | neutral bounded shadow, maximum useful blur; never brand-colored |
| Fast motion | 120–150 ms for hover/focus/state feedback |
| Standard motion | 160–200 ms for menus, disclosure, and selection |
| Slow motion | 220–250 ms only for dialog/drawer geometry |
| Easing | consistent ease-out quart/quint equivalent; no bounce or elastic |
| Layer scale | base `0`; sticky `20`; dropdown `40`; backdrop `50`; modal/drawer `60`; toast `70`; tooltip `80` |

`prefers-reduced-motion: reduce` and the product reduced-motion setting reduce nonessential transitions to instant or minimal crossfade. Content must never begin hidden pending animation.

### 4.4 Density contracts

Density is scoped by task, not merely by personal taste.

| Density | Use | Visual target | Interaction target |
|---|---|---|---|
| Compact | tables, schedules, attendance, receivables, audit, permission matrices | 36–40 px visual rows/controls where appropriate | interactive targets remain at least 44 px for coarse pointers via padding/hit area |
| Default | most CRUD, dashboards, operational detail | 40–44 px controls and moderate section spacing | minimum 44 px on coarse pointers |
| Comfortable | onboarding, configuration, long forms, reading | 44–48 px controls, wider group/section gaps, readable measure | same or larger |

The existing `spacingSize` and `compactMode` settings become adapters to these contracts. They must not scale typography, radius, cards, and every gap independently into incompatible systems.

## 5. Tailwind and CSS implementation shape

### Wave T0 — token test harness

Before changing token values:

1. add a token contract test that renders light/dark variables and checks required names;
2. add contrast checks for text/action/status/focus pairs;
3. add a detector for forbidden default gradients, colored shadows, and blur in canonical shared components;
4. verify existing customization values still parse and apply.

### Wave T1 — semantic source

- Create a bounded semantic-token section or imported stylesheet rather than a fifth giant cascade.
- Define `--surface-*`, `--text-*`, `--border-*`, action, status, chart, elevation, radius, motion, layer, and density roles.
- Alias existing `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, and `--ring` variables to the semantic roles.
- Map Tailwind extensions to the new semantic roles only where current aliases are insufficient.
- Preserve the `.dark`/theme selector contract used by `next-themes`.

### Wave T2 — settings compatibility

- Keep the serialized `Settings` contract stable.
- Change canonical defaults to neutral canvas/surface, neutral subtle elevation, restrained radius, no routine transform motion, and the Nexus/Operational Ledger shell.
- Update `dom-applicator.ts` so customization selects semantic roles and bounded density/motion instead of writing unconstrained visual behavior.
- Document every legacy setting as canonical, mapped, preview-only, deprecated-pending-decision, or prohibited-by-accessibility.
- Do not delete values or invalidate stored tenant settings in this wave.

### Wave T3 — auth bridge

- Map `--sx-*` tokens to canonical surface/text/action/focus/status roles where semantics match.
- Retain bounded tenant brand inputs for mark/accent but keep form surface, validation, focus, disabled, and security states canonical.
- Sanitize or constrain arbitrary custom CSS through a separately reviewed security/compatibility work package; do not silently remove it during visual migration.

## 6. Component migration contract

Each component follows RED → GREEN → REFACTOR: write a behavioral/accessibility regression test, verify it fails for the intended defect, make the smallest shared change, re-run focused and dependent suites, then migrate affected route compositions.

### 6.1 P0 shared interaction foundations

| Component / area | Current evidence | Required end state | Primary files | Required tests |
|---|---|---|---|---|
| Document locale/direction | root layout lacks authoritative `lang`/`dir`; provider mutates after hydration | authoritative initial `lang`/`dir`, correct navigation changes, no Arabic LTR flash | `src/app/layout.tsx`; i18n provider/config | server markup, hydration, locale switch, Arabic first render |
| Main/skip navigation | shell and routes may each render `main`; skip setting not proven | exactly one named main and visible-on-focus skip link | Nexus/dashboard layout and page-state wrappers | landmark count, skip activation, focus destination |
| Dialog | initial and return focus explicitly prevented; arbitrary z-index/backdrop blur | Radix title/description, sensible initial focus, trap, Escape where safe, focus return, semantic z-index, reduced motion | `src/core/ui/dialog.tsx`; `modal-tokens.ts` | keyboard cycle, initial/return focus, close, nested select/popover, zoom/overflow, RTL |
| Generic modal | non-modal/manual inert workaround reported | one modal contract with reliable background isolation | Generic modal source plus dialog wrapper | background inert, portal interaction, trigger restoration, stacked-overlay guard |
| Drawer/sheet/inspector | physical-right detection and placement | logical inline-end placement, RTL mirror, narrow full-screen detail | dialog/drawer/sheet plus inspector composite | LTR/RTL anchoring, keyboard/focus, URL state, narrow mode |

### 6.2 P1 primitive foundations

| Component | Required contract | Migration notes |
|---|---|---|
| Button | primary/secondary/quiet/destructive/link; loading announced; no routine scale; safe `asChild`; named icon targets | keep public props compatible; add variant deprecations only with call-site evidence |
| Input/textarea/label/form field | persistent label/help/error IDs; `aria-invalid`; described-by composition; read-only distinct from disabled; locale direction | build a FormField composite without forcing wholesale route rewrite |
| Select/combobox/multi-select | Radix behavior preserved; searchable/no-results/loading/error; portal safe; value clear semantics | consolidate multiple select style branches behind canonical visual variants |
| Checkbox/radio/switch | explicit labels/descriptions, focus, checked/indeterminate/disabled, no color-only state | retain existing serialized design settings through adapter |
| Badge/status | centralized neutral/category/status vocabulary; icon/text/shape; no raw route palettes | introduce semantic `Status`/`StatusBadge`; reserve Badge for labels/categories |
| Card/section | default neutral surface, no blur, no automatic hover; density through section contract | keep Card API; add `Section`, `Panel`, or variants only when composition needs differ |
| Skeleton/progress/loading | preserve geometry, `aria-busy`, no repeated live announcements | change default shared loading from isolated spinner to archetype-appropriate skeleton where safe |
| Alert/toast/error | severity, consequence, recovery, live politeness, timeout/accessibility | reconcile Radix toast, enhanced toast, and Sonner vocabulary |

### 6.3 P1 operational composites

| Composite | End state |
|---|---|
| Page header/context strip | breadcrumbs, title, description/status, scoped primary and secondary actions, responsive collapse |
| Page state | consistent loading, initial empty, filtered empty, error, permission, feature, quota, offline/stale, archived/read-only surfaces |
| GenericCrudView | stable filter/action/data/page hierarchy; permission-aware action rendering; bulk state; responsive strategy hooks |
| GenericTable | semantic header/row/selection; explicit scroll region; focus-safe sticky header; labeled actions; empty/error/loading; compact/default density |
| GenericForm | grouped fields; error/help announcement; no gradient save button; sticky actions on constrained height; logical action order; read-only mode |
| Confirmation | severity and consequence; typed/destructive confirmation only when risk warrants; trigger focus return; loading/failure/retry |
| Filter toolbar | search, filters, clear-all, result count, saved view where supported, mobile disclosure without hiding state |
| Detail header/tabs | record identity/status/actions, URL-backed tabs, unsaved-state behavior, history/evidence placement |
| Command inspector | only eligible review workflows; URL selection; selection announcement; full-screen narrow fallback |

### 6.4 P2 specialized systems

- calendars, schedules, and resource timelines;
- Chart.js and Recharts semantic adapters;
- permission/feature matrices;
- rich-text/email editors and preview;
- file/media upload and protected-state feedback;
- theme/menu studios and preview isolation;
- documentation content components;
- future Football pitch/evidence and mobile-adjacent views.

Each receives its own focused work package when first consumed; specialized behavior must not be hidden inside generic Card/Table variants.

## 7. Component state matrix

Every applicable component story/test must cover:

| Axis | Required values |
|---|---|
| Theme | light, dark; high/forced contrast where supported |
| Locale/direction | English/LTR, Arabic/RTL, mixed-direction identifier |
| Density | compact, default, comfortable where supported |
| Interaction | default, hover, focus-visible, active, selected/checked/expanded |
| Availability | enabled, disabled, read-only, permission-restricted, feature unavailable, quota reached |
| Async | loading, retrying, success, partial success, error, stale/offline where applicable |
| Responsive | desktop, constrained, narrow, 320 px/200% zoom |
| Motion | normal, reduced motion |

## 8. Accessibility implementation and evidence

- Add axe-based component checks using existing Vitest/Testing Library/Storybook capabilities; install nothing until existing package capabilities are proven insufficient and owner approval is obtained.
- Add Playwright keyboard tests for skip/main, menus, dialogs, drawers, tabs, forms, tables, and destructive confirmations.
- Test contrast programmatically for canonical token pairs and visually for gradients/images only where those remain in bounded brand surfaces.
- Manually verify NVDA/Chrome or Firefox and VoiceOver/Safari at package gates when those environments are available; record unavailable combinations honestly.
- Test 200% zoom, text spacing, 320 px reflow, coarse pointer, reduced motion, and forced colors.
- Never “fix” inaccessible custom `div` interactions with mass-added roles; use native elements or the existing accessible primitive.

## 9. Localization and RTL implementation

- Maintain the existing per-module EN/AR locale structure and repository validation commands.
- Add changed keys in both locales in the same patch; do not concatenate sentences.
- Prefer CSS logical properties and `start`/`end` semantics.
- Classify each physical left/right use as intentional physical, bidirectional technical value, or migration target.
- Add `dir="ltr"`/bidi isolation to IDs, API keys, emails, codes, account references, and other technical tokens when embedded in Arabic.
- Use `Intl` for date, time, number, currency, relative time, and list formatting.
- Storybook and browser fixtures must expose theme + locale + direction together, not as independent assumptions.

## 10. Responsive implementation

- Use component-owned container behavior where task structure, not viewport alone, determines layout.
- Preserve one explicit scroll owner per data table or wide comparison matrix.
- Do not silently hide primary status, identity, amount, time, or critical action columns.
- At narrow widths, choose one documented strategy per table: priority columns plus detail, record rows, or labeled horizontal data scroller.
- Dialogs must cap block-size and assign internal scroll; actions remain reachable.
- Sticky shell/header/form/table elements must account for focus visibility and short viewports.

## 11. Performance and Next.js boundaries

- Preserve current App Router route ownership and server/client boundaries; do not add `"use client"` to noninteractive route shells merely for styling.
- Keep data in the established repository/TanStack Query flow and client state in its current justified owners.
- Avoid new runtime styling engines, per-row providers, and settings reads in hot primitives when semantic CSS can resolve the value.
- Dynamically load genuinely heavy editors/charts only where current route behavior permits and measure before/after bundles.
- Skeletons must not create layout shift; route visual tests use deterministic data and animation-disabled capture mode.

## 12. Compatibility classification

Every current setting/component variant receives one label before removal:

- **Canonical:** directly matches the approved language.
- **Mapped:** retained API/storage value translated to a canonical semantic result.
- **Preview-only:** available in customizer/studio but not the ordinary application default.
- **Deprecated pending decision:** contradictory, but preserved until usage and migration evidence exists.
- **Prohibited invariant:** cannot override focus, readable contrast, semantic status, reduced motion, background isolation, or security presentation.

No serialized setting, public component prop, route, or locale key is deleted in the foundation wave.

## 13. Planned file sequence

1. Token contract tests and semantic token source.
2. Tailwind aliases and canonical default settings mapping.
3. Document locale/direction, skip link, and single-main shell.
4. Dialog/modal/drawer focus and layer contract.
5. Button, Input/FormField, Card/Section, Badge/Status, loading/alert primitives.
6. GenericTable, GenericCrudView, GenericForm, confirmation, filter/page-header composites.
7. Storybook theme/locale/density/state decorators and foundation stories.
8. Representative route pilots.
9. Specialized calendars/charts/editors/studios when their route waves begin.

Exact tasks, tests, and commands are expanded in `docs/plans/2026-07-19-scripe-full-ui-ux-migration.md` after the route ledger is locked.

## 14. Wave exit gates

A shared-foundation wave exits only with:

- test-first evidence for every behavior change;
- focused component tests passing;
- affected existing suites passing;
- TypeScript/build/lint checks appropriate to the changed files;
- no new hard-coded user strings or EN/AR parity gaps;
- Storybook or isolated state evidence for changed component states;
- Playwright keyboard and visual evidence at representative light/dark, EN/AR, desktop/narrow states;
- an updated route ledger naming inherited improvements and remaining route-specific work;
- no changed API/domain/module behavior.

## 15. Risks and containment

| Risk | Containment |
|---|---|
| Shared primitive regression across hundreds of imports | characterize current API first; test behavior; keep props compatible; pilot representative consumers; migrate in small patches |
| Settings/theme compatibility break | preserve serialized values; add mapping classification and tests; avoid deletion |
| Radix focus/portal regression | retain primitive behavior; test nested select/date/menu portals and focus return |
| RTL change breaks intentional physical layouts | classify before replacement; test mixed-direction values and domain-specific non-mirroring |
| Dense UI violates touch/zoom | separate visual density from hit area; coarse-pointer and 320 px tests |
| “All pages” becomes shallow restyling | route/state ledger, archetype acceptance, non-default evidence, and wave gates |
| Concurrent owner work is overwritten | clean-status checks before every edit; narrow file ownership; no destructive Git commands; pause on overlap |
| Invalid local runtime obscures regressions | establish a fresh, explicitly authorized runtime baseline before production visual capture; use isolated tests until then |

## 16. Foundation-audit refinement

The shared foundation has a very large blast radius: Button is imported by roughly 391 source files, Card by 209, and 42 route views directly render GenericCrudView. Implementation therefore begins with an opt-in operational presentation and keeps the legacy/default output stable. The new presentation is applied to the admins pilot first, then the remaining representative routes. It becomes the canonical SCRIPE default only after the eight-route matrix passes.

Before visual changes, characterize settings merge/persistence/locks/version stamps, Dialog and GenericModal focus/portal behavior, GenericSelect keyboard semantics, GenericCrudView custom-action and shortcut behavior, GenericTable scroll ownership/row identity/width classes/RTL sticky math, and Nexus tenant/theme/navigation gates. Do not edit DashboardLayout in the initial visual foundation wave unless a failing contract test proves it necessary.

## 17. Definition of done for this plan

This plan is implemented only when the shared system is canonical, every route in `08-page-migration-ledger.md` has passed its relevant state matrix, all remaining customization deviations are explicitly classified, and `11-final-report.md` contains fresh build/test/accessibility/RTL/responsive/visual evidence plus honest limitations.
