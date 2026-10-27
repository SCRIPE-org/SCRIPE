# SCRIPE Academy — Sprint 1 Completion Report
**Sprint Name**: Academy Setup & Multi-Sport Program Delivery  
**Execution Date**: 2026-10-27  
**Branch Baseline**: `Academy` (descended from `development`, isolated from `Venue`)  
**Status**: COMPLETE & VERIFIED  

---

## 1. Executive Summary

Sprint 1 establishes the foundational setup capabilities for SCRIPE Academy as an autonomous modular multi-sport platform. The implementation delivers:
1. **Sports Core Shared Foundation**: A sovereign `SportsCore` module providing canonical sport and discipline primitives (Football, Swimming, Basketball, Tennis, Martial Arts, Padel) and cross-module contract `ISportsCoreContract` to ensure taxonomy sovereignty without schema coupling.
2. **Academy Setup & Delivery Models**: Effective-dated seasons (`AcademySeason`), multi-sport curriculums (`AcademyProgram`), governed delivery opportunities (`ProgramOffering`), and unmanaged external facilities (`ExternalLocation`).
3. **Multi-Branch Scope Governance**: Branch-level access evaluated server-side via `MultiBranchScopeEvaluator`, enforcing tenant isolation and disallowing branch delivery creation/view outside assigned operational scopes.
4. **Independent Locations Architecture**: External training locations are completely independent from the Venue module, disclosing an audited and truthful disclaimer: *"Externally managed - availability unverified"*.
5. **Truthful Overview Progression**: `GetAcademyOverviewQueryHandler` dynamically queries persistence to reflect real configured status (`NotConfigured` -> `PartiallyConfigured` -> `Configured`) rather than mock quotas.
6. **Frontend Command Center**: Dedicated submodules (`programs`, `offerings`, `seasons`, `locations`) organized under strict MVVM Clean Architecture with bilingual UI and typed API integration.

---

## 2. Architecture & Design Implementation

### 2.1 Sports Core Shared Foundation
- **Module Structure**: 3-project Clean Architecture (`SportsCore.Domain`, `SportsCore.Application`, `SportsCore.Infrastructure`).
- **Persistence**: Dedicated schema `"sportscore"`, multi-provider support (`SqlServerSportsCoreDbContext`, `OracleSportsCoreDbContext`, `PostgreSqlSportsCoreDbContext`), canonical dev seeder.
- **Contract Boundary**: `ISportsCoreContract` / `SportsCoreContract` registered in DI for inter-module consumption.
- **API Endpoints**: `GET /api/v1/sports`, `GET /api/v1/sports/{id}`, `GET /api/v1/sports/{id}/disciplines`.

### 2.2 Academy Operational Primitives
- **AcademySeason**: Operational terms with `StartDate`, `EndDate`, and `SeasonStatus` (`Draft`, `Active`, `Closed`).
- **AcademyProgram**: Multi-sport curriculum referencing `SportsCore.SportId`, age eligibility bounds (`MinAge`, `MaxAge`), `ProgramLevel`, `GenderCriteria`, and versioned publishing lifecycle (`Draft` -> `Published`).
- **ProgramOffering**: Delivery instances tying programs to branches, seasons, capacity bounds (`MinCapacity`, `MaxCapacity`, `EnrolledCount`), and optional `ExternalLocationId`.
- **ExternalLocation**: Decoupled external facilities with address, contact info, and mandatory availability disclaimer.

### 2.3 Server-Side Security & PBAC
- Controllers enforce granular permissions:
  - `academy-programs.view`, `academy-programs.create`, `academy-programs.update`
  - `academy-offerings.view`, `academy-offerings.create`
  - `academy-locations.view`, `academy-locations.create`
- `MultiBranchScopeEvaluator`: Branch-scoped operators cannot create or view offerings outside authorized branches. Cross-tenant access is rejected fail-closed.

### 2.4 Frontend Workspace Foundation
- Complies strictly with SCRIPE frontend module architecture governance: root of `src/modules/academy/` contains only `di.ts`, `index.ts`, and submodule directories.
- Submodules:
  - `programs/`: Program list, sport filter, bilingual creation modal, publish button.
  - `offerings/`: Offerings catalog with branch, season, and capacity meters.
  - `seasons/`: Operational term registry with date validation.
  - `locations/`: External location directory displaying the unmanaged disclaimer badge.
- Route connectors established in `src/app/(modules)/(workspace-academy)/academy/`:
  - `/academy/programs`
  - `/academy/offerings`
  - `/academy/seasons`
  - `/academy/locations`

---

## 3. Test Verification & Verification Gates

### Backend Test Results
- `tests/SportsCore.Application.Tests`: **3 passed, 0 failed**.
- `tests/Academy.Application.Tests`: **42 passed, 0 failed** (including unit tests for Programs, Offerings, Seasons, Locations, Overview progression, and negative security tests for branch scoping).
- `tests/API.IntegrationTests` (RuntimeArchitectureTests): **42 passed, 0 failed** (100% controller exposure and `BelongsToModule` validation).

### Frontend Test Results
- `vitest run src/modules/academy`: **8 test files passed (8), 21 tests passed (21)**.
- `pnpm exec tsc --noEmit`: **0 errors**.

---

## 4. Deliverables Checklist
- [x] Sports Core domain, application, infrastructure, seeding, and controller.
- [x] `ISportsCoreContract` inter-module service boundary.
- [x] Academy domain entities: `AcademySeason`, `AcademyProgram`, `ProgramOffering`, `ExternalLocation`.
- [x] EF Core persistence configurations with tenant isolation query filters under schema `"academy"`.
- [x] CQRS commands and queries with server-side PBAC and multi-branch scoping.
- [x] Truthful `GetAcademyOverviewQueryHandler` querying live database counts.
- [x] Host API controllers registered with `[BelongsToModule("Academy")]`, `[PermissionRequired]`, rate limiting, and API versioning.
- [x] Frontend submodules (`programs`, `offerings`, `seasons`, `locations`) with MVVM and DI container.
- [x] Route connectors in Next.js workspace academy.
- [x] Acceptance matrix published.
