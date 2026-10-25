# Analytics Architecture and Data Flows

## Basis

Diagrams and conclusions primarily use the GitHub source snapshots listed in [07](07_SOURCE_EVIDENCE_INDEX.md), with targeted local frontend symbol checks. The local branch is `Feature/CRM`; exact local HEAD/submodule revisions and source parity remain unverified. Prior forensic reports were read from the connected monorepo snapshot; validate source alignment before a design decision is finalized.

## 1. Metric-event foundation

    Business module
      -> Core RecordAnalyticsEvent / IAnalyticsRecorder
      -> AnalyticsRecorder: effective tenant + entity-type validation + idempotency
      -> AnalyticsEventRepository + AnalyticsDailyMetricRepository
      -> AnalyticsDbContext in analytics schema / unit of work save
      -> GetAnalyticsEventsQuery / GetDailyMetricsQuery
      -> AnalyticsMetricsController (permission, admin, rate limit, bounds)
      -> Analytics Event Stream UI

As built: AnalyticsEvent is append-only and tenant-aware. AnalyticsRecorder derives tenant scope from ICurrentUser.EffectiveTenantId; missing effective tenant fails closed. Subject entity types are checked through IEntityTypeRegistry; subjects remain logical IDs rather than cross-module foreign keys. The recorder performs idempotency checks and folds numeric values/counts into the daily bucket. AnalyticsDbContext owns both models and global tenant filters. Reads are projected to DTOs; event reads paginate and daily metrics bound their date range. The three provider migration sets are module-owned.

Limitation: TrackEventCommand exists, but its handler returns mock success; the operator controller intentionally exposes query-only endpoints. The recorder is the implemented persistence route. Source comments indicate business-module producers as later waves; indexed source search did not identify production call sites. No event bus subscription or Analytics-owned scheduled aggregation was found in the inspected module tree. AnalyticsDailyMetric is a persisted pre-aggregate, not a database-native materialized view.

## 2. Dashboard and monitoring read paths

    Identity-owned monitoring:
      System Dashboard API -> Identity dashboard queries -> Identity audit logs
                                                -> Identity admin/user/tenant/role repositories

    Entitlements-owned business analytics:
      Subscriptions -> nightly AnalyticsSnapshotJob -> Entitlements AnalyticsSnapshot
                   -> revenue/cohort/LTV/health queries -> report preferences/digest/export

    Finance-owned operations:
      Finance API -> Finance analytics repository -> invoices/payments/refunds

    Frontend:
      Monitoring frontend -> Identity API
      Billing analytics UI -> Entitlements API
      Tenant/Platform Command Centers -> Identity overview + Platform Health

Identity dashboard queries scope records with IDataScopeService and Identity repositories. System DashboardController composes those queries and an ISubscriptionDashboardProvider contract; Entitlements provides subscription-dashboard data behind the contract. The monitoring frontend monitoring/di.ts sends dashboard/audit/security/analytics requests to Identity API service. Tenant and Platform Command Centers use shared Home ViewModels and Identity providers, plus Platform Health.

Entitlements owns monthly analytics snapshots in its own database/context. AnalyticsSnapshotJob computes per-tenant and Guid.Empty platform rows nightly; revenue reads merge historical snapshots with a current-period live delta. The job also consumes an ITenantActivityResolver contract for Identity-owned activity. Finance computes invoice/payment/refund analytics in FinanceAnalyticsRepository against Finance entities and applies tenant/resource/profile predicates. Those computations should remain with their source owners.

## 3. Dashboard configuration and persistence flows

    TenantOverviewView + TenantDashboardGrid
      -> useTenantOverviewViewModel
      -> PUT /api/v1/customization/settings -> Identity TenantSettings.DashboardThemeJson.overviewLayout
      -> tenant-scoped browser cache

    useDashboardLayout
      -> local admin settings + admin-settings-changed event
      -> Identity per-admin AdminSettingsJson.dashboardLayouts

    DashboardStudioPanel / builder
      -> Zustand draft -> customization bridge -> Identity tenant settings
      -> local display-preferences cache

Tenant command-center layout is a 12-column list of widget instances with order, visibility, span, optional title and settings. The ViewModel writes serialized overviewLayout through Identity's `PUT /api/v1/customization/settings` endpoint, then updates browser caches; reset writes the default layout through the same route. It is organization-level persisted configuration, not an individual user's independent layout. The inspected load path reads tenant-keyed local storage first, then a later effect reapplies global `PREF_DASHBOARD_SETTINGS.overviewLayout` when tenant details arrive, which can overwrite the tenant copy. The customization affordance is shown to non-impersonating users even without a locally observed permission result; the backend `tenant_settings.update` check remains authoritative.

Generic useDashboardLayout reads/writes layout data inside DASHBOARD_SETTINGS and emits a sync event; useAdminSettingsSync reconciles this with per-admin AdminSettingsJson on Identity. This is the existing personal/admin preference boundary. The monitoring theme/builder has another local Zustand draft, saves theme/layout JSON through the tenant customization bridge and caches PREF_DASHBOARD_SETTINGS. TenantSettings.DashboardThemeJson accepts theme plus layout/widget builder fields, so ownership and migration versioning are mixed in a broad JSON document.

Backend DashboardPreset is an Identity customization snapshot of current DashboardThemeJson, system- or tenant-owned, that can be applied to tenant settings. It is not a role/persona dashboard definition entity and has no placement/read-model API of its own.

## 4. Data ownership and boundary findings

| Data | Owner | Consumer pattern |
|---|---|---|
| Raw analytics facts and generic daily rollup | Analytics module/schema | Core recorder contract in; Analytics query/API out. No inspected direct foreign-module persistence access. |
| Audit/security facts and platform/admin counts | Identity | Identity queries and scope service return DTOs to dashboard views. |
| Tenant layout/theme defaults and preset snapshots | Identity customization/settings | Frontend bridge through tenant settings; server validation/permissions apply. |
| Per-admin layout preferences | Identity Admin settings | Frontend core settings sync through Identity API; blob currently generic. |
| Subscription/revenue business projections and reports | Entitlements | Entitlements repositories/queries/jobs/exports, consumed by billing UI and provider contracts. |
| Invoices, payments, refunds and resource financial slices | Finance | Finance query contract and Finance API. |
| Compliance report lifecycle | Compliance | Compliance-owned report entities, endpoints and access checks. |
| Widget visuals, local registry and layout rendering | Frontend feature owners | Views/ViewModels and UI primitives; these do not establish a backend data contract. |

No evidence supports making Analytics a cross-module SQL/report orchestrator. The healthy pattern already visible is module-local business query plus narrow public application contract, then dashboard composition in frontend/host. A new dashboard configuration owner, if later approved, must call business read contracts and never read module DbContexts directly.

## 5. Security, cache and freshness observations

* Analytics event APIs are authenticated, admin-only, permission-gated and rate-limited; query handlers are feature-gated. Analytics repositories inherit context tenant filters; event page size is capped at 100 and daily range at 366 days.
* Identity dashboard queries request tenant IDs through IDataScopeService; controller response caches vary by authorization and X-Tenant-Context, and by days where relevant.
* Entitlements handlers check tenant access, deny platform-wide access to tenant-scoped callers, and use Guid.Empty as an explicit platform aggregate convention in the snapshot store. Verify each endpoint policy independently; uniform authorization is not inferred.
* Tenant command-center registry has optional permission/module fields, but a client registry is not the authorization boundary. Future server-backed configuration must filter/reject unauthorized data on the server and source APIs remain authoritative.
* Freshness is heterogeneous: Analytics projection is synchronous with successful record; Entitlements historical data is nightly plus current-period delta; Identity endpoints use response caching and frontend TanStack stale/refetch timers. There is no shared per-widget freshness/last-updated contract.

