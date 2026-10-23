# Dashboard UX and Design System Audit

## Interaction and information hierarchy

Tenant control center supports edit mode, draft layout, add-widget library, removal/reorder/resize/settings, save/cancel and reset. Save is explicit rather than continuous. Errors surface through toast handling; a per-widget boundary isolates synchronous render failures. Layout hydration silently ignores malformed JSON and falls back. Platform command center is fixed composition; its drawer toggles section state but the inspected path does not persist it.

Venue operations, audit/security/analytics, billing and compliance keep purpose-built workflows and data. This preserves domain context but produces multiple dashboard-like patterns instead of one customization model.

## Responsive, localization, accessibility

- Tenant grid uses a 12-column layout and responsive CSS/tests. No browser viewport exercise was performed.
- EN/AR locale files exist for venue and monitoring submodules. Home strings are in shared core locales; static inspection cannot prove full parity or RTL drag behavior.
- Shared primitives and semantic tokens appear in inspected views. Event distribution includes text; chart-level accessible summaries are not consistent. Keyboard drag, screen-reader announcements, zoom and contrast were not runtime-audited.
- Compact Studio panel includes an explicit native-button exception and `aria-pressed`, allowed by the repository rule.

## Design authority

Root `AGENTS.md` and `.agents/rules/ui-components.md` prescribe Nexus tokens (`--nx-ground`, `--nx-surface`, `--nx-raised`, `--nx-ink*`, `--nx-accent*`) and flat bordered cards. `SCRIPE-Frontend/src/app/globals.css` defines tokens for dark/light modes and current UI uses them. Older theme variables and Violet palette references remain; their presence alone does not show Violet is current primary-action authority. Current CSS comments describe Signal Lime with ink foreground for accent fills.

## Confirmed UX risks

- Overview permission gate uses literal `true`, and non-impersonating users receive customization affordance regardless of permission hook; server remains authoritative.
- No visible multi-user conflict policy exists for tenant-wide layout writes.
- Platform section toggles appear component-local despite “saved locally” copy.
- Unknown/removed widget IDs reach renderer fallback. Layout type has a version, but no migration/normalization policy was demonstrated.

## Verification limitations

No keyboard, screen-reader, axe, browser, theme-switch or RTL runtime check was performed. No builds/tests were run. Static observations are not accessibility certification.

## Evidence

- `TenantOverviewView.tsx:19-58`; `useTenantOverviewViewModel.ts:136-269`.
- `TenantDashboardGrid.tsx:41-234`; `TenantWidgetRenderer.tsx:23-149`.
- `MonitoringOverview.tsx`; `PlatformCustomizeDrawer.tsx:98`; `usePlatformCommandCenterViewModel.ts:64-70,179-187,265-277`.
- `.agents/rules/ui-components.md`; root `AGENTS.md`; `Frontend/src/app/globals.css:4180-4299`.
