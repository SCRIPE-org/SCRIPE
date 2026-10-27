# SCRIPE Academy — Sprint 2 Completion Report
**Sprint Name**: Athletes, Families & Multi-Sport Intake  
**Execution Date**: 2026-10-27  
**Branch Baseline**: `Academy` (descended from `development`, isolated from `Venue`)  
**Status**: COMPLETE & VERIFIED  

---

## 1. Executive Summary

Sprint 2 delivers the full-stack athletes, families, and multi-sport intake vertical slice for SCRIPE Academy. Key capabilities established:
1. **SportsCore Athlete Profiles & Multi-Sport Participation**: Extended the sovereign `SportsCore` module with `AthleteProfile` and `AthleteSportParticipation` entities, decoupled via `ISportsCoreContract` to allow multi-sport athlete tracking without cross-module database foreign keys.
2. **Academy Sovereign Athlete & Family Domain**: Implemented `AcademyAthlete` linking Party Kernel identities (`PartyId`, `GuardianPartyId`), sovereign `AthleteProfileId`, primary operational branches, minor vs adult classifications, and intake metadata.
3. **5-Step Search-Before-Create Intake Flow**: Search-before-create family check allows instant identification of existing guardian records, enabling sibling registration to reuse sovereign guardian Party identities while maintaining separate athlete profiles.
4. **Purpose-Bound Youth Safeguarding & Minor FLS**: Server-enforced data minimization through `YouthSafeguardingPolicy.SanitizeForUser` ensures that minor National IDs, private medical notes, and guardian phone numbers fail-closed against unauthorized roles (general admins, coaches without active sessions), while remaining accessible to compliance officers and safeguarding officers.
5. **Multi-Branch PBAC & Security Boundaries**: Enforced via `MultiBranchScopeEvaluator` and controller-level `[PermissionRequired]` attributes (`academy-athletes.view`, `academy-athletes.create`, `academy-athletes.update`, `academy-athletes.delete`).
6. **Frontend MVVM Submodule**: Built `src/modules/academy/athletes/` with full bilingual support, 5-step intake wizard, guardian pre-search, detail modal with safeguarding alert badge, and sport participation adder.

---

## 2. Architecture & Implementation Highlights

### 2.1 SportsCore Decoupled Extensions
- **Entities**:
  - `AthleteProfile` (`Id`, `TenantId`, `PartyId`, `IsActive`, `Participations`).
  - `AthleteSportParticipation` (`Id`, `AthleteProfileId`, `SportId`, `DisciplineId`, `SkillLevel`, `JoinedDate`, `IsActive`).
- **Contract Methods**:
  - `ISportsCoreContract.GetOrCreateAthleteProfileAsync`
  - `ISportsCoreContract.AddSportParticipationAsync`
  - `ISportsCoreContract.GetAthleteParticipationsAsync`
- **Zero Cross-Module Foreign Keys**: Academy references `AthleteProfileId` and `SportId` as pure `Guid` identifiers, resolved at application boundary via `ISportsCoreContract`.

### 2.2 Academy Application & CQRS
- **Commands**:
  - `RegisterChildAthleteCommand`: Validates guardian details and consent; provisions SportsCore profile and initial sport participation; projects sanitized view.
  - `RegisterAdultAthleteCommand`: Self-paying adult flow; sovereign athlete profile without guardian requirements.
  - `LinkSiblingAthleteCommand`: Reuses existing `GuardianPartyId` from family pre-search; creates sovereign child party and athlete profile.
  - `AddAthleteSportParticipationCommand`: Links additional sport participations via `ISportsCoreContract`.
- **Queries**:
  - `GetAthletesQuery`: Scoped by branch and tenant; filters by sport; applies `YouthSafeguardingPolicy` FLS projection.
  - `GetAthleteByIdQuery`: Tenant-isolated athlete lookup with safeguarding sanitization.
  - `SearchGuardiansQuery`: Family search by phone or name for quick sibling linking.

### 2.3 Server-Side Security & Field-Level Sanitization
- Evaluated via `YouthSafeguardingPolicy`:
  - `NationalId`: Requires explicit `compliance.dsr.view` or `party.people.manage-pii`. Denied to general admins and coaches.
  - `MedicalNotes`: Exposed to safeguarding officers (`academy-safeguarding.view`) and active session delivery coaches (`academy-attendance.record` + active session assignment). Denied to general callers.
  - `GuardianPhone`: Requires safeguarding or enrollment intake permissions (`academy-enrollments.create`/`update`).
  - Cross-tenant requests fail-closed with `NotFound` / `Forbidden`.

### 2.4 Frontend Submodule & Route Integration
- Strictly adheres to SCRIPE frontend module architecture governance:
  - Submodule: `src/modules/academy/athletes/`
  - Clean Architecture layers: `domain`, `data`, `presentation` (MVVM)
  - DI container: `athletesRepository` registered in `src/modules/academy/di.ts`
  - Module exports: `export * from "./athletes"` in `src/modules/academy/index.ts`
  - Route connector: `src/app/(modules)/(workspace-academy)/academy/athletes/page.tsx`
  - Bilingual UI with Arabic RTL and English LTR support.

---

## 3. Verification & Test Evidence

### Backend Test Suite
- **`Academy.Application.Tests`**: 50 passed, 0 failed.
  - `RegisterChildAthlete_WithValidData_CreatesAthleteAndSportsProfile` (PASS)
  - `RegisterChildAthlete_WithoutGuardianConsent_FailsValidation` (PASS)
  - `RegisterAdultAthlete_SucceedsWithoutGuardianRequirements` (PASS)
  - `LinkSiblingAthlete_ReusesGuardianPartyId` (PASS)
  - `CoachWithoutSafeguarding_CannotSeeMinorNationalIdOrMedicalNotes` (PASS)
  - `SafeguardingOfficer_CanSeeMinorMedicalNotes` (PASS)
  - `ComplianceOfficer_CanSeeMinorNationalId` (PASS)
  - `CrossTenantAccess_FailsClosedWithNotFound` (PASS)
- **`SportsCore.Application.Tests`**: 3 passed, 0 failed.
- **`API.IntegrationTests` (`RuntimeArchitectureTests`)**: 42 passed, 0 failed.
- **`API.csproj` Build**: 0 warnings, 0 errors.

### Frontend Test Suite
- **`vitest run src/modules/academy`**: 9 test files passed, 26 tests passed.
  - `AcademyAthletesService.test.ts` (5 tests passed).
- **TypeScript Compiler (`tsc --noEmit`)**: 0 errors.

---

## 4. Git Checkpoint
- **Baseline**: `Academy` branch across all three repositories.
- **Branch Lineage**: Descended from `development`. Zero Venue dependencies.
