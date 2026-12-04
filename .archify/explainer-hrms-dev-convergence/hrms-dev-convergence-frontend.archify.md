# How does SCRIPE-Frontend unify HRMS and OrganizationCore onto the Data Workbench? {#hrms-dev-convergence-frontend}

`SCRIPE-Frontend` (`94c563c98`) replaces all `18` raw HTML tables across HRMS and OrganizationCore with `TanStackCrudTable`, `TreeView`, `GenericWorkflowKanban`, and `CrudDetailDrawer`, passes `155/155` tests (`21/21` files), clears `arch-check` (`0` errors) and `validate-locales` (`0` gaps), and builds `241/241` routes cleanly.

- Directory, department, recruitment, schedules, jobs, attendance, leaves, payroll, and operational report views share `TanStackCrudTable` with responsive priority columns and sticky actions.[](source:fe_dir)
- Every ViewModel isolates cache keys by `useCurrentTenantId()`, triggers Sileo `useEnhancedToast` feedback, and enforces `usePermission(HRMS_PERMISSIONS.*)` gates.[](source:fe_perms)
- `EmployeeProfileView` decomposes cleanly into modular `profile/*` tabs (`EmployeeHistoryTab` with `LifecycleTimeline`, `EmployeeLeavesTab`, `CompensationTab`, and `IApiService.getBlob` document download).[](source:fe_vm)
- All `FE-037` `nx-*/<alpha>` opacity modifiers, Tailwind v4 utilities, physical RTL spacing (`mr-`/`ml-`/`text-left`), and `FE-V001`/`FE-V015` boundaries are resolved.[](source:fe_payroll)

@answer scope="SCRIPE-Frontend HRMS Unified Workbench"
@meta locale=en style=editorial quality_profile=showcase
@source fe_table title="Core TanStackCrudTable Workbench" path=SCRIPE-Frontend/src/core/crud/table/TanStackCrudTable.tsx
@source fe_dir title="EmployeeDirectoryView Unified Table & Drawer" path=SCRIPE-Frontend/src/modules/hrms/hrms/staff-member/src/presentation/views/EmployeeDirectoryView.tsx
@source fe_dept title="DepartmentsView Table + Hierarchy Tree" path=SCRIPE-Frontend/src/modules/organization-core/departments/src/presentation/views/DepartmentsView.tsx
@source fe_rec title="RecruitmentDirectoryView Table + Kanban" path=SCRIPE-Frontend/src/modules/hrms/hrms/recruitment/src/presentation/views/RecruitmentDirectoryView.tsx
@source fe_perms title="HRMS_PERMISSIONS Constants" path=SCRIPE-Frontend/src/modules/hrms/hrms/permission-constants.ts
@source fe_vm title="useEmployeeProfileViewModel Authenticated Blob Download" path=SCRIPE-Frontend/src/modules/hrms/hrms/staff-member/src/presentation/viewmodels/useEmployeeProfileViewModel.ts
@source fe_payroll title="PayrollManagementView & Localization" path=SCRIPE-Frontend/src/modules/hrms/hrms/payroll/src/presentation/views/PayrollManagementView.tsx
@source fe_leaves title="LeaveManagementView 6-Table Workbench" path=SCRIPE-Frontend/src/modules/hrms/hrms/leaves/src/presentation/views/LeaveManagementView.tsx

## How are the HRMS presentation layers and core primitives wired? {#fe-hrms-layers}

@architecture id=hrms-fe-arch title="SCRIPE-Frontend 5-Layer MVVM & Unified Workbench Architecture"
| routes | Next.js App Router HRMS Pages | frontend | source:fe_dir |
| views | Views + Drawer + Kanban | frontend | source:fe_rec |
| vms | Tenant ViewModels + Sileo | backend | source:fe_vm |
| repos | Repositories + Zod + Sanitizers | security | source:fe_payroll |
| core_ui | TanStackCrudTable & Core UI | external | source:fe_table |
| routes > views | RouteGuard + PBAC | security |
| views > core_ui | TanStackCrudTable + TreeView | emphasis |
| views > vms | State + Actions |
| vms > repos | IApiService + getBlob | emphasis |

@steps id=fe-hrms-steps
| f_route | Fail-Closed Route & Control Gates | Next.js routes and views check `HRMS_PERMISSIONS` via `usePermission` before mounting create, edit, approve, or finalize actions. | hrms-fe-arch | routes |
| f_ui | Zero Raw HTML Tables | Directory, departments, recruitment, schedules, jobs, attendance (`3`), leaves (`6`), payroll (`2`), reports (`2`), and compensation (`2`) all run on `TanStackCrudTable`. | hrms-fe-arch | views |
| f_vm | Tenant Cache Reset & Sileo | ViewModels reset state on `useCurrentTenantId()` switch and surface success/error feedback via `useEnhancedToast()`. | hrms-fe-arch | vms |
| f_sec | Authenticated Blob & CSV Hygiene | Document downloads route through `StaffDocumentRepository.downloadBlob` -> `IApiService.getBlob`, while CSV exports run `sanitizeCsvCell`. | hrms-fe-arch | repos |

## How did each HRMS surface cut over to the Unified Workbench? {#fe-cutover-matrix}

All targeted HRMS and OrganizationCore tabular surfaces use responsive `TanStackCrudTable` columns with logical RTL alignment.[](source:fe_leaves)

| Surface / Sub-Module | Core Pattern Adopted | Key Verification Outcome |
| --- | --- | --- |
| Staff Directory & Profile (`8` modules) | `TanStackCrudTable` (`sortBy`), `CrudDetailDrawer`, `LifecycleTimeline` | `StaffMemberListView` retired; zero raw `fetch()` {good:FE-V015 = 0} |
| OrganizationCore Departments | `TanStackCrudTable` + `TreeView` parent-child forest | Bidirectional toggle + logical RTL modal {good:7/7 Vitest} |
| Recruitment & Interviews | `TanStackCrudTable` + `GenericWorkflowKanban` | Drag/button stage transition mutation + `BranchDepartmentSelector` |
| Leaves (`6` tables) & Attendance (`3` tables) | `TanStackCrudTable`, `CellStatusDot`, bilingual leave labels | `fromDate`/`toDate` + mandatory settlement `Reason` {good:19/19 Vitest} |
| Payroll (`2` tables), Jobs (`2`), Schedules (`2`) | `TanStackCrudTable` (`renderExpandedRow` + `WeeklySchedulePreview`) | Masked sensitive earnings without `PAYROLL_VIEW_SENSITIVE` {good:23/23 Vitest} |
