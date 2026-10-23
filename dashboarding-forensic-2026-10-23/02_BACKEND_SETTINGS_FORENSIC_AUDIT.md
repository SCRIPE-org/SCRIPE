# Backend Settings Forensic Audit

## Settings and contracts

| Artifact | Scope / meaning | Storage and consumers | Removal impact |
|---|---|---|---|
| `TenantSettings.DashboardThemeJson` | Tenant published display JSON. Entity comments describe theme defaults; validator also permits `overviewLayout`, `builderCanvas`, widgets, `gridRows`, older `layout`, `sections`, `kpiCards`, `charts`, `greeting`, and basic prefs. Broader than colors alone. | TenantSettings; read by tenant branding/settings; written by tenant settings commands; frontend theme provider and Tenant Overview consume it. System settings provide fallback. | Removing breaks visual customization, tenant layout, theme application and preset application. |
| `DraftDashboardThemeJson` | Unpublished theme/display draft promoted on publish and cleared on publish/discard. | TenantSettings/SystemSettings; DTO/commands/handlers include it. Two inspected update controller mappings omit it. | Confirm Studio route contract before retirement; draft/publish may be affected. |
| `AllowedLayoutsJson` | Tenant list of allowed layout slugs, described as edition gated. | TenantSettings, DTO, command, migration. No backend policy consumer found; frontend/external use not excluded. | `REMOVE_CANDIDATE / INVESTIGATE`, not safe to drop. |
| `AllowAdminThemeOverride` + `AllowedAdminSettingsJson` | Tenant policy for whether personal admin overrides are allowed and which paths. Distinct from tenant layout. | TenantSettings; admin preference handlers validate against tenant allowlist. | Preserve until separate policy is migrated. |
| `Admin.AdminSettingsJson` | Per-admin preference overrides, not tenant defaults. | Admin entity; self GET/PUT endpoints; frontend settings sync. | Removal loses per-user preferences and cross-device behavior where used. |
| `SystemSettings.DashboardThemeJson` and draft/version | Platform defaults/draft; tenant query resolves tenant value then system default. | System settings, customization API and publish/discard handlers. | Removing breaks global default/fallback. |
| `DashboardPreset` | Saved snapshot of current tenant/system `DashboardThemeJson`; system presets are seeded; tenant presets are owner scoped. | IdentityDbContext, entity configuration, repository, table/migrations, save/list/apply/delete endpoints and UI. | Removal loses catalog and user snapshots; requires API/data migration. |

## Contract flow

- Self service: `GET/PUT /customization/settings`, `tenant_settings.view/update`.
- Specific tenant: `GET/PUT /tenants/{id}/settings`, `tenants.view/update`.
- Reads project tenant settings and fall back to system settings where applicable.
- Update handlers validate/sanitize `DashboardThemeJson`; publish promotes draft; preset save snapshots JSON; apply copies snapshot into tenant or system settings.
- Tenant Overview calls `saveTenantDisplayPrefs(json)`, which PUTs `{ dashboardThemeJson }` through customization service. Active widget layout is therefore stored as tenant-level customization JSON.

## Confirmed mapping gap

`TenantSettingsDto` and `UpdateMyTenantSettingsCommand` include `DraftDashboardThemeJson`, and handlers validate/store it. The inspected controller mappings at `CustomizationController.cs:177-215` and `TenantsController.cs:342-386` do not pass `request.DraftDashboardThemeJson`. Requests through those routes cannot persist this field. Whether Studio autosave uses these routes is a separate frontend integration question.

## Persistence/schema and coverage

Entity, configurations, SQL Server/PostgreSQL/Oracle migration snapshots include dashboard settings and presets. Initial migration creates `DashboardPresets` and related fields. Backend audit found no focused tests by dashboard preset/theme identifiers; indirect coverage is not excluded. No DB status or test command was run.

## Important distinctions

Theme, language, sidebar collapse, branding, drafts, allowed layouts, tenant widget arrangement, and per-admin settings are not interchangeable. Deleting `DashboardThemeJson` to retire widget layout also removes actively read visual settings and system fallback. Preserve per-admin preferences separately from tenant defaults.

## Evidence

- `Identity.Domain/Entities/TenantSettings.cs:153-195`; `Identity.Application/Validation/DashboardThemeJsonValidator.cs:12-47`.
- `Identity.Application/DTOs/Tenant/TenantSettingsDto.cs:108-123`; `Identity.Application/Queries/Tenant/CustomizationCommands.cs:99-112`.
- `Host/API/Controllers/Customization/CustomizationController.cs:151-215`; `Host/API/Controllers/Tenancy/TenantsController.cs:322-386`.
- Frontend `modules/admin/customization/branding/src/data/services/CustomizationService.ts:42-55`; `modules/shared/home/presentation/viewmodels/useTenantOverviewViewModel.ts:158-189`.
- Presets: `Identity.Domain/Entities/DashboardPreset.cs:5-77`, configuration, seeder and `Identity.Application/Commands/DashboardPreset/*`.
