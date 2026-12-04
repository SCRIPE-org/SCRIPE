# HRMS Phase 01 Reconciliation Notes & Verified Baseline

**Date:** 2026-10-27  
**Branch:** `HRMS` (synchronized with `origin/development`, clean working tree)  
**Verification Method:** Direct repository inspection, compilation, and baseline command executions across `SCRIPE-Backend` and `SCRIPE-Frontend`.

---

## 1. Verified Baseline State

| Area | Status / Evidence |
|---|---|
| **Root Repository** | `d:\Projects\Scripe\SCRIPE` on branch `HRMS` (Commit `2d8136d6`, up to date with `origin/HRMS`) |
| **Backend Submodule** | `d:\Projects\Scripe\SCRIPE\SCRIPE-Backend` on branch `HRMS` (Commit `10d4f42c`, clean) |
| **Frontend Submodule** | `d:\Projects\Scripe\SCRIPE\SCRIPE-Frontend` on branch `HRMS` (Commit `b64bb564d`, clean) |
| **Backend Compilation** | `dotnet build SCRIPE-Backend\SCRIPE-Backend.slnx` -> **0 Errors**, 140 Warnings |
| **Preexisting Changes** | None; all working trees are clean. |

---

## 2. Reconciliation Matrix (Reported vs. Code Evidence)

| Item | Report Claim | Code Evidence (Path & Symbol) | Decision | Risk | Minimal Safe Change |
|---|---|---|---|---|---|
| **Module Structure** | 3-project Clean Architecture (`Domain`, `Application`, `Infrastructure`), schema `hrms` | `SCRIPE-Backend/src/Modules/Hrms/` (`Hrms.Domain.csproj`, `Hrms.Application.csproj`, `Hrms.Infrastructure.csproj`), `HrmsDbContext.cs:31` (`Schema => "hrms"`) | **KEEP** | Breaking module boundary violates governance | Keep 3-project setup and schema `hrms`. |
| **StaffMember** | 7 fields, AggregateRoot, `RaiseDeletedEvent` | `SCRIPE-Backend/src/Modules/Hrms/Hrms.Domain/Entities/StaffMember.cs:19` (`StaffMember : AggregateRoot<Guid>, ITenantAwareEntity`) | **EVOLVE** | Corrupting existing staff IDs or consumers | Keep `Id: Guid` and all existing fields (`FirstName`, `LastName`, `Email`, `JobTitle`, `IdentityUserId`, `IsActive`). Add `EmployeeCode`, `HireDate`, `HomeBranchId`, `PrimaryDepartmentId`, `JobDefinitionId`, `JobGradeId`, `DirectManagerId`, `Phone`. |
| **EmploymentRecord** | EmploymentType, StartDate, EndDate, String StaffMemberId | `SCRIPE-Backend/src/Modules/Hrms/Hrms.Domain/Entities/EmploymentRecord.cs:9` (`EmploymentRecord : AuditableEntity<Guid>, ITenantAwareEntity`) | **PRESERVE** | Breaking existing contract/employment records | Preserve existing table, entity, and CRUD handlers. Sync hire date with `StaffMember.HireDate`. |
| **StaffAssignment** | References unit and staff by ID, ValidFrom/To | `SCRIPE-Backend/src/Modules/Hrms/Hrms.Domain/Entities/StaffAssignment.cs:10` | **PRESERVE** | Breaking historical unit assignments | Preserve existing entity and repository. Used for tracking departmental and organizational assignment history. |
| **StaffAvailability** | Weekly day/hour availability | `SCRIPE-Backend/src/Modules/Hrms/Hrms.Domain/Entities/StaffAvailability.cs:10` | **PRESERVE** | Breaking Venue/Scheduling resource availability | Leave as-is; do not refactor into full shift/attendance in P01. |
| **Competencies, Qualifications, Certifications** | Existing CRUD for skill and academic data | `SCRIPE-Backend/src/Modules/Hrms/Hrms.Domain/Entities/` (`StaffCompetency.cs`, `Qualification.cs`, `Certification.cs`) | **PRESERVE** | Breaking existing staff qualifications | Keep existing models, endpoints, and repositories intact. |
| **Cross-Module Readers & Lookup** | `IStaffReader` and `HrmsStaffLookupProvider` | `SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/CrossModule/StaffReader.cs:16`, `HrmsStaffLookupProvider.cs:31` | **PRESERVE** | Breaking party lookup and cross-module consumers | Keep `IStaffReader` contract and lookup provider intact; ensure `StaffMember.EmployeeCode` is indexed and searchable. |
| **Permissions & Quotas** | 28 permissions in `HrmsPermissionProvider`, 3 features in `HrmsFeatureProvider` | `HrmsPermissionProvider.cs`, `HrmsPermissionProvider.Competencies.cs`, `HrmsFeatureProvider.cs` | **EVOLVE** | Unauthorized access to new Employee and Job features | Add permissions for `JobDefinition` (`job-definitions.*`) and `JobGrade` (`job-grades.*`). Reuse `Hrms.Access`, `Hrms.Enabled`, `Hrms.Staff.MaxPerTenant`. |
| **Background Cleanup** | `HrmsSoftDeleteCleanupJob` deletes soft-deleted records after 30 days | `SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/BackgroundJobs/HrmsSoftDeleteCleanupJob.cs:20` | **PROTECT** | Accidental permanent hard purge of historical staff/employment records | Override `GetCustomCleanupOrder()` in `HrmsSoftDeleteCleanupJob` to exclude `StaffMember` and `EmploymentRecord` from automated hard deletion. |
| **Job Positions & Grades** | Suggested in report as empty folders | Frontend folders `employees/` and `jobs/` are empty scaffolding; backend had no `JobDefinition` / `JobGrade` | **IMPLEMENT** | Orphaning staff references on deletion | Add `JobDefinition` and `JobGrade` entities to `Hrms.Domain`, configure unique tenant code indexes, and enforce soft-delete/inactivation when referenced. |
| **Organization References** | Branch and Department | `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Domain/Entities/` (`Branch.cs`, `Department.cs`) | **REUSE** | Direct EF join violates zero-cross-module physical FK invariant | Add `IBranchReader` and `IDepartmentReader` contracts in `Core.Application.Abstractions` implemented in `OrganizationCore`. Validate logical GUIDs in HRMS command handlers. |
| **Employee Code Sequence** | `EMP-000001` per tenant | `Core.Application.Abstractions.ISequenceGenerator.cs` exists; DB unique index required | **IMPLEMENT** | Concurrent duplicate numbers | Add unique index on `(TenantId, EmployeeCode)` in `HrmsDbContext`. Allocate using tenant-scoped atomic sequence generation with deterministic backfill for existing records. |
| **Frontend Architecture** | 7 submodules in `src/modules/hrms/hrms/`, `di.ts` container | `SCRIPE-Frontend/src/modules/hrms/hrms/di.ts:84` | **EVOLVE** | Creating duplicate UI architecture | Implement dedicated `employees` and `jobs` sub-modules within the existing `di.ts` container, reusing `@core/ui/*` and `@core/crud` without deleting legacy working routes. |
