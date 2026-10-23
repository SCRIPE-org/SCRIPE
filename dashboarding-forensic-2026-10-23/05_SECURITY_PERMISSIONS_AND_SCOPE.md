# Security, Permissions, and Organizational Scope

## Verified server enforcement

Identity `DashboardController` endpoints are authenticated and permission gated. Summary, login activity, recent changes and event distribution use `dashboard.view`; security endpoints use `security.view`. Handlers resolve allowed tenant IDs via `IDataScopeService.GetAccessibleTenantIdsAsync("dashboard.view")` before repository calls. The scope service considers context tenant, hierarchy/descendants, own tenant or platform access; tenant-admin all-tenant access is bounded to its hierarchy. This is real server tenant scoping for inspected Identity dashboards.

The inspected dashboard contracts expose no branch ID. The summary handler aggregates platform/tenant/identity counts, not venue/branch operational records. This does not establish that other modules lack branch authorization.

## Frontend parity gaps

- `/overview` platform and tenant view models call `useOverviewViewModel(true)`. The hook uses this argument to enable requests rather than deriving it from `usePermission`; UI no-access behavior is therefore weak. API authorization remains the security boundary.
- Tenant customization computes `canCustomize = canUpdateCustomization || !isImpersonating`; non-impersonating users get the UI affordance regardless of the permission hook. Save reaches protected tenant settings API; this is UI mismatch, not confirmed write bypass.
- Legacy `DashboardView` gates Audit/Security tab visibility but not every other control/data path; its route currently redirects.

## Cache dimensions

- Dashboard query keys include tenant context (`tenantId ?? "system"`); overview queries include tenant IDs/context.
- Several controller response-cache attributes vary by Authorization and X-Tenant-Context; recent-changes caching differs.
- No branch dimension appears in inspected dashboard query keys/contracts. No runtime proxy/cache test was run; source attributes express intended variation, not deployed behavior.

## Visibility, configuration, and data access

Registry metadata can express a required permission/module, but frontend filtering is not data authorization. Tenant layout saving uses tenant-settings permissions. Widget data endpoints must independently enforce their module permissions and tenant/branch scopes.

## Gaps and open checks

- UI call sites pass literal `true` to dashboard permission gate.
- Customization UI affordance is broader than the permission hook.
- `PUT /customization/settings` is class-level AdminOnly and requires `tenant_settings.update`; permission is feature gated. Handler routes by current user `TenantId`, not a client-supplied tenant ID. Users with a tenant write tenant-shared `TenantSettings.DashboardThemeJson`; platform admins without a home tenant write `SystemSettings.DashboardThemeJson`.
- A separate `Admin.AdminSettingsJson` and `/customization/admins/settings` mechanism stores per-admin preferences. Tenant layout save does not use it.
- No multi-branch manager scenario or tenant role matrix was run. Identity dashboards inspected are tenant scoped; other module behavior remains unverified.

## Evidence

- `Host/API/Controllers/System/DashboardController.cs:19-23,36-58,74-99,115-145`.
- `Identity.Application/Queries/Dashboard/GetDashboardSummaryQueryHandler.cs:43-83`; `Identity.Application/Services/DataScopeService.cs:27-82,106-124,144-198`.
- `Frontend/src/modules/shared/home/presentation/viewmodels/useOverviewViewModel.ts:28-61,88-112`; `usePlatformCommandCenterViewModel.ts:164-168`; `useTenantOverviewViewModel.ts:24-30,77-80`.
- `CustomizationController.cs:19-27,165-217`; `UpdateMyTenantSettingsCommandHandler.cs:40-60,108-152`.
- `Identity.Domain/Entities/Admin.cs:152-157`; `CustomizationController.cs:365-393`.
