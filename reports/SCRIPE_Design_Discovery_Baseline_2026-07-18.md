# SCRIPE Design Discovery Baseline — 2026-07-18

**Purpose:** Repository-grounded baseline for the pre-approval visual design work package  
**Branch:** `feature/scale-up`  
**Scope:** Read-only production discovery plus isolated workbench artifacts  
**Production implementation status:** Not started

## Repository and worktree

- One root worktree was observed.
- The root repository, backend submodule, and frontend submodule were materially dirty before design discovery.
- Existing modified and untracked files were treated as owner work and preserved.
- Discovery output was isolated under `docs/design/scripe-visual-workbench/agent-output/` plus this new baseline report.
- No existing progress-ledger, blueprint, application, module, migration, API, locale, or production test file was edited by this work package.

## Authority and target state

- `AGENTS.md` and the current Sports Operations OS master stack govern target direction.
- Repository code/configuration/tests remain as-built truth.
- `README.md`, `PRODUCT.md`, and historical Football Academy-first/glassmorphism language are stale where they conflict with current governance.
- The current design target must serve Venue, Academy, and Football Intelligence without merging their domain ownership.

## Frontend inventory

| Area | Evidence status | Baseline |
|---|---|---|
| Routes | Verified static | 145 `page.tsx` files and 145 unique URLs |
| Module routes | Verified static | 120 |
| Auth routes | Verified static | 18 |
| Shared UI source files | Verified static | 221 |
| Theme systems | Verified static | Four overlapping systems: semantic Tailwind/Radix variables, `next-themes`, 61-setting runtime customization, and separate `--sx-*` Auth/Vault variables |
| Locale pairs | Verified static | 78 English/Arabic pairs |
| Locale parity/usage | Automated evidence | `scripe validate-locales` reported 10,780 registry keys, zero EN/AR parity gaps, 30 undefined edition-comparison usages, and 5,919 dead keys; command exits nonzero |
| Browser E2E inventory | Verified static/list evidence | Two Playwright spec files; seven scenarios multiplied across Chrome/Firefox; not currently a package/CI gate |
| Unit/component tests | Verified static | Vitest/jsdom/Testing Library; 13 test files observed |
| Storybook | Verified static | Storybook 10 with a11y/chromatic/vitest/docs addons; one story and no theme/RTL decorators |
| Accessibility automation | Missing | No axe, jest-axe, pa11y, visual-regression, or screenshot assertion gate found |

## Current visual-system evidence

- Light defaults use a lavender canvas/card/border family; dark defaults use violet-black surfaces.
- Primary is violet/purple in both themes; default radius is 0.75 rem; brand-colored shadows are part of the elevation system.
- The production source contains extensive hard-coded visual escape hatches, including raw palette classes, gradients, glows, backdrop blur, colored shadows, inline styles, and multiple CSS variable namespaces.
- High-leverage shared surfaces include Button, Card, Badge/status, Input, Select, Dialog/Drawer, GenericTable, GenericForm, GenericModal, GenericCrudView, charts, and calendars.
- Current default Card and table/modal behavior encode visual opinions such as blur, hover elevation, or focus suppression that must be audited before token-only migration.

Detailed evidence: `docs/design/scripe-visual-workbench/agent-output/01-current-ui-audit.md`.

## Runtime state

**Status:** Broken for valid visual baseline capture.

- Existing local `next start -p 3000` returned `/login` HTML.
- The browser received failures for the referenced Next.js CSS/chunks; rendered body text, forms, inputs, and buttons were all zero.
- `.next` content had been rewritten after the server process started and no matching build identity/chunks were available.
- Restarting or replacing that existing service was not authorized; the process was preserved.
- Blank desktop/light/dark/narrow captures and a diagnostic JSON were retained as negative evidence.

This is an environment/runtime mismatch, not evidence that the source route is intentionally blank.

## Backend, migrations, providers, and infrastructure

| Area | Status in this design work package |
|---|---|
| Backend build/test state | Unverified; out of scope for pre-approval design discovery |
| Database migration/provider parity | Unverified; no migration or schema change proposed |
| API/domain behavior | Preserved; no implementation change |
| Authentication/tenant authorization | Static UI assumptions only; backend remains authoritative |
| Provider runtime | Unverified; not required to compare isolated visual directions |
| Infrastructure/deployment | Unchanged |

These labels are intentionally honest. Design prototypes do not prove backend, migration, provider, permission, feature, or quota completion.

## Design work-package state

| Deliverable | Status |
|---|---|
| Goal and constraints | Verified artifact |
| Current UI audit | Verified static evidence; runtime limited as above |
| Route/state inventory | Verified static evidence |
| Skill/tool inventory | Verified artifact |
| Three distinct directions | Implemented as isolated code-native prototypes |
| Theme/RTL/narrow/non-happy matrix | 42 regenerated screenshots passed structural browser checks; 21/21 direction × seed-workflow contract scenarios also passed |
| Direction evaluation | Complete; owner decision pending |
| Accessibility/RTL/responsive audit | Complete for current static evidence and prototype structure |
| Production implementation plan | Intentionally not started until direction approval |
| Production refactor | Intentionally not started until direction approval |

## Current risks

- P1 dialog focus suppression and return-focus behavior.
- P1 manual/fragile background inerting in `GenericModal`.
- P1 client-only `lang`/`dir` initialization.
- P1 lack of automated accessibility/visual regression gates.
- P2 duplicate/nested main-landmark risk.
- P2 broad physical left/right utility review surface for RTL.
- P2 shared UI and customization sprawl can dilute any approved direction unless the compatibility contract is decided first.
- P2 current runtime cannot provide a valid before-state until a restart/rebuild is authorized.

## Current work package and next safe action

**Current package:** Design discovery and direction selection.  
**Next safe action:** Owner reviews Directions A/B/C and explicitly approves one direction or the bounded hybrid.  
**Stop condition:** No production visual refactor, migration plan execution, or broad component change before that approval.
