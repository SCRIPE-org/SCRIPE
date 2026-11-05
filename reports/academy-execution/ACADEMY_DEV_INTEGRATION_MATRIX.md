# SCRIPE Academy ← development Integration Matrix & Verification Report

**Date**: 2026-11-05  
**Status**: VERIFIED PASS  
**Methodology**: Isolated Git Worktrees, Non-Destructive Merges, Deliberate Conflict Resolution  

---

## 1. Commit SHAs and Branch Topology

| Repository | Source (`Academy` Baseline) | Incoming (`origin/development`) | Common Merge-Base | Integration Branch | Verified Integrated HEAD |
|---|---|---|---|---|---|
| **SCRIPE Root** | `7309a92430475ca741fffa9b811581458f6669b0` | `452a1be63a83f7f08d9d81fc0e58c567ab24f69d` | `31173b55d7732edfceffc248eb7e7fabf7782d9c` | `academy-dev-integration-20261104` | `3da54160b1192f1fafc88857ff2b8c2ccbb68549` |
| **SCRIPE-Backend** | `82e96854ea9d3f7548001261ceac72e0bc1aaa9b` | `f9acbaacecd9ea4856f535a25c9e7065d08aa5cb` | `5fc9c96124f728d8693b974efbbf97cf04b9541a` | `academy-dev-integration-20261104` | `3d402dff3fd1afbfe209a6fcce3c379159895836` |
| **SCRIPE-Frontend** | `60bef46cf1516a8fa4d0d81d66b8f5f88c8c62d0` | `2b65874d1d3d7389658fc9b6d6824bc46732fa7e` | `265a17560700b7f527f47bcb8ac534c94a1bacf4` | `academy-dev-integration-20261104` | `28c985d161a426b27864880accefcf1082e71184` |

*Note: Baseline branches `Academy` remain completely frozen and untouched.*

---

## 2. Shared-Path Collision Decisions & Semantic Resolutions

### 2.1 Backend Overlapping Paths & Semantic Risks
1. **`src/Core/Core.Application/Common/FeatureGatePolicyRegistry.cs`**:
   - *Conflict*: Academy introduced module entitlement checks; development introduced maintenance and search backfill commands (`BackfillBranchSearchNamesCommand`, `BackfillPartyLookupSearchTermsCommand`).
   - *Resolution*: Merged cleanly with automatic union. All Academy entitlement checks and development index maintenance commands are present.
2. **`src/Host/API/API.csproj`**:
   - *Resolution*: Upgraded `AstraFlow.Generators` package reference to `1.13.0` while retaining all Academy module references.
3. **`src/Host/API/Program.cs`**:
   - *Conflict*: Academy previously had unconditional startup seeding; development cleaned startup pipeline and middleware.
   - *Resolution*: Gate 0 security fix preserved: Unconditional `AcademyUatEnvironmentProvisioner.ProvisionAsync` removed; CLI seed mode `--seed-uat-academy` wired in `SeedingExtensions.cs` with fail-closed non-prod guard.
4. **`src/Modules/PartyKernel/PartyKernel.Infrastructure/DependencyInjection.cs`**:
   - *Resolution*: Retained both Academy's `IPartyContactLookupReader` and development's `IPartyEntityLookupReader` and search-term backfill infrastructure.
5. **`tests/Academy.Application.Tests/` & `tests/SportsCore.Application.Tests/`**:
   - *Issue*: `TestCommon` in development bumped `AstraFlow.Testing` to `2.0.0`, causing NU1605 package downgrade warnings as errors in Academy/SportsCore test projects.
   - *Resolution*: Aligned `AstraFlow.Testing` to `2.0.0` in both test projects.

### 2.2 Frontend Overlapping Paths & Semantic Risks
1. **`package.json`**:
   - *Issue*: Development commit set `"packageManager": "pnpm@12.15.0"` which triggered corepack binary failure on development systems where pnpm 9.15/10.x is installed.
   - *Resolution*: Preserved stable installed `"packageManager": "pnpm@9.15.4"`.
2. **`src/core/common/types/permissions.ts` & `src/core/providers/route-guard.tsx`**:
   - *Issue*: Development added dynamic OR/AND expression support to `hasPermission` and exact-match route protection in `PAGE_PERMISSIONS`. Academy routes were missing from `PAGE_PERMISSIONS`, risking 403 or fallback redirects in RouteGuard.
   - *Resolution*: Exported and spread `ACADEMY_PERMISSIONS` into `SYSTEM_PERMISSIONS`, and registered all 10 Academy routes (`/academy`, `/academy/seasons`, `/academy/programs`, `/academy/locations`, `/academy/offerings`, `/academy/athletes`, `/academy/trials`, `/academy/enrollments`, `/academy/groups`, `/academy/groups/[id]`) with their authoritative PBAC permissions.
3. **Next.js 16.4.2 RSC Boundaries**:
   - *Resolution*: Preserved Gate 1 client directives on ViewModels and server-safe presentation imports in page connectors.

### 2.3 Root Superproject Gitlinks
1. **Submodule Gitlinks**:
   - Reconciled conflicted gitlinks deliberately to point to the newly verified integration SHAs:
     - `SCRIPE-Backend` -> `3d402dff3fd1afbfe209a6fcce3c379159895836`
     - `SCRIPE-Frontend` -> `28c985d161a426b27864880accefcf1082e71184`
2. **Local Untracked Skills**:
   - All 14 project skills (`.agents/skills/*` and `skills-lock.json`) preserved without accidental staging or deletion.

---

## 3. Verification Test Evidence

| Project | Command | Status | Details |
|---|---|---|---|
| **Backend API** | `dotnet build src/Host/API/API.csproj` | **PASS** | 0 Errors, 45 Warnings (EF query warnings only) |
| **Academy Tests** | `dotnet test tests/Academy.Application.Tests/` | **PASS** | 89/89 tests passed (0 failures) |
| **SportsCore Tests** | `dotnet test tests/SportsCore.Application.Tests/` | **PASS** | 3/3 tests passed (0 failures) |
| **Frontend Typecheck** | `pnpm exec tsc --noEmit` | **PASS** | 0 Errors |
| **Frontend Academy & Perms** | `pnpm exec vitest run src/modules/academy src/core/providers/__tests__/` | **PASS** | 14 test files passed, 53/53 tests passed |
| **Root Gitlink Integrity** | `git diff --staged SCRIPE-Backend SCRIPE-Frontend` | **PASS** | Points to verified integrated commits |
