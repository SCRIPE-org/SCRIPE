# Legacy Cleanup and Migration Matrix

Classifications describe investigation posture, not approval to delete.

| Artifact / capability | Classification | Evidence and impact |
|---|---|---|
| `TenantSettings.DashboardThemeJson` / `SystemSettings.DashboardThemeJson` | KEEP / REUSE | Active theme, preference, overview-layout and system fallback contract. Removing breaks more than widget layout. |
| `DraftDashboardThemeJson` and publish/discard | INVESTIGATE | Persisted field and handlers exist; two controller mappings omit it. Confirm Studio route usage and saved drafts. |
| `AllowedLayoutsJson` | REMOVE_CANDIDATE / INVESTIGATE | Persisted/exposed; backend audit found no policy consumer. Frontend/external consumers unresolved. |
| `AllowAdminThemeOverride`, `AllowedAdminSettingsJson`, `AdminSettingsJson` | KEEP | Distinct tenant policy and personal admin preference capability; do not conflate with overview layout. |
| `DashboardPreset` table/entity/API/seed | KEEP / REUSE | Stores `DashboardThemeJson` snapshots and is used by preset save/list/apply UI. Removal loses presets and needs API/data migration. |
| Tenant widget registry, renderer and grid | REUSE / REPLACE selectively | Active overview depends on them. Retain UI assets while changing config if desired. |
| Tenant Overview LocalStorage keys | REPLACE only with migration plan | Tenant-keyed and global caches coexist. Cleanup can reset layouts or cause tenant-switch stale preference. Browser data is not centrally migratable. |
| Platform customize drawer state | INVESTIGATE | Copy says locally saved; inspected VM/drawer has component state and no persistence write. |
| Legacy `/dashboard` `DashboardView` | REMOVE_CANDIDATE for route/UI only | App Router route redirects; no direct mount found. Dynamic route/menu consumers not fully ruled out. Keep shared API/repository until consumers migrated. |
| Identity dashboard APIs/domain/repository | KEEP / REUSE | Current platform `/overview` composes dashboard repository; backend applies permission and accessible-tenant scope. |
| `useDashboardBuilderStore` / old canvas | INVESTIGATE | Separate Zustand state/canvas exists. Trace import graph and persisted JSON before removal. |
| Product/architecture docs asserting full sync | INVESTIGATE | Claims need source/runtime proof before retention or cleanup decisions. |

## Safe removal assessment

No persisted backend field or table is shown safe to remove. Strongest candidate is `AllowedLayoutsJson` because no backend consumer was found, but frontend/external uses and stored data are unresolved. `/dashboard` is already a redirect; module cleanup still needs dynamic route/import analysis.

## Safe retirement sequence for discussion

1. Enumerate API consumers, flags, presets, and tenant/system/admin JSON; establish export/backup and compatibility window.
2. Choose ownership (tenant default vs personal vs role preset) and replacement schema.
3. Add compatibility reads/usage telemetry before stopping writes.
4. Transform known layouts and preset snapshots; preserve rollback data.
5. Remove old UI writes only after parity; keep unrelated theme, language, branding and policy.
6. Deprecate endpoint/fields with rollback window; only later plan column/table removal through approved migrations.
7. Verify tenant isolation, permission, presets, multi-device behavior and rollback before schema deletion.

No steps were executed.
