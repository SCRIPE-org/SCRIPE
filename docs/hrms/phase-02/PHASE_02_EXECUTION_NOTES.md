# SCRIPE HRMS Phase 02 — Execution Notes

## 1. Baseline & Environment Context
- **Baseline Accepted**: Phase 01 Employee Core & Workspace (Accepted on PostgreSQL 16 `Database=SCRIPE_SHARED`, 266 HRMS tests passing, Next.js 16 build passing with 153 routes).
- **Branch**: `HRMS`
- **Architecture**: Clean Architecture 3-project modular monolith (`Hrms.Domain`, `Hrms.Application`, `Hrms.Infrastructure`) with CQRS / AstraFlow, Result Pattern, and Nexus Design System frontend.

## 2. Phase 02 Sprints Breakdown
- **Sprint 1: Employee Lifecycle & History** — **COMPLETED & ACCEPTED (2026-10-27)**
  - Status progression: `PendingStart`, `Active`, `Ended` (retaining full backward compatibility with P01 `Status` / `IsActive`).
  - Hire & probation period tracking (`ProbationStartDate`, `ProbationEndDate`, `ProbationOutcome`, `ProbationNotes`).
  - Controlled lifecycle operations:
    - Organization Transfer (Branch / Departments) with P01 organizational boundary validations.
    - Job & Grade Change / Promotion (JobDefinitionId, JobGradeId, JobTitle).
    - Manager Change with strict acyclic graph and tenant isolation checks.
    - Controlled Termination (EndDate, TerminationReason, TerminationNotes; no automatic termination).
  - Purpose-built `EmploymentLifecycleChange` history entity capturing previous/new values, effective dates, reasons, and actors.
  - Profile Employment & History UI in Next.js frontend with EN/AR and responsive layouts.
  - Report: `docs/hrms/phase-02/SPRINT_01_LIFECYCLE_REPORT.md`
- **Sprint 2: Employment Contracts** — **COMPLETED & ACCEPTED (2026-10-27)**
  - Contract entity (`EmploymentContract`) with Fixed-term / Indefinite-term / Probationary / Temporary / Consultancy / Internship classification.
  - Unique tenant-scoped sequential contract numbers (`CNT-{YYYY}-{0000}`).
  - Linked historical renewals/amendments (`PreviousContractId`, `AmendmentReason`).
  - Field-level security salary masking (`employment-contracts.view-salary`).
  - Informational expiring-soon/expired indicators (no automatic termination).
  - Multi-provider migrations applied to PostgreSQL; status: 5 applied, 0 pending.
  - Contracts tab and 3 Nexus-compliant dialogs on Employee Profile.
  - Report: `docs/hrms/phase-02/SPRINT_02_CONTRACTS_REPORT.md`
- **Sprint 3: Personal Records & Employee Documents** — **COMPLETED & ACCEPTED (2026-10-27)**
  - Egypt-first personal details: 14-digit Egyptian National ID (`^\d{14}$`), social insurance and tax ID references.
  - Military status tracking (`Exempted`, `Completed`, `Postponed`, `InService`, `NotApplicable`).
  - Family & dependents count for benefits administration.
  - Banking & payroll routing references (Bank name, Account Number, IBAN, SWIFT code).
  - Occupational medical fitness for work only (`Fit`, `FitWithRestrictions`, `Unfit`, `UnderReview`, `NotSpecified`, certificate expiry, restrictions; no clinical or diagnostic data).
  - Classified document storage & access control with expiry warning/destructive flags.
  - Strict read/write field-level security and PII masking (`PersonalRecordMaskingHelper`, `personal-records.view-sensitive`).
  - Personal Details & Documents tabs on Employee Profile with 5 metric/detail cards and 2 Nexus-compliant dialogs.
  - Report: `docs/hrms/phase-02/SPRINT_03_PERSONAL_RECORDS_REPORT.md`
  - Final Acceptance: `docs/hrms/phase-02/PHASE_02_FINAL_ACCEPTANCE.md`

## 3. Explicit Non-Goals
- Recruitment, applicant tracking, or onboarding form builders.
- Time & attendance, shift scheduling, or leave management.
- Payroll processing, statutory tax calculation engines, or bank transfer integrations.
- Performance appraisal review workflows or complex multi-step approval builders.
- Greenfield HRMS rewrite or alterations to P01 accepted employee code generation.
