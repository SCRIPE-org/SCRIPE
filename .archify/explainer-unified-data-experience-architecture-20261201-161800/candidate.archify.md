# How does SCRIPE unify Responsive Data Workbenches, server-side sorting, and Payer privacy across 14 modules? {#unified-data-experience-architecture}

SCRIPE unifies `14` frontend module trees and `.NET 10` list endpoints onto one Responsive Data Workbench, reaching **`9.4 / 10` UX (`ACCEPT`)** with `0 / 22` horizontal scroll overflows.[](source:crud_shell)

- `useDataGridPreferences` and `DataGridColumnsPanel` persist column visibility, order, sizing, density, view mode, and summary state per tenant, user, and table.[](source:fe_prefs)
- End-to-end server-side sorting connects `useCrudViewModel` and `TanStackCrudTable` to typed backend `sortBy` allowlists with deterministic `.ThenBy(Id)` tie-breakers.[](source:be_opp_repo)
- `GenericCrudView` coordinates collapsible `Summary` strips, `< xl` icon-only View Switchers, `Filters` sheets, `CrudDetailDrawer`, and `< md` `KanbanMobileStageView`.[](source:crud_shell)
- Container-width column budgeting and batch `IPartyReader.GetDisplayNamesByIdsAsync` eliminate horizontal table scroll (`0 / 22` captures) and raw AES-GCM ciphertext (`0` leaks).[](source:be_party_reader)

@answer scope="SCRIPE Responsive Data Workbench (BE + FE)"
@meta locale=en style=editorial quality_profile=showcase
@source be_party_contract title="IPartyReader Batch Tenant-Scoped Contract" path=SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs
@source be_party_reader title="PartyReader Single-Query Tenant Projection" path=SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/Services/PartyReader.cs
@source be_finance_queries title="GetCustomerInvoicesQueryHandler PayerDisplayName & Sorting" path=SCRIPE-Backend/src/Modules/Finance/Finance.Application/Queries/FinanceQueryHandlers.cs
@source be_opp_repo title="CrmOpportunityRepository Typed Sort Allowlist & Tie-Breaker" path=SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/Repositories/CrmOpportunityRepository.cs
@source crud_shell title="GenericCrudView Compact Shell, Summary & Auto Sort" path=SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx
@source detail_drawer title="CrudDetailDrawer Side-End Inspector Sheet" path=SCRIPE-Frontend/src/core/crud/components/crud-detail-drawer.tsx
@source status_tabs title="CrudStatusTabs Underline & RTL Roving Tablist" path=SCRIPE-Frontend/src/core/crud/components/crud-status-tabs.tsx
@source fe_datagrid title="TanStackCrudTable Responsive Data Workbench" path=SCRIPE-Frontend/src/core/crud/table/TanStackCrudTable.tsx
@source fe_prefs title="useDataGridPreferences Scoped Persistence Hook" path=SCRIPE-Frontend/src/core/crud/table/useDataGridPreferences.ts
@source fe_cols_panel title="DataGridColumnsPanel Search, Lock & Reorder" path=SCRIPE-Frontend/src/core/crud/table/DataGridColumnsPanel.tsx
@source fe_grid_utils title="dataGridUtils Container Budget & Target Guards" path=SCRIPE-Frontend/src/core/crud/table/dataGridUtils.ts
@source fe_mobile_list title="DataGridMobileList 3-Line Mobile Card Engine" path=SCRIPE-Frontend/src/core/crud/table/DataGridMobileList.tsx
@source fe_cells title="Composable Domain-Independent Cell Primitives" path=SCRIPE-Frontend/src/core/crud/cells/CellIdentity.tsx
@source fe_kanban title="GenericWorkflowKanban 256px Modular Board" path=SCRIPE-Frontend/src/core/crud/kanban/GenericWorkflowKanban.tsx
@source fe_kanban_mobile title="KanbanMobileStageView Single-Stage Navigator" path=SCRIPE-Frontend/src/core/crud/kanban/KanbanMobileStageView.tsx
@source fe_nexus_layout title="NexusLayout Auto-Collapsed Sidebar <= 1280px" path=SCRIPE-Frontend/src/core/ui/layout/nexus/nexus-layout.tsx

## How do Backend contracts, Core Workbench engines, and 14 module trees connect? {#ude-system-topology}

@architecture id=ude-topology title="SCRIPE Responsive Data Workbench Full-Stack Architecture"
| role frontend | Module Consumers & Shell |
| role backend | Core Workbench & Primitives |
| role security | Security, PBAC & Persistence |
| role database | Backend Sort & Party Readers |
| mod_consumers | 14 Frontend Module Trees | frontend | source:crud_shell |
| nexus_shell | NexusLayout Shell (`<=1280px`) | frontend | source:fe_nexus_layout |
| crud_shell_node | GenericCrudView & DetailDrawer | backend | source:detail_drawer |
| datagrid_engine | TanStackCrudTable Workbench | backend | source:fe_datagrid |
| grid_prefs_node | useDataGridPreferences & Columns | security | source:fe_prefs |
| cell_kit | 6 Cell Primitives & Mobile List | backend | source:fe_cells |
| kanban_engine | Desktop & Mobile Kanban | backend | source:fe_kanban_mobile |
| fe_sec_guard | URL Sanitizer, PBAC & FLS | security | source:fe_grid_utils |
| be_sort_api | Typed Sort Allowlists + ThenBy | database | source:be_opp_repo |
| party_reader | PartyReader Tenant Batch Read | database | source:be_party_reader |
| nexus_shell > mod_consumers | auto-collapse rail |
| mod_consumers > crud_shell_node | 62 CRUD views | emphasis |
| mod_consumers > datagrid_engine | direct grids |
| crud_shell_node > datagrid_engine | sort + toolbar | emphasis |
| crud_shell_node > kanban_engine | 3-state stages |
| datagrid_engine > grid_prefs_node | tenant+user prefs | security |
| datagrid_engine > cell_kit | 2-arg render | emphasis |
| cell_kit > fe_sec_guard | sanitize + guards | security |
| datagrid_engine > be_sort_api | sortBy + sortDirection | emphasis |
| be_sort_api > party_reader | batch TenantId read | emphasis |

@steps id=ude-topology-steps
| s_shell_rail | NexusLayout Shell (`<=1280px`) | Auto-collapses the secondary navigation rail at `<= 1280px` (`matchMedia`), freeing `+240px` for laptop and tablet tables. | ude-topology | nexus_shell |
| s_mods | 14 Frontend Module Trees | Unites `62` `GenericCrudView` screens, `4` direct `TanStackCrudTable` grids, `3` Kanban boards, and `60` classified table files. | ude-topology | mod_consumers |
| s_crud | GenericCrudView & DetailDrawer | Coordinates `PageHeader compact`, collapsible `Summary` strips, `Filters` sheets, `< xl` icon-only View Switchers, and `CrudDetailDrawer`. | ude-topology | crud_shell_node |
| s_grid | TanStackCrudTable Workbench | Enforces `manualSorting: true`, container-width column priority budgets (`0` horizontal scroll), sticky `Actions` borders, and `datagrid-bulk-bar`. | ude-topology | datagrid_engine |
| s_prefs | useDataGridPreferences & Columns | Stores visibility, order, sizing, density, view mode, and summary state under `scripe:datagrid:v1:${tenantId}:${userId}:${tableId}`. | ude-topology | grid_prefs_node |
| s_cells | 6 Cell Primitives & Mobile List | Pairs `CellIdentity`, `CellStatusDot`, `CellAvatar`, `CellNumeric`, `CellProgress`, and `CellDate` with 3-line `DataGridMobileList` cards (`390px`). | ude-topology | cell_kit |
| s_kanban | Desktop & Mobile Kanban | Renders `256px` desktop stage lanes and `< md` `KanbanMobileStageView` + `KanbanStagePickerSheet` + `KanbanMoveStageSheet` (`<= 260L` per file). | ude-topology | kanban_engine |
| s_sec | URL Sanitizer, PBAC & FLS | Enforces `isInteractiveEventTarget`, `sanitizeHttpUrl`, raster-only `sanitizeAvatarSrc`, `usePermissions()`, and `useIsFieldRestricted`. | ude-topology | fe_sec_guard |
| s_sort | Typed Sort Allowlists + ThenBy | Maps `[FromQuery] string? sortBy, string? sortDirection` to typed EF Core allowlists with `.ThenBy(Id)` pagination tie-breakers. | ude-topology | be_sort_api |
| s_party | PartyReader Tenant Batch Read | Resolves `PayerDisplayName` in one `AsNoTracking()` query filtered by `TenantId == tenantId && !IsDeleted` while keeping wire IDs encrypted. | ude-topology | party_reader |

## How do server-side sorting and tenant-isolated PayerDisplayName execute end to end? {#sort-and-payer-sequence}

Client-side page sorting breaks multi-page datasets, while client-side party fetches trigger HTTP `403` errors (`parties.view` vs `finance.receivables.view`) or `N+1` queries.[](source:be_finance_queries) The Workbench delegates ordering and cross-module display names to single-pass `.NET 10` queries.[](source:be_opp_repo)

@sequence id=ude-sort-payer-flow title="End-to-End Server-Side Sorting & Tenant-Isolated PayerDisplayName"
| actor ui | TanStackCrudTable UI | frontend | source:fe_datagrid |
| actor vm | useCrudViewModel | backend | source:crud_shell |
| actor api | Module Query & Repository | database | source:be_finance_queries |
| actor reader | IPartyReader (PartyKernel) | security | source:be_party_reader |
| phase | 1. Header / Popover Sort & Deterministic Repository Query |
| ui | vm | onSortChange(sortBy, sortDirection) | emphasis |
| vm | api | GET ?page=1&sortBy=...&sortDirection=asc | emphasis |
| phase | 2. Single-Query Tenant Party Projection & Safe Row Inspection |
| api | reader | GetDisplayNamesByIdsAsync(tenantId, partyIds) | security |
| reader | api | Tenant DisplayName map (0 leaks) | return |
| api | vm | Sorted DTOs + PayerDisplayName + Wire IDs | return |
| vm | ui | Render rows + guarded CrudDetailDrawer | return |

@steps id=ude-sort-payer-steps
| p_ui | TanStackCrudTable UI | Activates `manualSorting: true`, reconciles keys via `resolveSortColumnKey`, and opens `CrudDetailDrawer` only when `isInteractiveEventTarget` is false. | ude-sort-payer-flow | ui |
| p_vm | useCrudViewModel | Resets `page` to `1` on `handleSortChange` and appends `sortBy` and `sortDirection` only when active so unsorted callers stay unchanged. | ude-sort-payer-flow | vm |
| p_api | Module Query & Repository | Normalizes `sortBy` against a typed column allowlist across CRM, Finance, Identity, Venue, Academy, Entitlements, and WorkManagement with `.ThenBy(Id)`. | ude-sort-payer-flow | api |
| p_reader | IPartyReader (PartyKernel) | Executes one `AsNoTracking()` query scoped to `TenantId == tenantId && !IsDeleted`, omitting foreign IDs without enumeration leaks. | ude-sort-payer-flow | reader |

## What frozen contracts govern preferences, responsive columns, and Mobile Kanban? {#core-contracts-and-taxonomy}

Every module under `src/core/crud/` contains `0` `@modules/*` imports. Domain views customize cells, filters, bulk dialogs, and drawers through typed props and `React.ReactNode` slots.[](source:fe_cells)

| Workbench Subsystem | Frozen Shipped Contract | Security & Responsive Guardrail |
| --- | --- | --- |
| `useDataGridPreferences` & `Columns` | `scripe:datagrid:v1:${tenantId}:${userId}:${tableId}`; search, reorder, reset | `reconcileDataGridPreferences` prunes stale keys & locks `locked: true` {good:Persistent} |
| `TanStackCrudTable` Sorting | `sortColumn`, `sortDirection`, `onSortChange` (`manualSorting: true`) | `[FromQuery] sortBy, sortDirection` + typed allowlists + `.ThenBy(Id)` {good:Deterministic} |
| Responsive Budget & `MobileList` | `core` / `secondary` / `detail` + `estimateResponsiveColumnWidthPx` + `390px` cards | `CELL_HORIZONTAL_OVERHEAD_PX = 32`, `NARROW_PRIMARY_COL_MAX_MIN_WIDTH_PX = 144` {good:0/22 H-Scroll} |
| `GenericCrudView` & `DetailDrawer` | Collapsible `Summary`, `toolbarFilters`, `< xl` icon switcher, `renderDetailDrawer` | `isInteractiveEventTarget` + `sanitizeHttpUrl` ignore checkboxes & menus {good:Click Safe} |
| `GenericWorkflowKanban` (`>= md` & `< md`) | `256px` lanes + `KanbanMobileStageView`, `StagePickerSheet`, `MoveStageSheet` | Unified 3-state `evaluateDropTarget`; every file `<= 260L` {good:Mobile Parity} |
| `@core/crud/cells` (`6` Primitives) | `CellIdentity`, `CellStatusDot`, `CellAvatar`, `CellNumeric`, `CellProgress`, `CellDate` | `sanitizeHttpUrl` + raster-only `sanitizeAvatarSrc` + `resolveIntlLocale` {good:XSS Safe} |

Server-side sorting and responsive Workbench contracts span all `14` frontend module trees and `9` `.NET 10` backend list domains.[](source:be_opp_repo)

| Platform Scope | Verified Coverage | Convergence Outcome |
| --- | --- | --- |
| `GenericCrudView` & Direct Grids | `62` `GenericCrudView` screens, `4` direct `TanStackCrudTable` grids, `3` Kanban boards | Auto-wired `tableId` persistence, `handleSortChange`, and compact shell {good:69 Surfaces} |
| `.NET 10` Server-Side Sorting | `CRM` (`5`), `Identity` & `Tenancy` & `Audit` (`4`), `Venue` (`3`), `Finance` (`2`), `Entitlements` (`2`), `Academy` (`1`), `WorkManagement` (`1`) | `18` paged query pipelines with allowlisted `sortBy` + `.ThenBy(Id)` {good:9 Domains} |
| Audited Module Tables (`14/14`) | `60` table files (`19` migrated to `TanStackCrudTable`, `30` specialized, `11` inline) | `GenericTable` retired; `100%` `--nx-*` & `FE-037` token parity {good:100% Audited} |

## What did 22-screen unmocked Playwright UAT and V3 UX inspection prove? {#measured-telemetry-and-ux}

Live Chromium verification across `22` captures (`1920px`, `1440px`, `1280px`, `1024px`, `768px`, `390px`, Dark, Light, and Arabic RTL) passed with `0` mocks, `0` console/page/API errors, `0 / 22` `horizontalTableScroll`, and `0 / 22` `documentHorizontalOverflow`.

```mermaid title="Measured Workbench UX scorecard progression from V1 to V3 (score out of 10)"
xychart-beta
  x-axis ["Desktop", "Data Fold", "Toolbar", "Zero Scroll", "Mobile 390", "RTL/Theme", "Overall"]
  y-axis "UX Score (/10)" 0 --> 10
  bar "V1 Baseline" [8.2, 6.5, 3.0, 4.5, 5.0, 8.8, 6.0]
  bar "V3 Final (Accept)" [9.6, 9.2, 9.6, 9.7, 9.0, 9.5, 9.4]
```

Arithmetic check on the `6` V3 dimensions: `(9.6 + 9.2 + 9.6 + 9.7 + 9.0 + 9.5) / 6 = 56.6 / 6 = 9.43`, reported as **`9.4 / 10` (`VERDICT: ACCEPT`)**; Venue Receivables top-fold chrome dropped `533 - 379 = 154px` (`59%` `->` `42%`).

| Verified Workbench Capability | Live Unmocked Route & Viewport Proof | Measured DOM & Network Result |
| --- | --- | --- |
| Live Server-Side Sorting (`3/3`) | `/crm/opportunities`, `/crm/leads`, `/venue/money/receivables` | HTTP `200` `?sortBy=...&sortDirection=asc\|desc`; row 1 flipped live {good:3/3 Live Pass} |
| Column Preferences & Reset | `/crm/opportunities` (`scripe:datagrid:v1:*:crm.opportunities`) | `Deal Title` locked; search, hide, reorder survived `reload()` + reset {good:Persisted} |
| Safe Row Clicks & `DetailDrawer` | `/crm/opportunities`, `/crm/leads`, `/venue/money/receivables`, `/users`, `/tenants` | Checkbox & `...` menu `drawerOpened: false`; cell tap opens drawer {good:5/5 Guarded} |
| Zero Horizontal Scroll (`0/22`) | `1280x800` (`1126/1126`), `1024x768` (`870/870`), `768x1024` (`686/686`), `1440` (`1094/1094`) | `scrollWidth <= clientWidth` across all `22` captures {good:0/22 Overflow} |
| Collapsible `Summary` Fold Gains | Venue Receivables (`533 -> 379px`), Laptop `1280` (`367 -> 333px`), Tenants `Summary (4)` | `30–42%` header chrome; `9` invoice rows visible on initial load {good:-154px Chrome} |
| Mobile `390px` List & Kanban | `13` (`3-line` cards), `14` (`View options`), `15a`/`15b`/`15` (Mobile Kanban sheets) | 2-line wrapped titles, `+ New` CTA, 3-state `Move to stage` sheet {good:Zero Clipping} |

Independent V3 pixel-level inspection across all `22` screenshots confirmed `0` P0 and `0` P1 defects (`VERDICT: ACCEPT`).

| UX Scorecard Dimension | Baseline `->` V1 `->` V2 `->` V3 | Net Gain |
| --- | --- | --- |
| Desktop `1920px` & `1440px` Parity | `4.5` `->` `8.2` `->` `9.5` `->` `9.6 / 10` | `+5.1` {good:9.6 / 10} |
| Data-First Fold Density (`FirstRowY`) | `4.5` `->` `6.5` `->` `8.5` `->` `9.2 / 10` | `+4.7` {good:9.2 / 10} |
| Single-Row Toolbar Discipline | `4.5` `->` `3.0` `->` `8.0` `->` `9.6 / 10` | `+5.1` {good:9.6 / 10} |
| Responsive Columns & Zero H-Scroll | `5.0` `->` `4.5` `->` `8.2` `->` `9.7 / 10` | `+4.7` {good:9.7 / 10} |
| Mobile `390px` List & Kanban Polish | `5.5` `->` `5.0` `->` `8.5` `->` `9.0 / 10` | `+3.5` {good:9.0 / 10} |
| Dark / Light / RTL Contrast & i18n | `6.0` `->` `8.8` `->` `9.4` `->` `9.5 / 10` | `+3.5` {good:9.5 / 10} |
| **OVERALL WORKBENCH UX SCORE** | **`5.1` `->` `6.0` `->` `8.9` `->` `9.4 / 10`** | **`+4.3`** {good:VERDICT ACCEPT} |

## How do engineers verify and maintain Responsive Data Workbench invariants? {#verification-and-backlog}

@facts id=ude-gate-facts
| Unmocked Live Browser UAT | `22 / 22` captures passed (`0` console/page/API errors, `0 / 22` horizontal scroll) |
| Architecture & Token Gates | `scripe arch-check` `0` errors; `FE-037`, `FE-034`, `BE-036`, `BE-043` = `100 / 100` |
| Bilingual Locale Parity | `scripe validate-locales` `0` missing / `0` undefined across `126` pairs (`21,507` EN/AR keys) |
| CRM & Core File Discipline | `0` files `> 260L` across `src/core/crud/kanban/` and `336` CRM production files |
| UX Release Gate | **`9.4 / 10` (`VERDICT: ACCEPT`)** across `1920`, `1440`, `1280`, `1024`, `768`, `390`, Light/Dark, and RTL |

- [ ] Use the 2-argument `render: (value, row, index) => ...` contract on every `TanStackCrudTable` and `GenericCrudView` column and mark primary identity columns `locked: true`.
- [ ] Assign `priority: "core" | "secondary" | "detail"` on multi-column tables so `resolveEffectiveColumnVisibility` maintains zero horizontal scroll across `1280px`, `1024px`, and `768px`.
- [ ] Wire server-side `[FromQuery] string? sortBy, string? sortDirection` endpoints to typed repository allowlists with `.ThenBy(x => x.Id)` deterministic tie-breakers.
- [ ] Guard custom row/card click handlers with `isInteractiveEventTarget` and `sanitizeHttpUrl(..., { allowRelative: true })`, and render record inspection via `CrudDetailDrawer`.
- [ ] Keep every file in `src/core/crud/kanban/` at or under `260` lines and validate UI changes with `scripe arch-check --target frontend --rules FE-037,FE-034`.
