# SCRIPE Academy — Sprint 1 Acceptance Matrix
**Milestone**: Academy Setup & Multi-Sport Program Delivery  
**Target Date**: 2026-10-27  

| ID | Capability / Slice | Expected Behavior | Verification Gate / Test | Status |
|---|---|---|---|---|
| **S1-01** | Sports Core Taxonomy | Canonical sports (Football, Basketball, Swimming, Tennis, etc.) and disciplines seeded under `"sportscore"` schema. | `SportsCore.Application.Tests` (3 passed) | **ACCEPTED** |
| **S1-02** | Sports Core Contract | Inter-module contract `ISportsCoreContract` returns active sports and disciplines without circular dependencies. | DI inspection & unit tests | **ACCEPTED** |
| **S1-03** | Season Management | Season entity enforces StartDate <= EndDate, NameEn/NameAr non-empty, and versioned status. | `SeasonsTests.cs` & API endpoints | **ACCEPTED** |
| **S1-04** | Program Curriculum | AcademyProgram references SportsCore.SportId, validates age range (min <= max), gender criteria, and level. | `ProgramTests.cs` (Valid/Invalid age tests passed) | **ACCEPTED** |
| **S1-05** | Program Publishing | Program lifecycle transitions from Draft to Published, incrementing version; invalid age bounds fail publish. | `ProgramTests.PublishProgram_ValidProgram_SetsStatusToPublished` | **ACCEPTED** |
| **S1-06** | Offering Delivery | ProgramOffering links Program + Season + Branch + optional ExternalLocation; enforces min/max capacity. | `OfferingTests.cs` (Capacity validation passed) | **ACCEPTED** |
| **S1-07** | Branch Authorization | Branch access is checked via `MultiBranchScopeEvaluator`; unauthorized branch access rejected with 403 Forbidden. | `OfferingTests.CreateOffering_UserWithoutBranchAuthority_IsForbidden` | **ACCEPTED** |
| **S1-08** | External Locations | ExternalLocation decoupled from Venue, stores contact/address, and displays mandatory truthful disclaimer. | `LocationTests.CreateLocation_ValidData_PersistsTruthfulDisclaimer` | **ACCEPTED** |
| **S1-09** | Truthful Overview | `GetAcademyOverview` queries persistence dynamically, reporting `NotConfigured` -> `Configured` based on active offerings. | `AcademyOverviewTests.Handle_WithActiveOfferings_ReturnsConfiguredStatus` | **ACCEPTED** |
| **S1-10** | Controller Governance | All API controllers declare `[BelongsToModule]`, `[PermissionRequired]`, rate limiting, and API versioning. | `RuntimeArchitectureTests.ApiControllers_AllHaveBelongsToModule` (42 passed) | **ACCEPTED** |
| **S1-11** | Frontend MVVM & DI | Submodules (`programs`, `offerings`, `seasons`, `locations`) registered in `di.ts` under Clean Architecture. | `vitest run src/modules/academy` (21 passed) | **ACCEPTED** |
| **S1-12** | Frontend Structure | Root of `src/modules/academy` strictly contains only `di.ts`, `index.ts`, and subdirectories. | Architecture inspection & `tsc --noEmit` | **ACCEPTED** |
| **S1-13** | Venue Independence | Zero foreign keys or dependencies on Venue module (`Venue.Enabled = false` tested). | Architecture review & test execution | **ACCEPTED** |
