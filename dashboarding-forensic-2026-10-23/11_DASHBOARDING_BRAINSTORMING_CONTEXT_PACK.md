# Dashboarding Brainstorming Context Pack

Self-contained handoff for product/architecture discussion. Static source audit as of 2026-10-23; not an implementation decision.

## Status labels

- **VERIFIED FACT** — confirmed in source files, but submodule Git metadata prevents proving working tree matches parent gitlink.
- **REASONED INFERENCE** — conclusion from verified paths/contracts.
- **UNVERIFIED** — runtime, external consumer, submodule state or data behavior not established.
- **PROPOSED OPTION** — possible direction for discussion.
- **DECISION REQUIRED** — owner must choose before architecture/migration.

## Current architecture

**VERIFIED FACT:** `/overview` mounts shared `HomeView`, which picks platform command center or tenant control center. Tenant center has a hard-coded 11-widget registry, switch renderer, responsive grid and explicit edit/save/reset. Platform command center is fixed composition with transient section toggles. Audit, security, analytics, platform health, compliance, billing/entitlements and venue views have separate owners/data flows.

**VERIFIED FACT:** `/dashboard` redirects to `/overview`, but `/overview` uses dashboard repository/data types. Route retirement does not make related APIs/domain removable.

**VERIFIED FACT:** `DashboardThemeJson` is tenant/system JSON for visual settings and also allows overview layout/widget fields. Tenant layout save calls tenant self-settings API. `DashboardPreset` snapshots the JSON. `AdminSettingsJson` is a distinct per-admin preference field, with separate tenant controls for allowing those overrides.

**REASONED INFERENCE:** Tenant layout acts as tenant-shared configuration, not personal preference, because the write path stores tenant settings. Global LocalStorage fallback plus tenant cache may produce stale precedence; cross-user/device behavior needs runtime confirmation.

## Main evidenced problems

- Layout, theme and older builder keys share a broad JSON field.
- Tenant layout has multiple local caches and no visible conflict/version policy.
- Static shared-home catalog is separate from domain-owned operational dashboards.
- Platform customization appears not to persist despite its wording.
- Overview UI permission gates are weak; backend remains data boundary.
- Tenant customization affordance ignores the permission hook for non-impersonating users.
- Two controller mappings omit `DraftDashboardThemeJson` although request/command/handler support it.
- Historical architecture/commercial docs claim capabilities that source alone does not verify.

## Important contracts

- `TenantSettings.DashboardThemeJson`, `DraftDashboardThemeJson`, `AllowedLayoutsJson`, `AllowAdminThemeOverride`, `AllowedAdminSettingsJson`.
- `SystemSettings.DashboardThemeJson`/draft/version and tenant fallback.
- `Admin.AdminSettingsJson`.
- `DashboardPreset` table and save/list/apply/delete operations.
- Widget layout: `{version, widgets[]}` with `id`, `widgetId`, `colSpan`, `visible`, optional title/settings.
- Identity dashboard API uses `dashboard.view` / `security.view` and accessible tenant IDs; no branch dimension in inspected contracts.

## Cleanup posture

**INVESTIGATE:** `AllowedLayoutsJson` lacks an identified backend policy consumer but remains persisted/exposed. Check frontend/external clients first.

**REMOVE_CANDIDATE:** Legacy dashboard hub UI may be removable after dynamic-route/import checks; retain shared APIs used by `/overview`.

**KEEP / REUSE:** Theme defaults/publish, per-admin prefs and controls, presets, tenant widget UI, domain data APIs.

No database deletion is justified. Preserve theme, language, branding, tenant admin and audit behavior when considering layout replacement.

## Architecture alternatives

- **A — Evolve existing:** smallest; retain broad field, fix ownership/cache/permissions; least migration, mixed contract remains.
- **B — Replace config, reuse widgets:** separate layout contract while preserving current UI and domain data ownership; medium migration.
- **C — Dedicated module:** highest cost; justified only by shared contracts, independent contributions, multi-scope layouts, publishing/versioning, and explicit lifecycle/permission ownership. Do not centralize domain data by default.

No final direction chosen. Operational, analytical and monitoring surfaces may share presentation primitives without sharing data ownership.

## Decisions for owner

1. **DECISION REQUIRED:** Is layout a tenant default, personal layout, role preset, or combination?
2. **DECISION REQUIRED:** Which first surface and persona are in product scope?
3. **DECISION REQUIRED:** Does configuration include arrangement only, widget settings, or theme?
4. Define tenant/branch scope, discover/configure permissions, data authorization and entitlements.
5. Define server/local authority, versioning, conflict and rollback.
6. Decide if module-contributed widgets are needed now or can wait.

## Unresolved evidence

- Backend/frontend submodule branches and dirty state could not be read; only parent gitlinks are known.
- Studio draft autosave and mapping omission need end-to-end confirmation.
- No live settings rows, DB migration status, permission matrix, API runtime or deployed cache behavior inspected.
- No accessibility runtime, builds, test suites, performance measurements or browser checks run.
- Dynamic routing/menu registration may expose legacy UI beyond static route search.

## Recommended discussion order

Start with layout ownership and initial persona. Then choose whether first delivery is tenant overview config or cross-product capability. Only after those decisions determine whether Direction B is enough or Direction C earns its additional contracts and migration cost.

## Snapshot and execution

Parent `Feature/Party` at `047efb2bb776fecdaaf4b3ebc3c5b69f730797b6`; Backend and Frontend gitlinks are in `10_SOURCE_EVIDENCE_INDEX.md`. Root tree was clean when submodules were ignored. No tracked source/docs, schema, migration, branch, commit, database or dependency was changed. No builds or tests were run. Droprompt was skipped because helper was unavailable.
