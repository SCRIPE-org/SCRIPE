# Stage 199 — OrganizationCore SQL Server schema alignment

**Date:** 2026-10-16  
**Outcome:** The verified OrganizationCore SQL Server schema mismatch is corrected by an additive migration. The migration's forward table transfer passed the existing guarded LocalDB acceptance fact; the tightened final source/destination guard compiled, and the full OrganizationCore suite passes with SQL Server enabled. This is provider-specific evidence, not enterprise completion.

| Measure | Result |
|---|---:|
| Overall strict DoD | **2 / 37 — 5%** (unchanged) |
| OrganizationCore Release build | ✅ 0 warnings, 0 errors |
| OrganizationCore full suite, PostgreSQL and SQL Server enabled | ✅ 284 passed, 0 failed, 1 skipped |
| SQL Server schema migration forward path | ✅ 1/1 on guarded LocalDB, before final guard tightening |
| Provider facts in the combined full-suite run | ✅ Six PostgreSQL facts and one SQL Server fact executed; ⏭️ one Oracle fact skipped |
| Rollback and collision/missing-source branches | ⚠️ NOT_RUN |

## Verified defect and behavior

The preceding full OrganizationCore suite failed after **283 passed, 1 failed, 1 skipped**. Its SQL Server acceptance fact reached a real `Invalid object name 'organizationcore.BranchSearchTerms'` error: runtime context configuration targets the `organizationcore` schema, while historical SQL Server migrations created OrganizationCore tables unqualified in `dbo`.

The new forward migration moves the six existing OrganizationCore business tables and `BranchSearchTerms` from `dbo` into `organizationcore` with `ALTER SCHEMA ... TRANSFER`, preserving table data and constraints. It ensures the module schema and fails explicitly if an expected source table is missing or the destination already exists. The symmetric `Down` moves only the expected module-owned tables back to `dbo`; an independent read-only review confirmed this resolves the initial downgrade asymmetry. The model snapshot and migration target model now set `organizationcore` as the default schema. Historical migrations were not rewritten.

## Changed source inventory

| File | Change | Verification |
|---|---|---|
| `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Migrations/SqlServer/20261016173000_MoveOrganizationCoreTablesToSchema.cs` | Added an additive, reversible schema-transfer migration for `Branches`, `BusinessUnits`, `Departments`, `LegalEntities`, `Sites`, `Teams`, and `BranchSearchTerms`, with strict source/destination preconditions. | The forward transfer was exercised by the focused LocalDB test before the strict precondition refinement. Final code compiled; the approved scratch database already recorded this migration during that first run, so subsequent suite execution did not reapply it. `Down` and failure branches NOT_RUN. |
| `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Migrations/SqlServer/20261016173000_MoveOrganizationCoreTablesToSchema.Designer.cs` | Added EF migration metadata and target model for the new migration. | Compiled successfully with the test project. |
| `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Migrations/SqlServer/SqlServerOrganizationCoreDbContextModelSnapshot.cs` | Aligned SQL Server model snapshot to the runtime-owned `organizationcore` default schema. | Compiled successfully; current SQL Server suite passes against the migrated scratch database. |

No PartyKernel source or test was edited in this stage. This is a statement about this bounded source change; whole-worktree provenance remains uncertified because Git metadata inspection is still unavailable under the existing safety constraint.

## Verification evidence

Commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` with .NET SDK **10.0.400**. The SQL Server acceptance variable was set only for the test process to `(localdb)\MSSQLLocalDB`, integrated security, and the exact fixture-approved scratch database `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`. Connection values were not printed or persisted.

| Command / scope | Exit | Result |
|---|---:|---|
| `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false` | 0 | Build succeeded; 0 warnings, 0 errors; 1m14s after the final guard refinement. |
| `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreSqlServerAcceptanceTests.Sql_server_migrations_and_fuzzy_branch_search_work_on_localdb' --logger 'console;verbosity=minimal'` | 0 | 1 passed, 0 failed, 0 skipped; 20s. This invocation applied the new migration and exercised SQL Server fuzzy search, Arabic no-collision behavior, and manual backfill. It preceded the strict source/destination guard refinement. |
| `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --logger 'console;verbosity=minimal'` | 0 | 278 passed, 0 failed, 7 skipped; 8s. SQL Server opt-in was enabled. Six PostgreSQL and one Oracle facts skipped because their opt-ins were removed for this run. |
| Same full-suite command with both approved PostgreSQL and SQL Server opt-ins enabled | 0 | **284 passed, 0 failed, 1 skipped**; 1m37s. Six PostgreSQL facts, the SQL Server acceptance fact, and unit/application tests ran; only the Oracle fact skipped. The PostgreSQL connection was read from the development environment in memory, loopback-verified, and redirected to `SCRIPE_SHARED_SF_ORGCORE_TEST`; SQL Server targeted `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST` LocalDB. |

The combined invocation followed one setup failure: the first PostgreSQL-enabled full-suite attempt omitted the SQL Server opt-in, and that test throws a configuration error instead of skipping. It exited 1 with **283 passed, 1 failed, 1 skipped** before connecting to SQL Server. The corrected invocation enabled both approved targets and passed; the setup failure is not hidden or counted as a pass. Stage 198 separately reports the six PostgreSQL facts and their detailed assertions. Oracle runtime remains unverified.

## Remaining limits and risk

- The SQL Server `Down` migration, mixed-schema collision path, and missing-table failure path have not been executed. Strict guards were independently reviewed statically and compiled.
- The final strict guard code was not applied to a fresh database after the successful schema-transfer test; that test database already had the new migration recorded. The tested forward branch (source present, destination absent) is unchanged by the refinement.
- This does not verify SQL Server behavior for other modules, PostgreSQL or Oracle migration parity, production schema drift, or full module-wide search security and performance requirements.
- The earlier SQL Server failure is superseded only for the guarded OrganizationCore migration/search scenario; it is not evidence of complete provider parity.
- No acceptance gate is promoted. Strict DoD remains **2/37 (5%)**.

## Decision

Continue the goal in bounded, provider-backed slices. Preserve the current changes. The next highest-value action is to close remaining executable provider and security acceptance gaps without broadening this migration framework. Do not claim Oracle parity or complete cross-provider readiness from these results.
