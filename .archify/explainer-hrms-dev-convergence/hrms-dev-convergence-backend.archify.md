# How do Backend HRMS, OrganizationCore, and Core enforce isolation and multi-DB safety? {#hrms-dev-convergence-backend}

`SCRIPE-Backend` (`eecd391ac`) isolates `Hrms` and `OrganizationCore` behind `Core.Application` abstractions, enforces zero-N+1 batched queries, guarantees atomic `EMP-{000000}` code allocation, and passes `scripe arch-check --target backend` (`100/100`) and `2,656` unit tests.

- All cross-module calls flow strictly through `Core` contracts (`IBranchReader.TimeZone`, batched `IDepartmentReader.GetByIdsAsync`, `INotificationService`) with zero peer `<ProjectReference>` links.[](source:org_dept_reader)
- `EgyptPhoneAndNationalIdValidator` and `CompositionCycleGuard` centralize shared domain validation rules inside `Core.Domain` and `Core.Application`.[](source:be_egypt)
- `EnsureEmployeeSequenceFloorsAsync` seeds `EMP-{000000}` database sequences deterministically across PostgreSQL, SQL Server, and Oracle.[](source:be_seq)
- Every mutating command implements `IIdempotentCommand` and `IRequireFeature`, while `[AuditRedacted]` and `CsvFormulaGuard` harden sensitive payroll and export payloads.[](source:be_leave_ctrl)

@answer scope="SCRIPE-Backend HRMS & OrganizationCore"
@meta locale=en style=editorial quality_profile=showcase
@source core_branch_if title="Core IBranchReader & BranchSummary.TimeZone" path=SCRIPE-Backend/src/Core/Core.Application/Abstractions/Organization/IBranchReader.cs
@source org_dept_reader title="OrganizationCore DepartmentReader Batched Lookup" path=SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Application/Services/DepartmentReader.cs
@source be_egypt title="Core EgyptPhoneAndNationalIdValidator" path=SCRIPE-Backend/src/Core/Core.Domain/Utilities/EgyptPhoneAndNationalIdValidator.cs
@source be_cycle title="Core CompositionCycleGuard" path=SCRIPE-Backend/src/Core/Core.Application/Validation/CompositionCycleGuard.cs
@source be_seq title="Hrms HrmsDevDataSeeder & EMP Sequence Floor" path=SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Persistence/Seeding/HrmsDevDataSeeder.cs
@source be_leave_ctrl title="Hrms LeaveReportsController" path=SCRIPE-Backend/src/Host/API/Controllers/Hrms/LeaveReportsController.cs
@source be_att_ctrl title="Hrms AttendanceRecordsController" path=SCRIPE-Backend/src/Host/API/Controllers/Hrms/AttendanceRecordsController.cs
@source be_payroll_ctrl title="Hrms PayrollRunsController" path=SCRIPE-Backend/src/Host/API/Controllers/Hrms/PayrollRunsController.cs

## How do HRMS API requests pass through Core contracts to 3-DB storage? {#be-hrms-layering}

@architecture id=hrms-be-arch title="SCRIPE-Backend HRMS & OrganizationCore Layered Topology"
| api_ctrls | 29 HRMS & 6 OrgCore Controllers | security | source:be_leave_ctrl |
| astraflow | AstraFlow CQRS & Validators | backend | source:be_cycle |
| core_contracts | Core Branch/Dept Readers | security | source:core_branch_if |
| domain_hrms | Hrms & OrgCore Domain | backend | source:be_egypt |
| infra_ef | 3-DB EF Core & Seeders | database | source:be_seq |
| api_ctrls > astraflow | Encrypted ID + PBAC | security |
| astraflow > core_contracts | Batched lookups + notify |
| core_contracts > domain_hrms | Cycle + Egypt guards | emphasis |
| domain_hrms > infra_ef | PG / SQL / Oracle UoW | emphasis |

@steps id=be-hrms-steps
| b_edge | Encrypted Edge Controllers | `29` HRMS and `6` OrganizationCore controllers bind wire IDs through `EncryptedGuidModelBinder` and enforce `[PermissionRequired]`. | hrms-be-arch | api_ctrls |
| b_cqrs | AstraFlow CQRS & Idempotency | Handlers check `IRequireFeature` (`Hrms.Enabled`), resolve `IdempotencyContext.ResolveAmbientKey`, and return `Result<T>`. | hrms-be-arch | astraflow |
| b_core | Batched Core Readers | `DepartmentReader.GetByIdsAsync` batches department display resolution and `INotificationService` sends bilingual leave decision alerts. | hrms-be-arch | core_contracts |
| b_db | 3-Provider Migrations & Floors | `ProviderDbContexts` maintain identical schema parity (`BE-043 = 0`) and sync `EMP-{000000}` sequence floors across 3 providers. | hrms-be-arch | infra_ef |

## What guarantees leave decision alerts and settlement validation stay reliable? {#be-leave-table}

Backend command handlers combine transactional persistence with explicit DTO invariants so downstream notifications never run on partial state.[](source:be_leave_ctrl)

| Contract or Safeguard | Implementation Location | Invariant Enforced |
| --- | --- | --- |
| `EMP-{000000}` code sequence | `HrmsDevDataSeeder.EnsureEmployeeSequenceFloorsAsync` | Zero duplicate employee codes across seeds {good:Atomic DB sequence} |
| Leave approval & rejection alerts | `LeaveRequestCommandHandlers` via `INotificationService` | Bilingual EN/AR notification dispatch after commit {good:Transactional} |
| Settlement mandatory reason | `RecordLeaveSettlementCommand` + validator | Non-empty `Reason` and non-monetary day deduction {good:Strict validation} |
| Upcoming leaves date window | `LeaveReportsController.GetUpcomingApprovedLeaves` | Typed `fromDate` and `toDate` bounds with branch filter |
