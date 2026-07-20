# SCRIPE Full UI/UX Migration Implementation Plan

> Status: active in isolated `codex/ui-ux-bounded-hybrid`; Wave 0/shared foundation and review workbench gated; eight representative Wave 1 routes next
> Required execution skill: executing-plans
> Required implementation discipline: test-driven-development
> Design authority: docs/design/scripe-visual-workbench/agent-output/06-approved-design-language.md
> Component authority: docs/design/scripe-visual-workbench/agent-output/07-token-and-component-plan.md
> Coverage authority: docs/design/scripe-visual-workbench/agent-output/08-page-migration-ledger.md

## Goal

Migrate every SCRIPE route, subpage, detail page, overlay, and applicable state to the approved Operational Ledger foundation with bounded inspectors and comfortable configuration density. Preserve routes, permissions, feature and quota enforcement, tenant context, repositories, services, API contracts, state machines, domain ownership, and current owner work.

## Architecture

Evolve the existing Next.js, Tailwind, Radix, semantic-variable, settings, repository, and module structure. Start with characterization tests and an opt-in operational presentation so high-blast-radius primitives do not change all consumers at once. Prove the representative matrix, then promote the presentation to canonical defaults and migrate route families in ledger order. Deterministic fixtures provide visual evidence; live-backend E2E remains a separate integration gate.

## Constraints

- No production behavior change before a correctly failing test.
- No new UI library or styling runtime.
- No dependency installation without a separate approval checkpoint.
- No user-owned process interruption; UI tests use an isolated server and port.
- No deletion or rename of serialized settings or public component props in foundation waves.
- No cross-module dependency that violates existing public boundaries.
- No completion claim from compilation, source existence, or prototype evidence alone.
- Run clean-status and overlap checks before every batch.
- Do not commit, push, publish, deploy, or open a PR unless explicitly requested.

## Isolation prerequisite

The repository has no configured worktree location. Before production source edits, obtain the owner choice between a project-local ignored .worktrees directory and a global isolated worktree. Do not invent or commit a convention by assumption.

## Batch A: characterization and deterministic verification

### Task A1: refresh the execution baseline

Files:

- Modify reports/SCRIPE_Execution_Progress_Ledger.md
- Modify docs/design/scripe-visual-workbench/agent-output/01-current-ui-audit.md
- Modify docs/design/scripe-visual-workbench/agent-output/10-visual-verification-index.md

Steps:

1. Check root and frontend status, revisions, submodules, Node, pnpm, processes, and ports.
2. Record that the earlier stale port-3000 process is historical negative evidence and no frontend currently listens.
3. Record local Node versus CI Node and unpinned pnpm drift without changing versions.
4. Run all workbench verifiers and save exact results.
5. Make no production source change.

Verification:

    node docs/design/scripe-visual-workbench/agent-output/tools/verify-discovery-output.mjs
    node docs/design/scripe-visual-workbench/agent-output/tools/verify-postapproval-output.mjs
    node docs/design/scripe-visual-workbench/agent-output/tools/verify-prototype-contract.mjs

### Task A2: characterize settings and shell contracts

Files:

- Create SCRIPE-Frontend/src/core/settings/__tests__/dom-applicator.test.ts
- Create SCRIPE-Frontend/src/core/ui/layout/nexus/__tests__/nexus-layout-contract.test.tsx
- Inspect before GREEN SCRIPE-Frontend/src/core/settings/dom-applicator.ts
- Inspect before GREEN SCRIPE-Frontend/src/core/settings/defaults.ts
- Inspect before GREEN SCRIPE-Frontend/src/core/ui/layout/nexus/nexus-layout.tsx
- Inspect before GREEN SCRIPE-Frontend/src/core/ui/layout/dashboard-layout.tsx

Steps:

1. Write tests for current settings attributes, variables, removal behavior, animation-frame batching, defaults, locks, and persisted-value compatibility.
2. Write shell tests for navigation readiness, tenant/workspace gates, current dimensions, landmark ownership, and shortcut ownership.
3. Run and confirm failures reflect missing test setup or uncharacterized behavior.
4. Add test-only setup where needed; do not change visual defaults.
5. Re-run until current behavior is characterized.

Verification:

    pnpm exec vitest run src/core/settings/__tests__/dom-applicator.test.ts src/core/ui/layout/nexus/__tests__/nexus-layout-contract.test.tsx

### Task A3: characterize overlays, selection, CRUD, table, and form behavior

Files:

- Create SCRIPE-Frontend/src/core/ui/__tests__/dialog-focus.test.tsx
- Create SCRIPE-Frontend/src/core/crud/components/__tests__/generic-modal-contract.test.tsx
- Create SCRIPE-Frontend/src/core/crud/components/__tests__/generic-select-a11y.test.tsx
- Create SCRIPE-Frontend/src/core/crud/components/__tests__/generic-crud-contract.test.tsx
- Inspect before GREEN SCRIPE-Frontend/src/core/ui/dialog.tsx
- Inspect before GREEN SCRIPE-Frontend/src/core/crud/components/generic-modal.tsx
- Inspect before GREEN SCRIPE-Frontend/src/core/crud/components/generic-select-base.tsx
- Inspect before GREEN SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx
- Inspect before GREEN SCRIPE-Frontend/src/core/crud/components/generic-table.tsx
- Inspect before GREEN SCRIPE-Frontend/src/core/ui/forms/generic-form.tsx

Steps:

1. Test current open/close, nested portal, generic actions, selection, loading, empty, error, permissions, submit, and cancel behavior.
2. Write desired failing tests for initial focus, focus trap, Escape, focus return, inert background, combobox keyboard semantics, accessible names, and one table scroll owner.
3. Run and separate passing characterization from correctly failing desired behavior.
4. Preserve desired failing tests for later GREEN work.
5. Record competing Ctrl/Cmd+K handlers, custom-action bypass, dynamic width classes, row keys, RTL sticky math, and nested scrolling.

Verification:

    pnpm exec vitest run src/core/ui/__tests__/dialog-focus.test.tsx src/core/crud/components/__tests__

## Batch B: opt-in semantic and visual harness

### Task B1: add the semantic token contract

Files:

- Create SCRIPE-Frontend/src/core/ui/tokens/__tests__/workbench-tokens.test.ts
- Create SCRIPE-Frontend/src/core/ui/tokens/workbench.ts
- Modify after RED SCRIPE-Frontend/src/app/globals.css
- Modify after RED SCRIPE-Frontend/tailwind.config.js

Steps:

1. Test every required surface, text, border, action, status, focus, elevation, radius, motion, layer, and density role.
2. Test light/dark contrast for text, action, status, focus, and UI boundaries.
3. Assert no operational gradient text, brand-colored elevation, default blur, or routine scale motion.
4. Confirm RED because the scoped workbench contract does not exist.
5. Add the typed manifest and additive operational CSS scope.
6. Add only missing Tailwind mappings; leave legacy output unchanged outside the scope.
7. Re-run tests and inspect computed light/dark variables.

Verification:

    pnpm exec vitest run src/core/ui/tokens/__tests__/workbench-tokens.test.ts
    pnpm exec eslint src/core/ui/tokens/workbench.ts
    pnpm exec prettier --check src/core/ui/tokens/workbench.ts src/app/globals.css tailwind.config.js

### Task B2: make Storybook faithful

Files:

- Modify SCRIPE-Frontend/.storybook/preview.ts
- Create SCRIPE-Frontend/src/core/stories/StorybookProviders.tsx
- Create SCRIPE-Frontend/src/core/stories/foundations/OperationalWorkbench.stories.tsx
- Modify SCRIPE-Frontend/src/core/stories/ui/Button.stories.tsx

Steps:

1. Add a failing contract check for global CSS, providers, theme, density, locale/direction, reduced motion, and viewports.
2. Give the current icon-only Button story an accessible name.
3. Import real CSS and wrap stories with minimal Settings, I18n, Theme, and Query providers.
4. Add token, typography, surface, focus, status, and density stories.
5. Build Storybook and treat warnings/errors as failures.
6. Use the installed accessibility addon; stop for approval if a direct axe dependency is required.

Verification:

    pnpm run build-storybook
    pnpm exec eslint .storybook/preview.ts src/core/stories

### Task B3: add isolated Playwright UI verification

Files:

- Create SCRIPE-Frontend/playwright.ui.config.ts
- Create SCRIPE-Frontend/e2e/ui-fixtures.ts
- Create SCRIPE-Frontend/e2e/ui-foundations.spec.ts
- Modify SCRIPE-Frontend/package.json

Steps:

1. Write a UI test that fails closed without an agent-owned server on port 3100.
2. Configure dedicated Next dev startup with reuseExistingServer false and failure artifacts.
3. Add deterministic route interception helpers; keep live-backend E2E separate.
4. Test lang/dir, one main, skip link, no page overflow, names/labels, focus, themes, locales, and 1440/390/320 widths.
5. Add isolated scripts without changing current integration configuration.
6. Run the smallest public foundation smoke.

Verification:

    pnpm exec playwright test e2e/ui-foundations.spec.ts --config=playwright.ui.config.ts --project=chromium

## Batch C: accessibility and shell foundation

### Task C1: make language and direction authoritative

Files:

- Modify SCRIPE-Frontend/src/app/layout.tsx
- Modify SCRIPE-Frontend/src/core/providers/i18n-provider.tsx
- Create adjacent layout and i18n tests

Steps:

1. Write a failing Arabic first-render test for authoritative html lang and dir.
2. Write a failing locale-change test for stale direction.
3. Implement the smallest server or pre-hydration-compatible resolution that preserves persistence.
4. Re-run English/Arabic tests and public Playwright coverage.
5. Run locale validation.

Verification:

    pnpm exec vitest run <layout-and-i18n-test-paths>
    pnpm exec playwright test e2e/ui-foundations.spec.ts --config=playwright.ui.config.ts --project=chromium
    scripe validate-locales

### Task C2: establish one main and a skip link

Files:

- Modify SCRIPE-Frontend/src/core/ui/layout/nexus/nexus-layout.tsx
- Modify only if proved necessary SCRIPE-Frontend/src/app/(modules)/layout.tsx
- Create SCRIPE-Frontend/src/core/ui/workbench/page-shell.tsx
- Create SCRIPE-Frontend/src/core/ui/workbench/page-header.tsx
- Create SCRIPE-Frontend/src/core/ui/workbench/toolbar.tsx
- Create SCRIPE-Frontend/src/core/ui/workbench/status-strip.tsx
- Create SCRIPE-Frontend/src/core/ui/workbench/detail-inspector.tsx

Steps:

1. Write failing tests for one main, skip activation, focus destination, page header, and narrow navigation.
2. Add opt-in composition primitives without changing DashboardLayout state gates.
3. Reclassify only the duplicate main proven by tests.
4. Add the visible-on-focus skip link and stable content target.
5. Verify desktop/narrow and LTR/RTL.
6. Record the Core-to-home-module import deviation without refactoring it here.

Verification:

    pnpm exec vitest run src/core/ui/layout/nexus/__tests__/nexus-layout-contract.test.tsx
    pnpm exec playwright test e2e/ui-foundations.spec.ts --config=playwright.ui.config.ts --project=chromium

### Task C3: fix Dialog and GenericModal focus

Files:

- Modify SCRIPE-Frontend/src/core/ui/dialog.tsx
- Modify SCRIPE-Frontend/src/core/ui/modal-tokens.ts
- Modify SCRIPE-Frontend/src/core/crud/components/generic-modal.tsx
- Modify SCRIPE-Frontend/src/core/ui/drawer.tsx
- Modify only when consumed SCRIPE-Frontend/src/core/ui/sheet.tsx

Steps:

1. Confirm expected RED focus failures from Task A3.
2. Remove unconditional initial and return-focus suppression.
3. Replace arbitrary layers with the semantic scale.
4. Use one background-isolation contract while preserving nested portals.
5. Use logical inline-end drawer placement and narrow full-screen fallback.
6. Verify focus, Escape, outside policy, return, RTL, zoom, scrolling, and reduced motion.

Verification:

    pnpm exec vitest run src/core/ui/__tests__/dialog-focus.test.tsx src/core/crud/components/__tests__/generic-modal-contract.test.tsx
    pnpm exec playwright test e2e/ui-foundations.spec.ts --config=playwright.ui.config.ts --project=chromium --grep Dialog

## Batch D: opt-in primitives and operational composites

### Task D1: Button, Section, FormField, and Status

Files:

- Modify SCRIPE-Frontend/src/core/ui/button.tsx
- Modify SCRIPE-Frontend/src/core/ui/card.tsx
- Modify SCRIPE-Frontend/src/core/ui/input.tsx
- Modify SCRIPE-Frontend/src/core/ui/label.tsx
- Modify SCRIPE-Frontend/src/core/ui/badge.tsx
- Modify SCRIPE-Frontend/src/core/ui/custom-status-badge.tsx
- Create SCRIPE-Frontend/src/core/ui/workbench/section.tsx
- Create SCRIPE-Frontend/src/core/ui/workbench/form-field.tsx
- Create SCRIPE-Frontend/src/core/ui/workbench/status.tsx
- Create adjacent tests and stories

Steps:

1. Write failing tests for operational variants, accessible loading, icon names, help/error links, read-only, status semantics, no blur, no scale, and reduced motion.
2. Add opt-in presentation while preserving legacy output.
3. Remove gradient-primary from new operational compositions.
4. Add complete Storybook state matrices.
5. Run focused tests, Storybook, lint, and formatting.

### Task D2: complete GenericSelect accessibility

Files:

- Modify SCRIPE-Frontend/src/core/crud/components/generic-select.tsx
- Modify SCRIPE-Frontend/src/core/crud/components/generic-select-base.tsx
- Modify SCRIPE-Frontend/src/core/crud/components/__tests__/generic-select-a11y.test.tsx

Steps:

1. Confirm RED for listbox/option, Arrow/Home/End/Escape/Enter, typeahead, names, active descendant, loading, and no results.
2. Implement the smallest complete combobox model or use an already installed accessible primitive without changing the value contract.
3. Verify modal portals, English/Arabic, and mixed-direction values.

### Task D3: migrate shared operational CRUD and form composites

Files:

- Modify SCRIPE-Frontend/src/core/crud/components/generic-table.tsx
- Modify SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx
- Modify SCRIPE-Frontend/src/core/ui/forms/generic-form.tsx
- Modify SCRIPE-Frontend/src/core/ui/confirmation-dialog.tsx
- Create focused tests and workbench stories

Steps:

1. Write failing tests for opt-in presentation, scrolling, stable identity, names, sorting, bulk actions, empty/error/permissions, form errors, first-error focus, sticky actions, confirmation, and return focus.
2. Characterize shortcuts and custom-action behavior before changing them.
3. Add presentation=operational while keeping legacy output equivalent.
4. Replace unsafelisted dynamic width classes with safe mappings.
5. Verify RTL sticky behavior and narrow table strategy.
6. Add realistic stories for loading, empty, filtered empty, error, permission, quota, selection, destructive, and read-only.

Verification for Batch D:

    pnpm exec vitest run src/core/ui src/core/crud/components
    pnpm run build-storybook
    pnpm exec playwright test e2e/ui-foundations.spec.ts --config=playwright.ui.config.ts --project=chromium

## Batch E: representative production pilots

### Task E1: migrate /admins first

Files:

- Modify SCRIPE-Frontend/src/modules/admin/identity/admin/src/presentation/views/AdminsView.tsx
- Modify directly consumed admin presentation components only
- Modify matching English and Arabic locale files
- Create focused AdminsView tests
- Create SCRIPE-Frontend/e2e/ui-admins-visual.spec.ts

Steps:

1. Write failing page-header, CRUD, action-name, permission, overlay, selection, empty/error, viewport, theme, and locale assertions.
2. Apply opt-in presentation without changing viewmodel, repository, commands, permissions, or API.
3. Capture deterministic screenshots with animation disabled and fixed data.
4. Review visual evidence skeptically against Direction A.
5. Update only the /admins ledger row with fresh evidence.

### Task E2: migrate /login and /tenants/create

Files:

- Modify SCRIPE-Frontend/src/modules/shared/auth/signin/src/presentation/views/LoginView.tsx and its presentation children
- Modify SCRIPE-Frontend/src/modules/admin/identity/tenants/src/presentation/views/CreateTenantView.tsx and its presentation children
- Modify matching locales
- Create focused tests and visual specs

Steps:

1. Write failing route-state and visual contracts.
2. Keep auth expression bounded and preserve SSO, passkey, tenant, and security behavior.
3. Apply comfortable form density and constrained-height actions to tenant creation.
4. Verify invalid, permission, loading, success, keyboard, reflow, and RTL.

### Task E3: migrate API keys and billing hub

Files:

- Modify SCRIPE-Frontend/src/modules/admin/integrations/apikeys/src/presentation/views/ApiKeysView.tsx and presentation children
- Modify SCRIPE-Frontend/src/modules/billing/entitlements/billing-hub/src/presentation/views/BillingHubView.tsx and presentation children
- Modify matching locales
- Create focused tests and visual specs

Steps:

1. Write failing secret, revoke, copy, query-tab, zero/stale/error, chart, keyboard, and responsive assertions.
2. Preserve one-time secret and finance behavior.
3. Apply operational CRUD/dashboard compositions and semantic chart/status roles.
4. Update ledger evidence after fresh verification.

### Task E4: migrate edition detail and overview

Files:

- Modify SCRIPE-Frontend/src/modules/billing/entitlements/editions/src/presentation/views/EditionDetailView.tsx
- Modify SCRIPE-Frontend/src/modules/billing/entitlements/editions/src/presentation/views/EditionOverviewView.tsx
- Modify directly consumed presentation components and locales
- Create focused tests and visual specs

Steps:

1. Write failing tabs, disclosure, switches, not-found, free-edition, read-only, unsaved, save-version, direct-apply, and discard assertions.
2. Apply bounded comfortable configuration density.
3. Preserve viewmodels, persistence, permissions, and state transitions.
4. Verify the full representative matrix.
5. Promote the operational presentation only if all eight pilot routes pass.

Representative verification:

    pnpm exec vitest run <pilot-test-paths>
    pnpm exec playwright test e2e/ui-*-visual.spec.ts --config=playwright.ui.config.ts --project=chromium
    scripe validate-locales
    pnpm run build-storybook

## Batch F: remaining route families

For each wave in 08-page-migration-ledger.md:

1. Select named representatives and write failing profile/state tests.
2. Migrate representatives without business-layer changes.
3. Run focused tests and the representative visual matrix.
4. Migrate remaining routes in small module-owned batches.
5. Run affected tests, locale validation, lint/format, Storybook, browser smoke, and build.
6. Update every route row with exact evidence; never bulk-mark inherited routes verified.
7. Stop on security, tenant, financial, or booking defects; owner-file overlap; unclear domain behavior; or repeated verification failure.

Wave order:

1. Identity, security, tenant, and integrations: 21 routes.
2. Entitlements, billing, and commercial administration: 33 routes.
3. Active operational foundation workspaces: 19 routes.
4. Governance, communication, analytics, and customization: 21 routes.
5. Auth, workspace entry, and standalone studio: 21 routes.
6. Technical and commercial docs: 4 routes as a separate content system.
7. Deferred Marketplace, Plugins, and Media: 18 routes with truthful deferral.

## Batch G: canonical promotion and final gates

### Task G1: promote and classify customization

Files:

- Modify SCRIPE-Frontend/src/core/settings/defaults.ts
- Modify SCRIPE-Frontend/src/core/settings/dom-applicator.ts
- Modify SCRIPE-Frontend/src/app/globals.css
- Modify customization/theme/gallery documentation and UI as required

Steps:

1. Confirm every representative passes before changing defaults.
2. Write failing compatibility tests for serialized setting classifications.
3. Promote the operational scope to canonical SCRIPE defaults.
4. Preserve mapped and preview-only values; require separate approval to delete deprecated values.
5. Verify persistence, themes, tenant overrides, and accessibility invariants.

### Task G2: full verification

Run from SCRIPE-Frontend unless stated:

    pnpm exec prettier --check <all changed frontend files>
    pnpm run lint
    pnpm run test:coverage --run
    pnpm run build-storybook
    pnpm exec playwright test --config=playwright.ui.config.ts
    pnpm exec playwright test
    pnpm run build
    scripe validate-locales
    scripe arch-check
    scripe build frontend

Also record Chrome, Firefox, and WebKit where available; available screen readers; 200 percent zoom; 320 CSS px; text spacing; coarse pointer; reduced motion; forced colors; visual diffs; and absence of new strings, undefined locales, overflow, unnamed actions, unlabeled fields, duplicate mains, focus traps, and migration-caused console or network failures.

### Task G3: close honestly

Files:

- Create docs/design/scripe-visual-workbench/agent-output/11-final-report.md
- Modify docs/design/scripe-visual-workbench/agent-output/08-page-migration-ledger.md
- Modify reports/SCRIPE_Execution_Progress_Ledger.md

Steps:

1. Re-read the approved contract and all ledger rows.
2. Link fresh verification and visual evidence.
3. List unavailable environments, deviations, deferred capabilities, defects, and rollback or forward-fix notes.
4. Complete only when every route is Verified, Verified with deviation, or explicitly Deferred, preserved.
5. Stop before implementing a next major visual or product step.

## First execution checkpoint

After the worktree choice, use executing-plans for Batch A only. Report changed files, exact RED and GREEN evidence, blockers, and readiness for Batch B before continuing.
