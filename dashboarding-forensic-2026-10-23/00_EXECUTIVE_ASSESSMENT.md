# Executive Assessment

**Mission:** read-only discovery. Findings describe source as inspected on 2026-10-23; no architecture choice is made.

## Current state

SCRIPE has several things called dashboards, but no unified dashboarding product or configuration contract is evident in current source. `/overview` is the mounted gateway: it chooses a platform command center or tenant organization control center based on context. The tenant view has a typed, hard-coded catalog of 11 widgets, editable grid state, and a save/reset flow. The platform overview is a purpose-built composition with section toggles in component state. Separate analytics, monitoring, security, audit, compliance, billing, and venue workspaces own their data and presentation.

The `/dashboard` route redirects to `/overview`, but the dashboard data repository still feeds the platform overview. Tenant widget layout is serialized as `overviewLayout` inside tenant-level `DashboardThemeJson`, also used for visual settings and older builder keys. LocalStorage provides tenant-keyed and global cached copies. A separate admin customization experience edits theme/settings JSON and uses persisted `DashboardPreset` records. These are related but distinct mechanisms.

## Most important findings

1. **Configuration ownership is mixed.** Tenant layout is saved through “my tenant settings” API into tenant settings. UI affordances show to all non-impersonating users; server permission is authoritative. This behaves as tenant-level config, not per-user preference.
2. **Multiple dashboard concepts coexist.** Tenant widget grid, static platform overview, legacy dashboard hub/builder, visual theme builder, monitoring pages, and domain operational dashboards have separate registries, state, APIs, and owners.
3. **A broad JSON contract does double duty.** `DashboardThemeJson` validates appearance settings and permits `overviewLayout`, `builderCanvas`, widgets, and older layout fields. Removing dashboard keys or columns wholesale also removes active theme/customization behavior.
4. **Widget catalog is local and finite.** Tenant widgets are enumerated in a frontend registry and resolved by renderer switch. No dynamic cross-module contribution contract was found in this path.
5. **Backend authorization exists for inspected dashboard APIs.** Handlers resolve accessible tenant IDs. New overview call sites pass `true` for the UI dashboard-permission flag, so permission parity and no-access UX are weak; this is not evidence of backend bypass.
6. **A controller mapping gap exists.** `DraftDashboardThemeJson` is declared and handled, but inspected self-service and tenant-specific controller mappings omit it when constructing commands. Studio impact depends on the request path.
7. **Design authority is explicit in current source.** Root governance prescribes Nexus tokens; frontend CSS defines/uses `--nx-*`. Older Violet/theme tokens and docs remain, but do not establish current primary-action authority.

## Risks and confirmed debt

- Tenant vs user layout ownership is unresolved in product behavior: layout is written tenant-wide while local state has tenant-keyed and global cache slots.
- The layout save API is also used for broader customization. Removal/schema changes affect branding clients and preset flows.
- Tenant customization permission is not reflected in the current `canCustomize` predicate for non-impersonating users. Server-side authorization remains the security gate.
- There are legacy/parallel UI models. `/dashboard` redirects, but related APIs/domain are live.
- Backend submodule Git metadata is inaccessible, so its checked-out branch, HEAD, and dirty state cannot be established. Findings tie to the parent-recorded gitlink only.

## Potentially obsolete systems

- Standalone `DashboardView` route is retired by `/dashboard` redirect, and no direct App Router mount was found in route search. Its repository is still used by `/overview`; builder modules need consumer tracing before cleanup.
- `AllowedLayoutsJson` is stored, returned, and migrated; no backend policy consumer was found. Frontend/external clients are not excluded, so investigation only.
- Product docs describe 61-setting, cross-device builder capabilities. These are claims until each runtime path is confirmed.

## Recommended next discussions

Start with **who owns a dashboard layout**: tenant default, personal user layout, role/persona preset, or defined combination. Then distinguish operational workspaces from analytics/monitoring views, decide required cross-device sync, and define the widget catalog contract. Those choices determine whether a new module is warranted.

## Further verification

- Confirm submodule Git state with `.git/modules` access.
- Trace Studio draft autosave and confirm if the field is dropped.
- Verify permission and audit behavior on tenant-layout saves.
- Exercise first-time, corrupted-cache, tenant-switch, two-user and second-device flows.
- Check dynamic route/menu use of legacy `DashboardView`.
- Measure request fan-out and accessibility in runtime if separately authorized.
