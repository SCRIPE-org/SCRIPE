# SCRIPE HRMS Phase 03 — Sprint 01 Execution Report
## Working Schedules & Shift Templates

**Date:** 2026-10-27 / 2026-10-28  
**Sprint Status:** COMPLETED & VERIFIED  
**Sprint Gates:** ALL PASSED  
**Next Sprint:** Sprint 02 — Schedule Assignments & Attendance Recording  

---

### 1. Sprint Objective & Deliverables
Establish the organizational time-and-attendance foundations in SCRIPE HRMS:
- **Work Schedules:** Configurable weekly work schedules with working/rest days, variable working hours per day, daily break minutes, net expected weekly hours, and configurable grace periods for late arrival and early departure.
- **Shift Templates:** Standard reusable shift patterns (e.g., Morning, Evening, Night/Overnight) with start/end time windows, break durations, duration calculations, automatic midnight-crossing/overnight inference, and color tags for rotas.
- **Persistence & Multi-DB:** EF Core entity configurations, schema isolation under `hrms.*`, and multi-provider migrations across PostgreSql, SqlServer, and Oracle.
- **Frontend & Nexus Design System:** Clean Architecture presentation stack in `src/modules/hrms/hrms/schedules/`, flat matte slabs, `@core/ui/*` primitives, bilingual EN/AR translations with native Arabic typography, and lazy DI auto-wiring.

---

### 2. Implementation Summary

#### 2.1 Backend Architecture & Domain Modeling
- **Domain Entities:**
  - `WorkSchedule`: `AuditableEntity<Guid>`, `ITenantAwareEntity`. Holds `Name`, `Code` (unique per tenant), `Description`, `WeeklyHours`, `GraceLateMinutes`, `GraceEarlyDepartureMinutes`, `IsActive`, and a collection of `WorkScheduleDay` child entities.
  - `WorkScheduleDay`: Models Sunday–Saturday (`DayOfWeek` 0..6), `IsWorkingDay`, nullable `StartTime` / `EndTime` (`TimeOnly`), `BreakMinutes`, and net `ExpectedHours`.
  - `ShiftTemplate`: `AuditableEntity<Guid>`, `ITenantAwareEntity`. Holds `Name`, `Code` (unique per tenant), `StartTime`, `EndTime`, `IsOvernight` (auto-detected when end time $\le$ start time), `BreakMinutes`, `DurationHours`, `GraceLateMinutes`, `GraceEarlyDepartureMinutes`, `ColorHex`, and `IsActive`.
- **Domain Interfaces & Repositories:**
  - `IWorkScheduleRepository` and `IShiftTemplateRepository` extending `IRepository<T>`.
  - Concrete implementations in `Hrms.Infrastructure.Persistence.Repositories`.
- **CQRS Handlers & Validators:**
  - `CreateWorkScheduleCommand`, `UpdateWorkScheduleCommand`, `DeleteWorkScheduleCommand` (soft delete with `IInvalidatesCache`).
  - `CreateShiftTemplateCommand`, `UpdateShiftTemplateCommand`, `DeleteShiftTemplateCommand` (soft delete with `IInvalidatesCache`).
  - `GetWorkSchedulesQuery`, `GetWorkScheduleByIdQuery`, `GetShiftTemplatesQuery`, `GetShiftTemplateByIdQuery`.
  - FluentValidation rules enforcing unique tenant codes, valid time ranges, break minutes strictly lower than total elapsed time, and required fields.
- **API Controllers:**
  - `WorkSchedulesController`: `/api/v1/work-schedules` guarded by `[PermissionRequired("work-schedules.*")]` and rate limits.
  - `ShiftTemplatesController`: `/api/v1/shift-templates` guarded by `[PermissionRequired("shift-templates.*")]` and rate limits.
- **Permission Seeding:**
  - Seeded in `HrmsPermissionProvider.cs`:
    - `work-schedules.view`, `work-schedules.create`, `work-schedules.update`, `work-schedules.delete`
    - `shift-templates.view`, `shift-templates.create`, `shift-templates.update`, `shift-templates.delete`

#### 2.2 Database Migrations & Multi-DB Status
- Generated multi-provider migration: `Phase03_Sprint01_WorkSchedules_And_ShiftTemplates`
  - PostgreSql: `20261027204607_Phase03_Sprint01_WorkSchedules_And_ShiftTemplates`
  - SqlServer: Generated
  - Oracle: Generated
- Applied to active PostgreSQL development database:
  ```powershell
  node SCRIPE-Dev-Tools/scripe.js db update -m Hrms
  ```
- Migration Status:
  - Total: 7 migrations applied, 0 pending.

#### 2.3 Frontend Implementation (`SCRIPE-Frontend`)
- Submodule: `src/modules/hrms/hrms/schedules/`
  - **Domain:** `WorkSchedule.ts`, `ShiftTemplate.ts`, `IWorkScheduleRepository.ts`, `IShiftTemplateRepository.ts`, `IWorkScheduleService.ts`, `IShiftTemplateService.ts`.
  - **Data:** `WorkScheduleModel.ts`, `ShiftTemplateModel.ts`, `WorkScheduleMapper.ts`, `ShiftTemplateMapper.ts`, `WorkScheduleService.ts`, `ShiftTemplateService.ts`, `WorkScheduleRepository.ts`, `ShiftTemplateRepository.ts`, local endpoint registries.
  - **Presentation:**
    - `WeeklySchedulePreview.tsx`: Visual preview grid for Sunday–Saturday showing working windows and daily net hours.
    - `WorkScheduleModal.tsx`: Comprehensive modal with quick-fill button (Sunday–Thursday 09:00–17:00), daily row editor, and total weekly hours calculation.
    - `ShiftTemplateModal.tsx`: Shift template modal with overnight indicator, duration calculation, and color badge selector.
    - `WorkSchedulesView.tsx`: Tactical dashboard view with expandable weekly schedule previews, search, and confirmation dialogs.
    - `ShiftTemplatesView.tsx`: Roster shift overview with overnight badges, duration metrics, and search.
  - **Locales:** `locales/schedules.en.ts` and `locales/schedules.ar.ts` with complete key parity and UTF-8 Arabic strings.
  - **DI Container:** Wired into `HrmsContainer` in `src/modules/hrms/hrms/di.ts`.
  - **Module Registry:** Registered in `src/core/locales/module-registry.ts`.
  - **App Routes:**
    - `/hrms/work-schedules`: `src/app/(modules)/(workspace-hrms)/hrms/work-schedules/page.tsx`
    - `/hrms/shift-templates`: `src/app/(modules)/(workspace-hrms)/hrms/shift-templates/page.tsx`

---

### 3. Acceptance Verification Evidence

| Gate | Target / Test Suite | Result | Details |
|---|---|---|---|
| **Backend Build** | `SCRIPE-Backend/SCRIPE-Backend.slnx` | **PASS** | 0 Errors, 99 Warnings |
| **Backend Unit Tests** | `Phase03Sprint01WorkScheduleTests.cs` | **PASS** | 12 tests passed, total 307 passed in `Hrms.Application.Tests` |
| **Database Migrations** | `scripe db status -m Hrms` | **PASS** | 7 applied, 0 pending |
| **Frontend Unit Tests** | `HrmsSchedulesPresentation.test.ts` | **PASS** | 8 tests passed, 22 passed across `modules/hrms` |
| **Endpoint Casing** | `endpoint-casing-contract.test.ts` | **PASS** | 2 tests passed |
| **TypeScript Typecheck** | `pnpm --dir SCRIPE-Frontend exec tsc --noEmit` | **PASS** | 0 Type Errors across codebase |
| **Frontend Linter** | `npx oxlint src/modules/hrms/hrms/schedules` | **PASS** | 0 Errors |

---

### 4. Architectural Invariants Enforced
1. **Module Boundaries:** All work schedule and shift template logic resides within `Hrms.*`. No cross-module physical dependencies or circular imports.
2. **StaffAvailability Separation:** Operational availability windows in `StaffAvailability` remain strictly untouched and preserved.
3. **Nexus Design System:** 100% adherence to `@core/ui/*` components, semantic tokens (`--nx-surface`, `--nx-ink`, `--nx-line`, `text-primary`), zero raw hex codes or native inputs, and zero resting shadows.
4. **Result Pattern & Security:** AstraFlow handlers return `Result<T>` without business exceptions. PBAC permissions enforced on all controller actions.

---

### 5. Transition to Sprint 02
All mandatory acceptance gates have passed. Proceeding automatically to **Phase 03 Sprint 02: Schedule Assignments & Attendance Recording / CSV Import**.
