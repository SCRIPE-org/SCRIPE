# Frontend module boundaries

**Recommendation** — Keep one React application, one TanStack route tree and one Node session host. Make a feature replaceable behind a public interface before moving its implementation into a package. A backend service split does not require a separate browser deployment.

## Current ownership

The shell owns navigation, session recovery, tenant changes and language selection. In SCRIPE-Frontend, `src/core/providers/app-provider.tsx` registers auth before rendering. Public auth screens use `src/shell/auth-registry.ts`. Other workspace screens load `src/shell/workspace-bootstrap.ts`, which registers auth, identity, customization, entitlements and the CustomFields extension. The shared workspace locale registry loads both languages together. Removing a route alone can leave registrations and translation dependencies behind.

Feature modules own views, view models, repositories, services and local dictionaries. The shell should consume named public exports or injected interfaces. A TypeScript alias resolves a file path. It does not enforce that interface.

## Evidence and gaps

A static review of the Vite worktree based on `aba094a33` scanned 4,092 TypeScript and TSX files under `src/modules`. It found three cross-family imports in two shared Home view models, all targeting internal files. Families here mean the first directory beneath `src/modules`. The scan matched static import and re-export statements using configured module aliases, absolute module paths or parent-relative paths. It excluded tests, stories, declarations and explicit type-only statements. It cannot establish runtime isolation, detect every import form or distinguish siblings within a family.

- `shared/home/presentation/viewmodels/useOverviewViewModel.ts` imports the monitoring container from the analytics family.
- `shared/home/presentation/viewmodels/usePlatformCommandCenterViewModel.ts` imports the admin identity container and a monitoring presentation hook. A change to either internal path can break the home screen.

The frontend follow-up removes both direct container imports. Home now resolves the read-only `HomeDashboard` capability through `src/core/services/home-dashboard-bridge.ts` inside enabled queries. Monitoring owns the three operations in `src/modules/analytics/monitoring/home-dashboard.ts`. The command center uses the existing `getTenantRepository` bridge from `src/core/services/module-bridges.ts`. These deferred dependencies remain outside the module-only scan. Five focused Home tests passed, including a check for disabled reads and separate tenant query results.

**Remaining exception** — `src/modules/shared/home/presentation/viewmodels/usePlatformCommandCenterViewModel.ts` still statically imports `usePlatformHealthViewModel` from `@modules/monitoring/platform-health/src/presentation/viewmodels/usePlatformHealthViewModel`. Monitoring owns the platform authorization check, query cancellation, refresh interval and incident state. An asynchronous repository accessor cannot replace a synchronous React hook. Before extracting Home, expose a typed health capability through the shell and verify denied access, refresh, cancellation and selected-incident behavior without duplicating Monitoring policy.

## Home follow-up review

At `a7a4eec52`, the longer alias `@modules/admin/identity/di` in `useTenantOverviewViewModel.ts` also bypasses the owner. The original import count is historical. Review the Home change against both requirements below.

- Resolve tenant operations through `getTenantRepository` in the existing bridge. Exercise permission denial and tenant changes with an in-flight request.
- Import the health hook through the narrow `@modules/monitoring/home-health` entry. Keep the hook synchronous. Verify denied access, refresh cancellation and incident selection. Check that public login assets exclude Monitoring.

A narrow entry still shares the React runtime. Disabling Monitoring independently requires an explicit unavailable state and a shell-level registration test.

## Before extracting a feature package

1. Publish its typed entry point and remove consumer imports of private DI, DTOs and presentation paths. Check static and dynamic edges for cycles, including sibling modules and shell bridges.
2. Disable the feature in a test configuration. Verify the shell still boots, hidden navigation stays hidden, direct links fail safely and unrelated routes load without the feature's registrations.
3. Exercise enabled and disabled states in English and Arabic, including RTL, deep links, refresh, back navigation, tenant switches, denied access and session expiry. Check locale parity and verify cached data never crosses tenants.
4. Compare cold login and first workspace navigation against the same build profile. Check chunk requests and compressed bytes. Require a clean build, strict type checking and route and contract tests before changing the package boundary.

These are acceptance criteria for future extraction. This review did not run an extraction experiment.
