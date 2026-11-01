# SCRIPE Academy — Sprint 4 Acceptance Matrix
**Milestone**: Checkpoint #4 — Sprint 4 Acceptance (Training Groups, Memberships, Coaches, Transfers)  
**Execution Date**: 2026-11-01  
**Status**: VERIFIED & PASS  

| ID | Requirement / Acceptance Criteria | Implementation Source | Test / Verification Evidence | Status |
|---|---|---|---|:---:|
| **ACAD-S4-01** | `TrainingGroup` Cohort Management & Capacity Controls | `TrainingGroup.cs`, `CreateTrainingGroupCommand`, `UpdateTrainingGroupCommand`, `ArchiveTrainingGroupCommand` | Unit tests `CreateTrainingGroup_WithValidDataAndBranchAuth_Succeeds`, `ArchiveTrainingGroup_WithActiveAthletes_FailsValidation` (PASS) | **PASS** |
| **ACAD-S4-02** | Effective-Dated `GroupMembership` & Audit Trajectory | `GroupMembership.cs`, `AssignAthleteToGroupCommand`, `RemoveAthleteFromGroupCommand` | Unit tests `AssignAthleteToGroup_WhenWithinCapacity_Succeeds`, `AssignAthleteToGroup_WhenAtMaxCapacity_ReturnsConflict` (PASS) | **PASS** |
| **ACAD-S4-03** | Coach Assignment & SportsCore Qualification Parity | `TrainingGroupCoach.cs`, `AssignGroupCoachCommand`, `ISportsCoreContract`, `CoachSportProfile.cs` | Unit tests `AssignGroupCoach_WhenStaffQualifiedInSportsCore_Succeeds`, `AssignGroupCoach_WhenCoachNotQualifiedInSportsCore_ReturnsValidationFailure`, `AssignGroupCoach_WhenStaffNotFoundInHRMS_ReturnsNotFound` (PASS) | **PASS** |
| **ACAD-S4-04** | Governed Group Transfer with Atomicity & Invariant Checks | `TransferAthleteGroupCommand`, atomic capacity decrement/increment | Unit tests `TransferAthleteGroup_WhenValidAndCapacityAvailable_AtomicallyTransitionsMembership`, `TransferAthleteGroup_WhenTargetGroupAtMaxCapacity_ReturnsConflict` (PASS) | **PASS** |
| **ACAD-S4-05** | Full-Stack Group UX (Nexus Design System, Bilingual EN/AR) | `src/modules/academy/groups/` (`TrainingGroupsListView.tsx`, `TrainingGroupDetailView.tsx`) | `pnpm exec tsc --noEmit` 0 errors, Vitest `TrainingGroupsService.test.ts` (8/8 PASS) | **PASS** |
| **ACAD-S4-06** | PBAC Security & MultiBranch Containment | `AcademyGroupsController.cs` (`[PermissionRequired]`, `[BelongsToModule("Academy")]`), `MultiBranchScopeEvaluator` | Controller attributes verified; branch containment tested in commands and queries | **PASS** |
| **ACAD-S4-07** | Multi-Database Migrations (PostgreSQL, SQL Server, Oracle) | `Migrations/{PostgreSql, SqlServer, Oracle}/20261101*_Sprint4_TrainingGroups.cs` | `dotnet ef migrations add` succeeded on all 3 database provider contexts | **PASS** |
| **ACAD-S4-08** | Invariant Continuity with S0–S3 (Zero Regression) | Full backend and frontend test suites across all prior sprints | Backend: 87/87 tests PASS; Frontend: 41/41 tests PASS | **PASS** |
