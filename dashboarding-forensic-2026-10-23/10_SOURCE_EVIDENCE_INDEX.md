# Source Evidence Index

## Reproducible repository snapshot

- Observation date: 2026-10-23 (client context, Africa/Cairo).
- Parent repository: branch `Feature/Party`; HEAD `047efb2bb776fecdaaf4b3ebc3c5b69f730797b6`; commit time `2026-10-23T16:49:11+03:00`.
- Root status: `git status --short --ignore-submodules=all` returned no entries before reports. Regular recursive `git status --short` failed while Git entered `SCRIPE-Backend` metadata.
- Parent gitlinks: Backend `6be52e13276cfecf351a2e3ebee5740586ff71fc`; Frontend `d2b0c58c510ac1f386c824d44e99aab737e3b05e`; Docs Portal `5e04c6303d8fa47173351972843825fab6ce73f9`; Coach App `7b461c310aed127dbb283c72077e08a3f95f96bf`; Dev Tools `4bde80772f775f1077a08d3fe233bd936e8fd828`.
- Submodule branch/checked-out HEAD/dirty state: **unverified**; `.git/modules/SCRIPE-Backend` and Frontend access denied. Gitlink is parent-recorded revision, not proof worktree matches it.
- Active worktrees: `git worktree list` showed parent checkout only; Codex `list_artifacts` returned no attached worktrees/PRs.
- Droprompt: skipped because `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1` was absent. No credential was read/logged.
- Verification: source/search only. No build, test, DB status, browser runtime or destructive command.

## Findings and source pointers

| Finding | Evidence | Method / confidence | Tests / ambiguity |
|---|---|---|---|
| `/overview` chooses platform vs tenant HomeView | `Frontend/src/app/(modules)/(workspace-admin)/overview/page.tsx:5-15`; `modules/shared/home/presentation/views/HomeView.tsx:15-33` | Route/branch inspection; high | No runtime route check. |
| `/dashboard` redirects | `Frontend/src/app/(modules)/(workspace-analytics)/dashboard/page.tsx:3-11` | App Router source; high | Dynamic route use not ruled out. |
| Tenant catalog has 11 hard-coded widgets | `modules/shared/home/presentation/components/tenant-command-center/tenantWidgetRegistry.ts:24-177`; renderer `TenantWidgetRenderer.tsx:83-149` | Source enumeration; high | Registry tests exist; not run. |
| Tenant layout uses two local cache keys and server save | `modules/shared/home/presentation/viewmodels/useTenantOverviewViewModel.ts:81-132,158-189,212-269`; `core/services/module-bridges.ts:63-65`; customization service `:42-55` | Flow trace; high | No runtime conflict test. |
| DashboardThemeJson includes layout keys | Backend `Identity.Domain/Entities/TenantSettings.cs:163-188`; `Identity.Application/Validation/DashboardThemeJsonValidator.cs:12-47` | Entity/validator; high | DB contents not inspected. |
| Tenant/system fallback and presets exist | `Identity.Application/Queries/Tenant/GetMyTenantSettingsQueryHandler.cs:127-140`; `Identity.Domain/Entities/DashboardPreset.cs:5-77`; handlers, migrations, seeder | Static flow; high | No DB status/row inventory. |
| Draft field omitted by two controller mappings | `Host/API/Controllers/Customization/CustomizationController.cs:177-215`; `Host/API/Controllers/Tenancy/TenantsController.cs:342-386`; request/command include field | Mapping comparison; high | Studio route usage needs confirmation. |
| Dashboard query tenant scope | `Host/API/Controllers/System/DashboardController.cs:19-23,36-58,74-99,115-145`; `GetDashboardSummaryQueryHandler.cs:43-83`; `DataScopeService.cs:27-82,106-124,144-198` | Controller/handler; high | No permission integration test run. |
| Branch scope absent in inspected Identity dashboard contract | Same controller/query/handler set | Contract inspection; high for these APIs | Not generalized to venue/other modules. |
| Overview UI permission gate passes true | `Frontend/modules/shared/home/presentation/viewmodels/usePlatformCommandCenterViewModel.ts:164-168`; tenant hook `:24-30`; `useOverviewViewModel.ts:28-61,88-112` | Call chain; high | Backend still enforces. |
| Customization affordance ignores permission for normal session | `useTenantOverviewViewModel.ts:77-80` | Predicate; high | Write remains server-authorized. |
| Tenant save is tenant/system scope, not personal | `CustomizationService.ts:50-55`; controller `CustomizationController.cs:165-217`; handler `UpdateMyTenantSettingsCommandHandler.cs:40-60,108-152`; per-admin `Admin.cs:152-157` and controller `:365-393` | Front-to-back trace; high | Feature enforcement not runtime exercised. |
| Venue operational overview | `Frontend/src/app/(modules)/(workspace-venue)/venue/page.tsx:1-16`; `modules/venue/venue-overview/.../VenueOverviewView.tsx:139-254`; VM `:60-129` | Route/view; high | Service calls are domain-specific. |
| Platform customize state appears transient | `MonitoringOverview.tsx`; `PlatformCustomizeDrawer.tsx:98`; `usePlatformCommandCenterViewModel.ts:64-70,179-187,265-277` | State/write search; high | Runtime remount not tested. |
| Current Nexus token authority | Root `AGENTS.md`; `.agents/rules/ui-components.md`; `Frontend/src/app/globals.css:4180-4299` | Governance + CSS; high | No automated token audit. |
| Cross-module imports from shared home | `usePlatformCommandCenterViewModel.ts:6-19`; `useOverviewViewModel.ts:11`; mapper imports dashboard entities | Import inspection; high | Not evidence of cycle/runtime failure. |

## Governance read

Root `AGENTS.md`; `.agents/rules/frontend-architecture.md`; `.agents/rules/frontend-patterns.md`; `.agents/rules/backend-architecture.md`; `.agents/rules/api-conventions.md`; `.agents/rules/domain-modeling-and-performance.md`; `.agents/rules/security-and-infrastructure.md`; `.agents/rules/ui-components.md`. No nested `AGENTS.md` found under inspected backend/frontend trees. Historical `Architecture_Docs/` and commercial docs are claims, not implementation evidence.
