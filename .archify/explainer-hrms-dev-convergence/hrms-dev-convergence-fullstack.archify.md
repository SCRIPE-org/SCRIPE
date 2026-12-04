# How do HRMS, OrganizationCore, and Core converge across SCRIPE? {#hrms-dev-convergence-fullstack}

SCRIPE unites `Hrms`, `OrganizationCore`, `Identity`, `SCRIPE-Frontend`, `SCRIPE-Coach-App`, and `SCRIPE-Dev-Tools` behind Core contracts, 3-provider EF persistence, Unified Data Workbench UX, and fail-closed PBAC security.

- `SCRIPE-Backend` (`eecd391ac`) anchors branch timezones (`BranchSummary.TimeZone`), batched department lookups (`IDepartmentReader.GetByIdsAsync`), Egyptian validation (`EgyptPhoneAndNationalIdValidator`), DAG cycle checks (`CompositionCycleGuard`), and atomic `EMP-{000000}` sequences.[](source:core_branch)
- `SCRIPE-Frontend` (`94c563c98`) eliminates all raw HTML tables across HRMS and OrganizationCore onto `TanStackCrudTable`, `TreeView`, `GenericWorkflowKanban`, `CrudDetailDrawer`, and `@core/ui/*` primitives.[](source:fe_crud)
- Fail-closed encrypted wire IDs (`AllowLegacyPlaintextStringFallback = false`), `usePermission()` UI gates, formula-neutralized CSV exports, and `IApiService.getBlob` document streaming lock tenant boundaries.[](source:fe_perms)
- `SCRIPE-Coach-App` (`c4a75d7c`) passes `326` Flutter tests cleanly while `SCRIPE-Docs-Portal` registers three validated `/archify` pillars.[](source:coach_di)

@answer scope="SCRIPE HRMS Full-Stack Convergence"
@meta locale=en style=editorial quality_profile=showcase
@source core_branch title="Core IBranchReader with BranchSummary.TimeZone" path=SCRIPE-Backend/src/Core/Core.Application/Abstractions/Organization/IBranchReader.cs
@source core_dept title="Core IDepartmentReader with Batched GetByIdsAsync" path=SCRIPE-Backend/src/Core/Core.Application/Abstractions/Organization/IDepartmentReader.cs
@source core_egypt title="Core EgyptPhoneAndNationalIdValidator" path=SCRIPE-Backend/src/Core/Core.Domain/Utilities/EgyptPhoneAndNationalIdValidator.cs
@source core_cycle title="Core CompositionCycleGuard" path=SCRIPE-Backend/src/Core/Core.Application/Validation/CompositionCycleGuard.cs
@source be_leave title="Hrms LeaveReportsController & Settlement Flow" path=SCRIPE-Backend/src/Host/API/Controllers/Hrms/LeaveReportsController.cs
@source fe_crud title="Core Unified TanStackCrudTable Workbench" path=SCRIPE-Frontend/src/core/crud/table/TanStackCrudTable.tsx
@source fe_dir title="HRMS EmployeeDirectoryView Workbench" path=SCRIPE-Frontend/src/modules/hrms/hrms/staff-member/src/presentation/views/EmployeeDirectoryView.tsx
@source fe_perms title="HRMS Canonical PBAC Permission Constants" path=SCRIPE-Frontend/src/modules/hrms/hrms/permission-constants.ts
@source fe_leave title="HRMS LeaveService Contract Normalization" path=SCRIPE-Frontend/src/modules/hrms/hrms/leaves/src/data/services/LeaveService.ts
@source coach_di title="SCRIPE-Coach-App Dependency Injection" path=SCRIPE-Coach-App/lib/core/di/injection.dart

## How do backend, frontend, mobile, and CLI align? {#fs-hrms-topology}

@architecture id=hrms-fs-arch title="SCRIPE HRMS & OrganizationCore Full-Stack Topology"
| fe_hrms | Frontend 14 HRMS Sub-Modules | frontend | source:fe_dir |
| fe_org | Frontend Departments Tree & Table | frontend | source:fe_crud |
| api_edge | API Edge & Encrypted IDs | security | source:be_leave |
| core_kernel | Core Contracts & Validators | backend | source:core_branch |
| mod_hrms | Hrms & OrganizationCore Modules | backend | source:core_dept |
| db_triple | 3-DB PG, SQL Server, Oracle | database | source:core_egypt |
| coach_mobile | Coach Mobile App | external | source:coach_di |
| fe_hrms > api_edge | MVVM + Sileo |
| fe_org > api_edge | Tree + Table |
| coach_mobile > api_edge | 326 tests pass | dashed |
| api_edge > core_kernel | PBAC + FLS + Idempotency | security |
| core_kernel > mod_hrms | IBranchReader + IDepartmentReader | emphasis |
| mod_hrms > db_triple | 3-DB EF Core | emphasis |

@steps id=fs-hrms-steps
| st_fe | Frontend Unified Workbench | `18` raw HTML tables across HRMS and OrganizationCore were replaced with `TanStackCrudTable`, `TreeView`, `GenericWorkflowKanban`, and `CrudDetailDrawer`. | hrms-fs-arch | fe_hrms |
| st_edge | API & Encrypted Wire IDs | Controllers enforce `EncryptedGuidModelBinder` and `[PermissionRequired]` paired with FE `usePermission` gating. | hrms-fs-arch | api_edge |
| st_core | Single-Owner Core Contracts | `Core` owns `EgyptPhoneAndNationalIdValidator`, `CompositionCycleGuard`, `BranchSummary.TimeZone`, and batched `IDepartmentReader.GetByIdsAsync`. | hrms-fs-arch | core_kernel |
| st_mod | Bi-Directional Module Flow | `LeaveService` and `LeaveSettlementModal` normalize `LeaveYear`/`SettledDays`/`Reason`, `fromDate`/`toDate`, and bilingual EN/AR leave labels end to end. | hrms-fs-arch | mod_hrms |

## How do leave settlement and upcoming leave contracts flow end-to-end? {#fs-leave-trace}

@sequence id=hrms-leave-seq title="Leave Settlement and Upcoming Approved Leaves Contract Flow"
| actor modal | LeaveSettlementModal | frontend | source:fe_leave |
| actor svc | LeaveService Mapper | frontend | source:fe_leave |
| actor ctrl | Leave Reports API | security | source:be_leave |
| actor db | Hrms Multi-DB Context | database | source:core_egypt |
| phase | 1. Non-Monetary Settlement Mutation (Mandatory Reason + Idempotency) |
| modal | svc | daysToSettle + trimmed reason | emphasis |
| svc | ctrl | POST settlement (leaveYear, settledDays, reason) | security |
| ctrl | db | Transactional balance deduction + movement | emphasis |
| db | svc | Settled response DTO | return |
| phase | 2. Upcoming Approved Leaves & Summary Report Normalization |
| svc | ctrl | GET upcoming?fromDate=...&toDate=... |
| ctrl | svc | staffFullName + leaveTypeName + metrics | return |

## What Core reverse-pollination unified backend and frontend? {#fs-pollination-table}

Shared validators, organizational lookups, and UI workbench primitives live in Core instead of per-module copies.[](source:core_egypt)

| Shared Capability | Backend Owner (`eecd391ac`) | Frontend Owner (`94c563c98`) |
| --- | --- | --- |
| Egyptian phone & national ID | `EgyptPhoneAndNationalIdValidator` in `Core.Domain` {good:Single regex & Luhn} | `@core/common/egypt-validation.ts` + core locales |
| Hierarchy cycle protection | `CompositionCycleGuard` in `Core.Application` {good:Cycle-safe DAG} | `DepartmentFormDialog` + `TreeView` parent filter |
| Department & branch reads | `BranchSummary.TimeZone` + batched `IDepartmentReader.GetByIdsAsync` {good:Zero N+1} | `BranchDepartmentSelector` with branch footer |
| Tabular & Kanban UX | `[FromQuery]` server `sortBy`/`sortDirection` | `TanStackCrudTable` + `CrudDetailDrawer` {good:Zero raw table} |
