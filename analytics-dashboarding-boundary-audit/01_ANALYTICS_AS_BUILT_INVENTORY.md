# Analytics as Built: Inventory

## Audit basis

This is a source inventory checked against the connected development branch snapshots and the prior forensic report set in `dashboarding-forensic-2026-10-23/`. The local checkout's current branch/HEAD and runtime deployment are not verified. Snapshot SHAs, source limitations and commands are recorded in [07](07_SOURCE_EVIDENCE_INDEX.md). Source existence is not proof of runtime deployment or populated production data.

## Executive finding

“Analytics” currently describes several distinct systems. The backend Analytics module is an event-recording foundation with one generic daily rollup and read-only operator APIs. It does not own a general dashboard definition or widget system. Subscription and revenue analytics, scheduled reports and exports belong to Entitlements; financial operations analytics belong to Finance; monitoring dashboards and their cross-domain overview queries are served through Identity-facing APIs. The frontend repeats these names under independent submodules.

## Backend inventory

### Dedicated Analytics backend module

| Slice | Implemented source and behavior | Maturity/owner |
|---|---|---|
| Domain | [AnalyticsEvent](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/development/src/Modules/Analytics/Analytics.Domain/Entities/AnalyticsEvent.cs) is a tenant-aware append-only fact with string event name, schema version, source module, optional subject/actor/correlation IDs, numeric value/unit, payload and idempotency key. [AnalyticsDailyMetric](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/development/src/Modules/Analytics/Analytics.Domain/Entities/AnalyticsDailyMetric.cs) stores per-tenant/event/day count, sum, min/max and last-event timestamp. | Real event-store/projection foundation, not a catalog of business metric definitions. Event names remain strings. |
| Cross-module contract | [IAnalyticsRecorder / RecordAnalyticsEvent](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/development/src/Core/Core.Application/Abstractions/IAnalyticsRecorder.cs) is the intended in-process contract; callers depend on Core abstractions rather than Analytics entities or DbContext. AnalyticsRecorder.RecordAsync validates effective tenant context and registered entity-type keys, handles optional idempotency, appends the fact and folds its day bucket through Analytics repositories/unit of work. | Real implementation exists. Code-search results exposed no production caller in the indexed snapshot; event-stream UI and domain comments describe producer adoption as future work. Production event volume is unverified. |
| CQRS/API | GetAnalyticsEventsQuery and GetDailyMetricsQuery plus handlers read events and daily buckets. [AnalyticsMetricsController](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/development/src/Host/API/Controllers/Analytics/AnalyticsMetricsController.cs) exposes GET /api/v1/analytics/events and /daily-metrics; both require authentication, admin status, analytics-events.view and per-user rate limiting. Event page size is capped at 100; daily range at 366 days. | Read-only operator API. TrackEventCommand exists, but [TrackEventCommandHandler](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/development/src/Modules/Analytics/Analytics.Application/Commands/Events/TrackEventCommandHandler.cs) is a mock success handler; it is not the persisted recorder path and the controller has no public write endpoint. |
| Persistence | [AnalyticsDbContext](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/development/src/Modules/Analytics/Analytics.Infrastructure/Persistence/AnalyticsDbContext.cs) owns events and daily metrics, uses module name/schema Analytics/analytics, applies tenant filters and includes outbox migrations. Repositories use AsNoTracking for reads. DI registers SQL Server, Oracle and PostgreSQL provider contexts, two repositories, IAnalyticsRecorder, module registration, seeders and permission/feature/menu providers. | Separate module-owned persistence; no inspected source showed Analytics directly accessing another module's DbContext. Outbox processing registration exists, but the inspected analytics read/write flow is in-process and no Analytics subscriber was identified. |
| Migrations/tests | Initial migration sets exist for SQL Server, Oracle and PostgreSQL. The tree includes command/query feature-gate tests, daily handler tests, recorder tests, PostgreSQL acceptance tests and audit-redaction metadata tests. | Evidence of intentional persistence/tenant/performance behavior. Tests were not run for this audit. |
| Permission/entitlement | AnalyticsPermissionProvider defines analytics-events.view only. AnalyticsFeatureProvider declares Analytics.Access, Analytics.Enabled and Analytics.Dashboards.MaxPerTenant (default 0). The two query contracts implement IRequireFeature for Analytics.Enabled. | Feature and quota declarations do not establish dashboard APIs, a dashboard aggregate, widget limits enforcement or dashboard storage. |

The Analytics backend tree contains 45 files under src/Modules/Analytics/Analytics.{Domain,Application,Infrastructure} in the audited snapshot. Its application DI method is minimal; infrastructure owns concrete registration. AnalyticsMenuProvider contributes an Analytics menu group to the shared admin workspace, whose home route is /overview.

### Other backend analytics/dashboard ownership

| Owner | Verified implementation | Meaning for Dashboarding |
|---|---|---|
| Identity | DashboardController exposes system/dashboard overview, login activity, recent changes, event distribution and exports. GetDashboardSummaryQueryHandler composes Identity repositories and IDataScopeService; login/event queries use Identity's IAuditLogRepository. DashboardPreset stores named snapshots of tenant DashboardThemeJson; TenantSettings stores organization-level theme/layout JSON, and AdminSettingsJson is per-admin. | Identity currently owns admin/tenant settings and several dashboard query surfaces. These are configuration and identity/audit concerns, not Analytics event projections. |
| Entitlements | AnalyticsSnapshot stores monthly MRR movement, revenue, subscription counts, ARPU and health fields; AnalyticsSnapshotJob computes nightly per-tenant and Guid.Empty platform rows. Revenue/forecast/cohort/LTV/health queries, report preferences, AnalyticsReportJob, export service and report generation live in Entitlements. | Real business analytics/reporting with its own source data, security and persistence. Keep with Entitlements unless business ownership changes. |
| Finance | FinanceAnalyticsRepository aggregates Finance-owned invoices, payments and refunds, filtered by tenant/resource/profile; FinanceAnalyticsController exposes /finance/analytics/*. | Financial operational KPIs are Finance-owned. A dashboard can consume the read contract without owning the calculations. |
| Compliance | Compliance dashboard and consent-analytics queries, saved ComplianceReport domain entity, report generation/download flows; dashboard export endpoint explicitly returns 501 in ComplianceDashboardController. | Compliance retains its report lifecycle and policy. Do not conflate a dashboard shell with compliance report ownership. |
| System/API host | DashboardController is a host controller routed to System and sends Identity/Entitlements contracts. AnalyticsController routed to Entitlements also uses /api/v1/analytics but owns distinct revenue/report subpaths. AnalyticsMetricsController owns the Analytics event subpaths. | Shared URL prefix is not shared bounded-context ownership. |

The Analytics module does not contain report definitions, saved report entities, query-builder or chart-builder backend services, scheduled reporting, exports, dashboard configuration entities, widget registrations or a dashboard API. Analytics.Dashboards.MaxPerTenant is a quota declaration only. Analytics daily metrics are an actual generic projection but do not define domain KPIs such as bookings, utilization, attendance, retention or revenue.

## Frontend inventory

### src/modules/analytics/analytics

This module's public barrel exports the Events feature. di.ts wires AnalyticsEventService and AnalyticsEventRepository against the ANALYTICS API service. The event feature has a model/mapper/domain repository contract, ViewModel and AnalyticsEventStreamView; its service calls the event and daily-metric endpoints. It has EN/AR event locales and the operator view uses shared UI primitives. This is the frontend companion to the Analytics event foundation, not the dashboarding system.

### src/modules/analytics/monitoring

This is a separate client-side monitoring tree with Dashboard, Analytics, Audit, Security and Platform Health. Its di.ts wires all five repositories to the IDENTITY API service. monitoring/dashboard renders overview KPIs/charts/recent changes and embeds audit, security and tenant analytics tabs. monitoring/analytics renders tenant comparison, activity, edition, feature adoption and growth views from Identity dashboard endpoints. These are monitoring/admin analytics presentations, not consumers of the Analytics event stream by default.

monitoring/dashboard also contains DashboardThemeConfig, DashboardWidget, DashboardStudioPanel, DashboardBuilderPanel, Zustand builder/theme stores and preview widget renderers. Builder state supports drag/drop, placement, visibility, configuration and undo/redo; preview widget components explicitly use demo/placeholder values. useDashboardTheme saves typed theme/layout JSON through the customization bridge and caches it locally. The tree does not provide a backend widget registry or analytics-query builder.

### Organization and platform home dashboards

src/modules/shared/home/presentation/views/TenantOverviewView.tsx composes useTenantOverviewViewModel, TenantDashboardGrid, TenantCommandHeader, tenantWidgetRegistry, TenantWidgetLibraryDialog, TenantWidgetSettingsDialog and TenantWidgetRenderer. The registry enumerates 11 tenant widgets with optional required module/permission metadata; renderer maps IDs to concrete tenant-overview components. Layout supports visibility/order/colSpan/title/settings and responsive 12-column placement. The ViewModel retrieves data via Home/Identity repositories and saves `overviewLayout` through Identity's `PUT /api/v1/customization/settings` endpoint, then updates local caches; reset uses the same tenant-settings boundary. This is organization-level persisted configuration. The prior forensic review found a cache precedence gap: tenant-keyed layout is loaded first, but a later details effect can reapply global `PREF_DASHBOARD_SETTINGS.overviewLayout` and overwrite the tenant copy. The customization affordance is shown to non-impersonating users more broadly than the locally observed permission result; backend `tenant_settings.update` authorization remains authoritative.

src/modules/shared/home/presentation/views/PlatformOverviewView.tsx and usePlatformCommandCenterViewModel compose Identity overview queries and platform-health view data. Platform section visibility state is local component state in the inspected ViewModel; no user or server persistence was observed there. src/core/hooks/useDashboardLayout.ts is a separate layout personalization hook that writes dashboardLayouts into generic admin settings in local storage and dispatches a sync event. useAdminSettingsSync.ts reconciles this blob with per-admin AdminSettingsJson on Identity.

### Tenant dashboard persistence and route caveats from prior forensic report

The prior route inventory found that `/dashboard` redirects to `/overview`; exported `DashboardView` has no direct App Router mount identified, while the dashboard repository remains used by `/overview`.

### Other frontend analytics/report trees and routes

Billing's src/modules/billing/entitlements/analytics contains revenue/retention/forecast/LTV/health/reports tabs and export UI. src/modules/admin/compliance/dashboard and reports, src/modules/venue/reports, admin branding customization preview/builder components and other module charts remain separately owned. These match backend business boundaries.

In the audited route tree, (workspace-admin)/analytics/page.tsx renders the monitoring tenant analytics view and /analytics/events renders the event stream. (workspace-analytics)/dashboard/page.tsx is a compatibility redirect to /overview, so the current dashboard route is the command-center route, not a legacy analytics dashboard page. The dashboard preview route is used by Branding's iframe-based theme preview.

The 150-file tree under src/modules/analytics/analytics and src/modules/analytics/monitoring includes separate EN/AR locales for the event stream, monitoring analytics, dashboard, audit, security and health submodules. Current layouts use shared @core/ui primitives and Nexus tokens in many areas; older studio/branding settings expose raw color choices and need token review before reuse. No conclusion about full RTL visual correctness was drawn without running the UI.

## Capability status checklist

| Capability | In source? | Actual owner/status |
|---|---|---|
| Metric definition registry | No | Event-name strings and generic numeric facts only in Analytics. |
| KPI computation | Yes, in bounded contexts | Daily count/sum/min/max in Analytics; subscription/revenue in Entitlements; operational finance in Finance; admin/audit KPIs in Identity. |
| Business aggregations | Yes | Owned by source modules; not generalized by Analytics. |
| Event-driven metric intake | Foundation exists | IAnalyticsRecorder and writer exist; production emitters were not found in indexed source searches. |
| Analytical projection | Yes | Per-day event rollup in Analytics; monthly subscription snapshots in Entitlements. |
| Dashboard APIs/configuration | Partial and distributed | Read APIs in Identity/Finance/Compliance/Entitlements; no Analytics dashboard-definition API. Tenant theme/layout and admin layout settings persist through Identity. |
| Report definitions / saved reports | Partial | Entitlements offers generated exports and per-admin preferences, not a reusable saved-report definition/catalog. Compliance owns saved report records. |
| Report generation/export | Yes, bounded | Entitlements generates CSV/Excel/PDF and scheduled digests; Identity dashboard export handlers; Compliance report generation; Finance/Venue reports have independent scope. Compliance dashboard export is explicitly unfinished (501). |
| Widget/query/chart builders | Frontend partial | Builder layout/presentation preview only; no shared server registry, domain data-source contract or query builder. |
| Scheduling | Yes, bounded | Entitlements snapshot job and analytics report job. No Analytics-module scheduled dashboard job identified. |
| Permissions/feature gates | Yes, scattered | Analytics view + feature gate; Identity dashboard and tenant/admin settings permissions; Entitlements/Finance/Compliance endpoint policies. The dashboard quota declaration is not proof of enforcement. |
| Audit/security monitoring | Yes, Identity-owned | Identity audit/security queries power monitoring surfaces. |
| Data freshness | Partial and owner-specific | Analytics projection folds synchronously when recorded; Entitlements snapshots are nightly with real-time delta merge for current month; monitoring hooks use query refetch/stale intervals and response-cache headers. No common dashboard freshness contract. |

