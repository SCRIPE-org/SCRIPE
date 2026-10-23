# Stage 248 — Safe Unicode Search Profile Upgrade

**Date:** 2026-10-18  
**Scope:** Fix harmful global combining-mark removal in shared name normalization while preserving existing persisted-key compatibility.  
**Acceptance ledger:** No original strict gate promoted; historical DoD remains **2/37**.

## Change and behavior

Profile 2 removed every Unicode combining mark after canonical decomposition. That erased meaningful marks in scripts such as Devanagari and could collapse distinct text. Core now exposes profile 3: it removes Arabic harakat and Latin accent marks, while preserving combining marks used by other scripts. Profiles 1 and 2 retain their historical normalization semantics.

OrganizationCore reads profile 3, profile 2, and legacy profile 1. New writes and the bounded manual backfill store profile-3 keys and candidate terms while dual-writing profile-2 terms during the rollback window. Candidate-index format remains v2. The PostgreSQL acceptance fixture simulates a profile-2 persisted branch, verifies exact and fuzzy lookup before backfill, runs the operator backfill, and verifies fuzzy lookup after the upgrade. No Party source or database migration changed.

## Changed files

- `SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchNormalizer.cs`
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchNormalizerTests.cs`
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchMatcherTests.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Domain/Specifications/BranchSearchSpec.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/Repositories/BranchRepository.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/BranchSearchCandidateTerms.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/OrganizationCoreDbContext.cs`
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Search/BranchSearchCandidateTermsTests.cs`
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs`
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md`
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_API_AND_ADOPTION_GUIDE.md`
- `SCRIPE-Docs-Portal/src/data/content/infrastructure/shared-foundations.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/en.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/ar.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/fr.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/es.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/de.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/ru.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/zh.ts`

## Verification

All successful commands used stable SDK **10.0.400**, Release, `--no-restore`; the temporary SDK pin was outside the repositories. Test host commands were run with the approved local process access after the sandboxed VSTest host stalled. Connection values were not printed.

| Command/check | Result |
|---|---|
| `dotnet build D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false` | PASS, exit 0; 0 warnings, 0 errors. |
| `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~MultilingualSearchNormalizerTests --logger "console;verbosity=minimal"` | PASS, exit 0; 9 passed, 0 failed, 0 skipped. |
| `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --filter "FullyQualifiedName~MultilingualSearchNormalizerTests|FullyQualifiedName~MultilingualSearchMatcherTests|FullyQualifiedName~ContactSearchNormalizerTests|FullyQualifiedName~ContactDuplicateCandidateScorerTests" --logger "console;verbosity=minimal"` | PASS, exit 0; 52 passed, 0 failed, 0 skipped. The build emitted existing NU1902/NU1903 package advisory warnings. |
| `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~BranchSearchCandidateTermsTests --logger "console;verbosity=minimal"` | PASS, exit 0; 5 passed, 0 failed, 0 skipped. |
| `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~Branch_search_runs_against_postgresql_and_is_transactionally_isolated --logger "console;verbosity=minimal"` | PASS, exit 0; 1 passed on PostgreSQL **18.6**. The target was the fixture-approved disposable database; the test transaction rolled back synthetic business rows. |
| `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName!~OrganizationCoreSqlServerAcceptanceTests --logger "console;verbosity=minimal"` | PASS, exit 0; 278 passed, 0 failed, 8 skipped. Skips: 7 opt-in PostgreSQL facts without their process variables in this run and 1 Oracle fact. |
| `pnpm --dir SCRIPE-Docs-Portal test` | Vitest output: 4 files and 14 tests passed, 0 failed. The sandboxed invocation could not open the package-manager state database; the elevated rerun produced the passing summary, but the tool did not retain its final exit code. |
| `pnpm --dir SCRIPE-Docs-Portal build` | Next.js 16.2.5 compiled, TypeScript completed, and all 5 static pages generated. The process handle closed after final output, so the final exit code was not retained by the tool. |

## Attempts and limits

- The first sandboxed invocation selected .NET 11 RC and failed before build because the CLI could not access its telemetry registry key. A stable SDK 10.0.400 pin resolved SDK selection without changing project configuration.
- Sandboxed VSTest compiled but stalled before discovery. Running the already-built test host with approved local process access completed successfully.
- The first acceptance build caught a missing namespace import in the test; it was corrected. Its first PostgreSQL execution then caught a tracked-entity conflict in the simulated old-profile setup; the fixture now detaches terms removed by bulk delete. The final build and PostgreSQL acceptance passed.
- The expanded Core search run exposed one stale matcher test that treated literal profile 3 as unsupported. The assertion now names `PreviousProfileVersion`; the complete focused Core search regression set passed 52/52.
- An unfiltered OrganizationCore run reported four SQL Server LocalDB facts failing before database work because `SCRIPE_ORGCORE_SQLSERVER_TEST` was unset. The successful full suite excluded that SQL Server acceptance class. SQL Server and Oracle runtime certification were not performed by this stage.
- The docs page and its seven locale entries were updated with profile-3 semantics and the OrganizationCore read/write transition. The sandboxed pnpm command could not open its state database; local process access allowed Vitest and Next.js to run. The Vitest output was 14/14; Next.js completed compilation, TypeScript, and 5/5 static generation, but neither final exit code was retained by the session handle.
- No commit was made. Git metadata inspection is not repeated here; the existing repository metadata-access limitation remains unresolved.

## Completion dimensions

| Dimension | Stage result |
|---|---|
| Functional implementation | Improved; profile compatibility and Unicode preservation are implemented and tested. |
| PostgreSQL release acceptance | This OrganizationCore profile transition passes on PostgreSQL 18.6; broader release gates remain open. |
| SQL Server / Oracle compatibility | NOT CERTIFIED by this stage. |
| Deployment and operations | No deployment or operational configuration changed. |
| Party/Contacts adoption | Handoff updated; Party remains unmodified and adoption remains with its owner. |
