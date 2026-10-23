# Frontend Dashboard Architecture

## Tenant Command Center

The live `/overview` route mounts `HomeView`, which chooses platform or tenant view based on context. Tenant view uses `useTenantOverviewViewModel`, a local registry, `TenantWidgetRenderer` switch, and grid/editor. The catalog is finite and shared-home owned, not contributed independently by business modules. The renderer has a React error boundary for synchronous render errors; asynchronous request failures remain with each query/view model.

`TenantOverviewLayout` has a `version` and ordered widget array with instance ID, widget type, 12-column span, visibility, optional title and arbitrary settings. It does not model user ID, branch scope or role in its key. Grid provides edit, add/remove, reorder/resize/settings and reset.

### Layout load/save precedence

1. Initial state tries `scr_tenant_overview_layout_${tenantId}`; accepts valid non-empty `widgets`.
2. Otherwise reads `PREF_DASHBOARD_SETTINGS.overviewLayout`.
3. Otherwise uses `DEFAULT_TENANT_OVERVIEW_LAYOUT`.
4. When tenant details resolve, hook rereads global preference and applies it, potentially overriding the tenant-keyed cache.
5. Save merges current JSON with `overviewLayout`, PUTs through `saveTenantDisplayPrefs`, then writes global and tenant-keyed LocalStorage and invalidates tenant queries.
6. Reset uses the same API and global cache; the tenant-keyed reset update was not confirmed.

No conflict-resolution or version comparison appears in this flow. API save failure shows an error and does not promote draft state; no offline queue is present in this hook. Corrupted JSON is swallowed and fallback continues. Multi-device behavior depends on backend settings being returned; no conflict test was run.

## Platform Command Center

`MonitoringOverview` is fixed composition. Five section visibilities are React state; customization drawer copy says locally saved, but inspected VM/drawer has no persistence write. It composes monitoring, platform health and tenant-list data across modules.

## Separate monitoring and domain workspaces

Dashboard hub, tenant analytics, audit, security, platform health, compliance, entitlements/billing, and venue pages have separate presentation/data flows. `/dashboard` redirects, but current `/overview` still uses monitoring dashboard repository/DTOs. Do not infer backend/query modules are unused from route retirement.

## Other customization surface

Customizer Studio `DashboardBuilderTab` edits visual settings. It is not the same interaction as choosing tenant data widgets. `useDashboardBuilderStore` is a separate Zustand store for a legacy canvas and undo/redo. Source indicates overlapping names/JSON, not one universal renderer.

## Boundaries and localization

- Shared home imports monitoring/identity repositories and view models directly, a cross-module coupling point.
- Tenant widgets are registered centrally; no stable module contribution API was found in this path.
- Home localization is under shared core locales, while monitoring submodules and venue own EN/AR pairs. Static inspection does not prove parity or RTL behavior.
- Current UI uses `--nx-*` tokens beyond dashboards.

## Evidence

- `modules/shared/home/presentation/viewmodels/useTenantOverviewViewModel.ts:24-269`.
- `tenantCustomizationTypes.ts`, `tenantWidgetRegistry.ts:24-184`.
- `TenantWidgetRenderer.tsx:23-149`; `TenantDashboardGrid.tsx:41-234`.
- `MonitoringOverview.tsx`; `usePlatformCommandCenterViewModel.ts:164-277`.
- `modules/analytics/monitoring/dashboard/src/presentation/viewmodels/useDashboardBuilderStore.ts:35-117`; `modules/admin/customization/branding/src/presentation/components/DashboardBuilderTab.tsx`.
