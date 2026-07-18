# SCRIPE Visual Design Program — Goal and Constraints

> Status: pre-approval discovery active  
> Prepared: 2026-07-18  
> Production redesign status: **not authorized**

## One-sentence goal

Define and evidence a mature, calm, distinctive SCRIPE product interface for dense sports-operations work, then present three credible design directions for owner selection before any broad production refactor.

## User and business outcomes

- Platform administrators and tenant operators can scan, decide, and act quickly during long working sessions.
- The interface feels enterprise-credible and recognizably SCRIPE without using violet as the material for every surface.
- Light and dark themes are independently designed and equally usable.
- English LTR and Arabic RTL are equal product experiences.
- Tables, forms, wizards, dialogs, dashboards, configuration surfaces, and state feedback use a coherent shared language.
- The approved direction can be migrated through tokens and shared components without changing business behavior, permissions, routes, contracts, or module ownership.

## Current pain hypotheses to verify

- Purple-black or lavender-tinted surfaces flatten canvas, content, table, and overlay hierarchy.
- Many unrelated components share similar radius, border, shadow, and visual weight.
- Dense operational pages mix very small controls with excessive unused canvas.
- Decorative icon colors, gradients, glows, and configurable theme variants dilute semantic color rules.
- Long forms and dialogs may have unclear scroll ownership, focus behavior, grouping, and action persistence.
- Light-theme, Arabic/RTL, responsive, loading, empty, error, disabled, and permission states are less consistently evidenced than the default dark/LTR state.
- The large global CSS and theme-settings surface may make a visual migration riskier than a palette change suggests.

These remain hypotheses until supported by code, runtime, screenshots, computed behavior, or tests.

## Explicit non-goals before direction approval

- No page-by-page production restyling.
- No global color replacement or token migration.
- No change to business behavior, routes, permissions, feature gates, quotas, data contracts, or domain ownership.
- No dependency installation, sandbox weakening, Figma source-of-truth adoption, or external design write.
- No deletion or overwrite of the existing dirty entitlement, endpoint-localization, plugin, quota, test, or documentation work.
- No claim that screenshots, token JSON values, generated prototypes, marketing surfaces, or the experimental 3D mark are approved product UI.
- No post-approval implementation plan until the owner selects a direction or explicit hybrid.

## Quality bars

- WCAG 2.2 AA release floor, including text/non-text contrast, visible focus, focus not obscured, keyboard order, dialog focus, labels/errors, target size, 200% zoom/reflow, reduced motion, and color-independent status.
- Neutral-first operational canvas with restrained brand accent and meaning-driven semantic color.
- Independent light and dark theme decisions rather than mechanical inversion.
- Native English and Arabic treatment, deliberate LTR/RTL behavior, and safe mixed-direction technical values.
- Comfortable default density with compact data views where useful; no marketing-scale whitespace on operator pages.
- Complete relevant component states: default, hover, active, focus-visible, selected, checked, expanded, disabled, loading, success, warning, error, destructive, read-only, permission-restricted, and empty.
- Three directions must differ in shell, hierarchy, density, surface logic, and interaction posture—not merely hue.
- Every direction must be implementable through the repository's existing Next.js/Tailwind/Radix/token architecture or have a clearly documented migration cost.

## Approval gates

1. **Discovery gate:** repository governance, current workbench, Git state, stack, routes, tokens, components, tests, themes, localization, RTL, and current runtime are inspected.
2. **Evidence gate:** current-state audit cites routes, screenshots, source files, and observable behavior; hypotheses are labeled honestly.
3. **Direction gate:** three high-fidelity directions cover the required route/state matrix and are scored with evidence.
4. **Owner gate:** the product owner explicitly selects a direction or hybrid.
5. **Implementation-planning gate:** only after owner approval may the final design language and broad migration plan be written.
6. **Production gate:** broad token/component/page changes begin only from that approved language and plan.

## Required representative screens

1. Login/authentication.
2. Overview/dashboard.
3. Dense administrator table.
4. Tenant creation wizard or equivalent long form.
5. API-key long dialog/drawer or equivalent secure integration flow.
6. Billing/analytics dashboard.
7. Configuration/detail page with tabs, accordions, switches, and destructive actions.

## Required evidence matrix

| Dimension | Required coverage |
|---|---|
| Theme | light and dark, independently tuned |
| Locale/direction | English LTR and Arabic RTL |
| Desktop | 1440×900 and 1366×768 |
| Constrained | 1024 px layout |
| Narrow | 390×844 where supported |
| Reflow | 320 CSS px equivalent / 200% zoom |
| Preferences | reduced motion; increased/high contrast where supported |
| States | realistic data plus loading, empty or error; validation/disabled; permission/destructive where applicable |
| Interaction | keyboard focus, modal focus trap/return, overflow, sticky regions, table and form actions |

## Evidence required before production implementation

- Complete route/state inventory from code and runtime.
- Stack and tooling inventory with real versions and commands.
- Hard-coded visual-value and shared token/component dependency maps.
- Current screenshots with route, viewport, theme, locale/direction, data state, browser, and date metadata.
- Current UI audit separating strengths, systemic issues, route-specific issues, accessibility, RTL, responsive, cosmetic, information-architecture, and functional findings.
- Three high-fidelity design directions with token/component implications, accessibility posture, implementation cost, risks, and evaluation-matrix scores.
- Explicit owner approval recorded in `06-approved-design-language.md`.

## Evidence required before eventual completion

- Page-by-page migration ledger.
- Fresh lint, formatting, typecheck, unit/component/integration/E2E, production-build, visual-regression, and accessibility results appropriate to the changed scope.
- Light/dark, EN/AR, LTR/RTL, responsive, keyboard, zoom/reflow, and reduced-motion evidence for completed routes.
- Screenshot/visual-verification index and honest remaining-route/limitation list.
- Confirmation that business behavior, permissions, routes, contracts, and module ownership were preserved.

## Current governance observations

- `AGENTS.md`, `CODEX.md`, and the supplied 2026-07-18 visual workbench govern this program.
- The root `README.md` and `PRODUCT.md` retain older Football-Academy-first and glassmorphic wording; that context is superseded by the Sports Operations OS master stack and neutral-first current visual reference.
- The existing worktree is materially dirty. Discovery outputs are isolated under this directory and must not modify unrelated product work.
