# Dashboarding Foundation: Implementation Readiness

## Minimum viable architecture

For the first Tenant Organization Command Center slice, use the existing Shared Home/Identity boundary and retain current domain data ownership:

    Identity tenant settings: organization default layout -----\
    Identity per-admin settings: authorized personal override --+--> Command-center ViewModel
    Typed frontend widget catalog -----------------------------/       |
    Existing Identity / Entitlements / Finance / Compliance APIs ------+
                                                                        v
                                       Responsive TenantDashboardGrid + shared UI

This does not require an Analytics API, a new module, generalized query engine, dynamic plug-ins or event streaming. Analytics can contribute an event/count widget later through its existing read API if useful and permissioned.

## Reuse and adaptation

| Need | Reuse | Adaptation/readiness gap |
|---|---|---|
| Default responsive layout/widget lifecycle | TenantDashboardGrid, tenantCustomizationTypes, tenantWidgetRegistry, renderer and dialogs. | Formalize server-owned canonical schema/version; current grid is one tenant overview, not a universal registry. |
| Live organization data | useTenantOverviewViewModel, useOverviewViewModel, Identity tenant repository and current mapper. | Add widget/source-specific permission filtering, partial-load states and visible freshness. Keep metrics in source modules. |
| Persist organization default | saveTenantDisplayPrefs and Identity `PUT /api/v1/customization/settings` / TenantSettings update path. | Prior audit identifies `tenant_settings.update` as the write permission. Confirm schema whitelist/size/version, audit/concurrency behavior and ownership semantics. Existing ViewModel treats layout as tenant-level setting. |
| Personal customization | useDashboardLayout + useAdminSettingsSync + Identity AdminSettingsJson. | Tenant Overview currently reads tenant layout, not layered per-admin override. Define permissions, merge precedence and reset before extending. Avoid cache key reuse across tenants/users. |
| Widget access checks | Existing usePermission, PBAC hooks, module gates and source API checks. | Client catalog fields only filter UX; every data API remains authoritative. Validate crafted/unavailable widget IDs and stale permissions at save/load. |
| Reliable save/reset | Existing server update then cache update, saveTenantDisplayPrefs, admin settings reconciliation patterns. | Unify selected scope's success/error, offline, conflict, payload limit and rollback behavior. Reset must target current scope and preserve unrelated theme/preferences. |
| Responsive rendering | Tenant 12-column span registry/grid and TenantWidgetCardWrapper. | Confirm mobile/tablet keyboard and drag affordances, overflow and empty slots; keep span classes statically discoverable by Tailwind. |
| EN/AR and RTL | Existing per-feature EN/AR files, i18n provider and direction-aware layout. | Every widget title, empty/error/loading state and custom setting needs bilingual keys; validate drag direction and charts under RTL. |
| Light/dark Nexus themes | @core/ui/*, --nx-* tokens, existing tenant dashboard components. | Reuse token-based surfaces/status; older theme builder offers raw color options and must not be the token source for new cards. Verify contrast/RTL visually in both themes. |

## Production acceptance concerns

* **Canonical scope:** Organization default and per-user customization are different records and permissions. Confirm tenant-settings policy and personal-settings permission before edit controls are exposed.
* **Server authority:** Validate a bounded layout schema and allowed widget IDs/config shape; stored JSON grants no data access. Source query authorization is independent of layout visibility.
* **Tenant isolation:** Include tenant identity in API authorization and cache keys; disregard tenant IDs supplied solely by browser config. Prevent saved layouts/widget results crossing active-tenant switches or impersonation.
* **Reliable save/reset:** Server failure must not be shown as success or mutate authoritative cache; handle stale writes/concurrent admins; preserve unrelated theme/settings JSON; reset is idempotent and scope-specific.
* **Schema evolution:** Version layout and widget config. Define removed/renamed widget, new-default, unknown-setting, old overviewLayout/builderCanvas and preset behavior. Do not let DashboardThemeJsonValidator strip new fields before backend acceptance is updated.
* **Partial failure/freshness:** One unavailable source must not blank the overview. Show accessible error/empty/loading and freshness, not false zeros; use retry/cache policy by endpoint.
* **Accessibility/responsive:** Keyboard alternatives for drag/drop and actions, focus management in dialogs, reduced motion, small-screen stacking, long Arabic labels and chart labels.
* **Theme/i18n:** Test EN/AR and RTL in light/dark with semantic Nexus tokens and approved high-contrast text. This audit did not execute a browser or rendered UI tests.
* **Permissions/features:** Confirm dashboard edit feature/role, widget module entitlements and export permissions on server. Analytics.Dashboards.MaxPerTenant=0 does not imply an active quota path.

## Readiness gaps before implementation

1. Reconcile local branch and submodule revisions to the evidence snapshots; the prior `dashboarding-forensic-2026-10-23/` reports have been read from the connected monorepo snapshot, but local source alignment remains unverified.
2. Verify exact tenant-settings and admin-settings endpoint permissions/validators plus TenantSettings.DashboardThemeJson size/audit/concurrency on the implementation revision. Prior audit flags `DraftDashboardThemeJson` as omitted from command construction in two controller mappings; assess whether this affects the proposed flow before relying on it.
3. Decide personal override eligibility and precedence over organization default. Product context says “when permitted,” but no persona/role matrix was supplied as confirmed implementation policy.
4. Choose the first registered widget set from actual organization decisions and map every widget to existing endpoint, permission and freshness owner.
5. Decide whether server validation can safely accept current overviewLayout under JSON whitelist and whether branding/settings updates preserve unrelated fields. If not, prepare a small typed Identity settings contract before proposing a new module.
6. Inspect/verify local branch history, pending source changes, routes and tests when local execution is available; this report is not build/runtime verification. Prior audit also records that the overview loads a tenant-keyed cache but a later settings effect can reapply global `PREF_DASHBOARD_SETTINGS.overviewLayout`, so specify canonical cache precedence before extending persistence.

## Suggested first slice (proposal only)

1. Keep Tenant Organization Command Center view and grid; choose a small fixed set of existing data-backed widgets.
2. Persist one organization default layout through Identity tenant settings and personal override through Identity per-admin settings only if permission policy approves.
3. Filter widgets by authenticated module/permission metadata in UI, then have server and source APIs independently enforce scope.
4. Support reset, save failure, loading/empty/partial-error states, responsive layout, localized labels and theme tokens.
5. Do not retire Monitoring Studio, branding preview, presets or route shims in this slice. Define replacement/migration only after behavioral parity and stored-data coverage are verified.

