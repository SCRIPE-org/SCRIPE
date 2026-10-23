# Dashboard and Widget Inventory

Routes come from App Router source; runtime permission/menu visibility was not exercised. “Overview” is not automatically a generic dashboard.

| Surface | Route / entry | Owner and purpose | Data / authorization | Customization and status |
|---|---|---|---|---|
| Platform Command Center | `/overview` → `HomeView` → `PlatformOverviewView` → `MonitoringOverview` | Shared home; platform administrators. KPIs, activity, service health, attention items, shortcuts. | `usePlatformCommandCenterViewModel` composes dashboard repository, platform-health VM, SignalR and tenant list; Identity APIs use `dashboard.view` and accessible tenant scope. | Fixed composition. Section visibility is React state; drawer says locally saved but no persistence write found. |
| Tenant Organization Control Center | `/overview` → `HomeView` → `TenantOverviewView` | Shared home; tenant admins/operators. Tenant snapshot, setup, usage, notices and activity. | `useTenantOverviewViewModel` uses overview + tenant stats/profile, then mapper; query keys include tenant context. | Configurable 12-column grid. 11 widgets. Saves `overviewLayout` in tenant settings JSON and LocalStorage. |
| Legacy Analytics Dashboard Hub | `/dashboard` redirects to `/overview`; `DashboardView` remains exported | Monitoring dashboard module; Overview/Audit/Security/Analytics tabs. | Dashboard service/repository and Identity APIs; SignalR invalidates dashboard queries. | Builder store/theme hooks remain. No direct App Router mount found; APIs still feed `/overview`. |
| Tenant Analytics | `/analytics` → `TenantAnalyticsView` | Analytics/monitoring; tenant metrics and charts. | Analytics-owned service/repository and APIs. | Purpose-built analytical page; not shown to share Tenant Overview layout. |
| Audit workspace | `/audit` → `AuditView` | Monitoring/audit; searchable audit records and summary. | Audit repository/service/endpoints; permission-aware UI. | Fixed audit workspace. |
| Security workspace | `/security` → `SecurityDashboardView` | Monitoring/security events, access, sessions and posture. | Security repository/endpoints; server and UI permission controls. | Dedicated monitoring workspace. |
| Platform Health | `/platform-health` → `PlatformHealthView` | Runtime/service health and telemetry. | Platform-health VM/API; platform/superadmin and permission guard; auto-refresh may poll every 8 seconds. | Fixed monitoring surface. |
| Compliance dashboard | `/compliance` → `ComplianceDashboardView` | Admin compliance posture and controls. | Compliance module service/repository and backend queries. | Module-owned; no shared widget system found. |
| Venue operations overview | `/venue` → `VenueOverviewView` | Venue command surface: schedule, resources, demand, revenue, activity. | Venue VM/repository/service and venue APIs. | Fixed operational dashboard; EN/AR locales. |
| Billing / subscriptions / Stripe views | Routes under `/entitlements`, e.g. billing hub, billing dashboard, subscriptions overview, platform Stripe, commission dashboard, entitlements analytics | Entitlements; billing/subscription operations and analytics. | Entitlements-owned view models/services and backend queries. | Domain-owned; no evidence they share tenant layout. |
| Contacts overview | `/party-kernel` → `ContactsOverviewView` | Party Kernel; operational contacts/organization summary. | Party module view model/repository. | Overview page, not shown as generic dashboard. |
| Dashboard preview | `/dashboard-preview` → `DashboardPreviewShell` | Customization/branding studio preview. | `MockDashboardContent`. | Preview-only, not live operational data. |
| Dashboard Builder / theme settings | Customization Studio `DashboardBuilderTab` | Branding/customization of appearance and settings. | Settings providers and customization APIs; tenant/system/admin scopes differ. | Not equivalent to widget selection. Validator permits visual and layout settings in `DashboardThemeJson`. |

## Tenant widget catalog

`SCRIPE-Frontend/src/modules/shared/home/presentation/components/tenant-command-center/tenantWidgetRegistry.ts` declares `heroBanner`, `kpiCards`, `getStarted`, `needsAttention`, `products`, `quickActions`, `usageGrid`, `recentActivity`, `activityCharts`, `systemNotices`, `successPartner`. Defaults are fixed and ordered; `TenantWidgetRenderer.tsx` resolves IDs with a switch. Layout shape includes version, widget instance ID, type, column span, visibility, optional title/settings. Metadata can express category, singleton, permission/module and setting capabilities; that does not prove every filter is enforced.

## Categories without a confirmed dedicated dashboard

Inspected route/component inventory did not establish separate home dashboards for HRMS, CRM, Academy, or branch workspaces. No generic platform health/security/analytics widget contribution path was found. This is bounded source inventory, not proof no dynamically registered route exists.

## Evidence pointers

- `/overview`: `SCRIPE-Frontend/src/app/(modules)/(workspace-admin)/overview/page.tsx:5-15`; `modules/shared/home/presentation/views/HomeView.tsx:15-33`.
- Redirect: `src/app/(modules)/(workspace-analytics)/dashboard/page.tsx:3-11`.
- Registry/defaults: `tenantWidgetRegistry.ts:24-177`; renderer `TenantWidgetRenderer.tsx:23-149`; grid `TenantDashboardGrid.tsx:41-234`.
- Venue: `src/app/(modules)/(workspace-venue)/venue/page.tsx:1-16`; `modules/venue/venue-overview/src/presentation/views/VenueOverviewView.tsx:139-254`.
