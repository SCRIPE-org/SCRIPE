# SCRIPE Academy — Sprint 2 Acceptance Matrix
**Milestone**: Checkpoint #2 — Sprint 2 Acceptance  
**Status**: VERIFIED & PASS  

| ID | Requirement / Acceptance Criteria | Implementation Source | Test / Verification Evidence | Status |
|---|---|---|---|:---:|
| **S2-01** | Sovereign AthleteProfile in SportsCore | `SportsCore.Domain/Entities/AthleteProfile.cs`, `AthleteSportParticipation.cs` | `SportsCore.Application.Tests` (3 passed) | **PASS** |
| **S2-02** | Zero cross-module DB FKs to SportsCore | `AcademyAthlete.cs` references `AthleteProfileId` Guid; `SportsCoreDbContext` under schema `"sportscore"` | Compilation, EF Core models, `RuntimeArchitectureTests` (42 passed) | **PASS** |
| **S2-03** | Sovereign AcademyAthlete Entity & Persistence | `AcademyAthlete.cs`, `AcademyDbContext.cs`, `AcademyAthleteConfiguration.cs` | DB Context compilation, EF configurations | **PASS** |
| **S2-04** | Governed Child Athlete Registration | `RegisterChildAthleteCommand` & Handler | Unit test `RegisterChildAthlete_WithValidData_CreatesAthleteAndSportsProfile` | **PASS** |
| **S2-05** | Guardian Consent Enforcement for Minors | `RegisterChildAthleteCommandHandler` validation checks | Negative test `RegisterChildAthlete_WithoutGuardianConsent_FailsValidation` | **PASS** |
| **S2-06** | Self-Paying Adult Athlete Registration | `RegisterAdultAthleteCommand` & Handler | Unit test `RegisterAdultAthlete_SucceedsWithoutGuardianRequirements` | **PASS** |
| **S2-07** | Search-Before-Create Family Sibling Linking | `SearchGuardiansQuery`, `LinkSiblingAthleteCommand` | Unit test `LinkSiblingAthlete_ReusesGuardianPartyId` | **PASS** |
| **S2-08** | Multi-Sport Participation Extension | `AddAthleteSportParticipationCommand`, `ISportsCoreContract.AddSportParticipationAsync` | `AthleteTests.cs`, `SportsCoreContract.cs` | **PASS** |
| **S2-09** | Youth Safeguarding Minor FLS Masking | `YouthSafeguardingPolicy.SanitizeForUser` in `GetAthletesQueryHandler` & `GetAthleteByIdQueryHandler` | Negative tests: `CoachWithoutSafeguarding_CannotSeeMinorNationalIdOrMedicalNotes`, `SafeguardingOfficer_CanSeeMinorMedicalNotes`, `ComplianceOfficer_CanSeeMinorNationalId` | **PASS** |
| **S2-10** | Cross-Tenant Horizontal Isolation | `GetAthleteByIdQueryHandler` checks `athlete.TenantId == tenantId` | Negative test `CrossTenantAccess_FailsClosedWithNotFound` | **PASS** |
| **S2-11** | Host Controller PBAC & BelongsToModule | `AcademyAthletesController.cs` decorated with `[BelongsToModule("Academy")]`, `[Authorize]`, `[PermissionRequired]` | `RuntimeArchitectureTests.ApiControllers_AllHaveBelongsToModule` (42 passed) | **PASS** |
| **S2-12** | Frontend Athletes MVVM Submodule | `src/modules/academy/athletes/` (domain, data, presentation) | `vitest run src/modules/academy` (9 files passed, 26 tests passed) | **PASS** |
| **S2-13** | Frontend Root Directory Compliance | Root of `src/modules/academy/` strictly contains only `di.ts`, `index.ts`, and submodules | Directory inspection | **PASS** |
| **S2-14** | 5-Step Intake Wizard UI | `AcademyAthletesView.tsx` (Pre-search -> Child/Adult -> Demographics -> SportsCore Multi-sport -> Safeguarding) | Component compilation, TypeScript `tsc --noEmit` clean | **PASS** |
| **S2-15** | App Route Connector `/academy/athletes` | `src/app/(modules)/(workspace-academy)/academy/athletes/page.tsx` | Route registered and compiled | **PASS** |
