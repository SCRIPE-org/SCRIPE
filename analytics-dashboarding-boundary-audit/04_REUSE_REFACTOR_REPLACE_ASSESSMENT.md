# Reuse, Refactor, Replace Assessment

## Recommendation

Keep existing business data owners and reuse current command-center presentation where appropriate. The codebase already has useful layout, widget-card, drag/drop, localization and saved-settings patterns. They are not one interoperable dashboard platform: three widget catalogs/configuration shapes and multiple persistence scopes coexist. Normalize deliberately when product scope is approved; do not copy these systems wholesale into Analytics or a speculative new module.

## Keep in current owners

| Component | Action | Reason |
|---|---|---|
| Analytics AnalyticsEvent, AnalyticsDailyMetric, recorder, repositories, tenant filtering and provider migrations | Keep in Analytics. | Clean data ownership, append-only event intent, idempotency, generic daily rollup and supported multi-provider persistence are real module responsibilities. |
| Entitlements AnalyticsSnapshot, snapshot/report jobs, revenue/cohort/LTV/forecast/health handlers, report preferences/export service | Keep in Entitlements. | Calculations depend on subscription/entitlement facts, with existing access checks and scheduling. Dashboarding should consume these contracts. |
| Finance analytics repository/controller and Finance-owned aggregations | Keep in Finance. | Finance owns invoice/payment/refund facts and resource-level scope. |
| Identity audit/security/platform-health and dashboard query handlers | Keep with Identity/System/Monitoring. | These read Identity/audit/operational health sources and use Identity data-scope/authorization. |
| Compliance reports and compliance dashboard data | Keep in Compliance. | Report lifecycle and export permission are domain-specific. |
| TenantOverviewViewModel and live-data mapping | Reuse, adapt at boundary. | Existing source-backed tenant command center and stable View→ViewModel→Repository flow are closest to the first requested organization experience. |
| TenantDashboardGrid, TenantWidgetCardWrapper, responsive span mapping, registry-driven rendering, library/settings dialogs | Reuse presentation concepts/components after targeted review. | Already supports responsive placement, add/remove, visibility/settings and isolated widget rendering. Frontend-specific; no dynamic backend registry. |
| tenantWidgetRegistry and concrete tenant widget cards | Reuse selectively. | 11 typed widget IDs and module/permission metadata; ensure server authorization and registry filtering before exposing gated widgets. |
| useDashboardLayout + useAdminSettingsSync | Reuse for personal/admin layout preference where applicable. | Already syncs per-admin AdminSettingsJson with optimistic cache, server reconciliation, deferred flush and conflict handling. Separate from organization defaults. |
| TenantSettings API + DashboardThemeJsonValidator + settings audit/version mechanisms | Reuse for first organization default only if payload/policy fit. | Server-side persistence and validation exist. Broad JSON coupling and current save semantics need acceptance review. |
| @core/ui/*, Nexus surface/text tokens, locale registry patterns, TanStack Query and repository/service layers | Reuse. | Shared presentation/data-access infrastructure, not dashboard business ownership. |

## Reuse only through public contracts

* Future cards call source-owned read APIs or frontend repository contracts. Analytics exposes its stable event/daily bucket contract; it should not expose its DbContext/tables to Dashboarding.
* Entitlements revenue/reports stay on Entitlements contracts; Finance and Compliance likewise retain APIs and scopes.
* Identity's ISubscriptionDashboardProvider / Entitlements implementation is an existing narrow cross-module read-contract example. Continue it rather than adding cross-module navigation or SQL joins.
* Reuse generic presentation concepts (tile, grid, error boundary, empty/loading/error states, locale/title), but keep metric meaning, query shape and drill-down ownership with the producing module.

## Refactor only when product scope requires it

1. **Separate configuration from branding.** TenantSettings.DashboardThemeJson currently admits theme and layout/widget keys, including overviewLayout, builderCanvas, widgets, sections and visual tokens. If Dashboarding becomes independent, introduce a versioned dashboard configuration contract and compatible migration. Do not implicitly replace tenant branding.
2. **Clarify organization versus personal scope.** Tenant Overview writes tenant settings; admin dashboardLayouts are per-admin. Formalize precedence (published organization default → personal override if permitted → safe fallback) and explicit permission. Do not let localStorage determine scope/security.
3. **Converge widget metadata.** Tenant Command Center registry and Monitoring builder WIDGET_CATALOG describe different components and purposes. Share only stable metadata (ID, source module, permission/module, configuration schema/version, locale keys); retain module-owned renderers/providers. Avoid dynamic plug-in loading absent requirements.
4. **Model stale state/failure.** Tenant layout saves server first and then updates local caches. Theme studio initialization/read paths differ. Establish server reconciliation, optimistic concurrency, reset semantics, payload bounds, schema migration and recoverable feedback before broad rollout.
5. **Permission-aware catalog behavior.** Server and source APIs independently authorize data. Client requiredPermission/requiredModule metadata is UX filtering only.

## Replace only on evidence

| Current element | Disposition |
|---|---|
| Old /dashboard page implementation | Already retired by compatibility redirect to /overview. Keep redirect for inbound links; it is not reason to remove the new command center. |
| Monitoring DashboardBuilderPanel and preview widgets | Do not replace before deciding whether this is theme customization, organization layout or an internal studio. Preview renderers use demo/placeholder values and are not a production data-source registry; reuse layout interactions only after boundary is explicit. |
| TrackEventCommandHandler mock success | Not the Analytics persistence route; the recorder is. Confirm references/compatibility before any future deletion. This audit does not remove or replace it. |
| DashboardPreset | Keep as theme/dashboard-settings snapshot until ownership and semantics change with a migration plan. It is not proof of published role presets. |
| Broad JSON keys/legacy theme fields | Preserve until consumers and deployed data are inventoried. Server validator strips unknown keys, so an uncoordinated move risks data loss. |
| Compliance dashboard export 501 | Explicitly unfinished domain feature, not obsolete. Handle under a separate Compliance/export requirement. |

## Components genuinely obsolete

Repository evidence proves one old route is retired: (workspace-analytics)/dashboard/page.tsx redirects to /overview. The route implementation itself is compatibility plumbing and should remain until link/deep-link needs retire. No other component can be declared genuinely obsolete from source evidence alone. Studio, theme presets and event command may have unseen consumers or stored-data dependencies. No removal is recommended here.

## What must not be duplicated

* Do not move business KPI calculations or report generation into Dashboarding.
* Do not create a second Analytics event store, daily rollup, revenue snapshot, audit store or tenant-health system.
* Do not duplicate permission checks or treat a widget registry as the authorization boundary.
* Do not add general SQL/query builders, plugin manifests, micro-frontends or streaming infrastructure without demonstrated need.
* Do not merge per-admin preferences into tenant settings or vice versa.
* Do not rewrite all existing dashboards as part of the first organization command-center slice.

