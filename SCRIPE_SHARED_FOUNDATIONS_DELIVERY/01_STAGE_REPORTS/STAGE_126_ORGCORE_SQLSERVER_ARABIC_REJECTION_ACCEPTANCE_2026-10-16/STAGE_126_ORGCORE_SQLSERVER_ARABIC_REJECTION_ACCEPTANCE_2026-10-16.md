# Stage 126 — Verify Arabic protected-match behavior across relational providers

**Date:** 2026-10-16  
**State:** PARTIAL — PostgreSQL suite and SQL Server LocalDB Arabic acceptance pass; Oracle runtime remains unavailable.  
**Strict DoD:** 2/37 (5%); no gate closed.

## Scope and behavior

Extended `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCoreSqlServerAcceptanceTests.cs` at lines 90–112 with a second branch row named `فرع القاهرة`, then queried the real `BranchRepository.GetFuzzyLookupPagedAsync` path using `فرع القاهره`. The fixture asserts that the different final Arabic letter does not return the row and that the count is zero. Its synthetic data remains inside the fixture transaction and is rolled back. The existing PostgreSQL registry acceptance already carries the equivalent protected-pair assertion; this stage executes it against PostgreSQL and SQL Server.

No production code, migration source, or Party source was changed. The fixtures call their module `MigrateAsync` before opening a transaction for synthetic rows; the test output confirms successful execution but does not indicate whether migrations were newly applied or already current. No Git command was run.

## Verification evidence

- Initial guard check: a PowerShell process checked only whether `SCRIPE_ORGCORE_SQLSERVER_TEST` was set and returned `SQL Server acceptance target is not configured in this process.` (exit 3 from the guard). The value was not printed.
- PostgreSQL focused fact: with the backend development configuration parsed in memory, the provider was verified as PostgreSQL and the configured host as loopback. Only the database name was replaced in memory with the fixture-approved `SCRIPE_SHARED_SF_ORGCORE_TEST`; the original `SCRIPE_SHARED` database was not used. Command: `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests.Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count' --logger 'console;verbosity=normal'`. Exit 0, **1/1 passed**. Assertions include typo-tolerant lookup, tenant scoping before candidate ranking/count, and empty results plus zero count for the protected `فرع القاهرة` / `فرع القاهره` pair.
- Current PostgreSQL suite: same loopback configuration and approved scratch database, process-only override. Command: `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj --configuration Release --no-restore --filter 'FullyQualifiedName!~OrganizationCoreSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'`. Exit 0, **283 passed, 0 failed, 1 skipped, 284 total**. The one skip is the guarded Oracle fact; the filter excludes the SQL Server class. The six PostgreSQL acceptance facts and 277 database-independent tests ran. The invocation did not emit the PostgreSQL server version; no new version claim is made.
- SQL Server LocalDB focused fact: an initial default-sandbox attempt exited 1 without testhost output. Retried once with elevated test execution after the PostgreSQL run showed the same runner issue was resolved under that condition. The process-only connection used integrated security and the fixture-approved database `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`. Command: `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~OrganizationCoreSqlServerAcceptanceTests.Sql_server_migrations_and_fuzzy_branch_search_work_on_localdb' --logger 'console;verbosity=minimal'`. Exit 0, **1/1 passed**. No SQL Server engine version was emitted.
- Database-independent suite and test-project compilation:
  `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj --configuration Release --no-restore --filter 'FullyQualifiedName!~OrganizationCoreSqlServerAcceptanceTests&FullyQualifiedName!~OrganizationCorePostgreSqlAcceptanceTests&FullyQualifiedName!~OrganizationCoreOracleAcceptanceTests' --logger 'console;verbosity=normal'`
  Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. Exit 0. **277 passed, 0 failed**. The three provider acceptance classes were filtered out of execution; the test assembly, including the changed fixture, compiled successfully. This is E2 compile/unit evidence, not provider runtime evidence.
- The successful runs emitted NU1902 and NU1903 warnings for `System.Security.Cryptography.Pkcs` 9.0.11 (moderate and high advisories) in the test, OrganizationCore.Infrastructure, and Core.Infrastructure projects. No dependency changes were made.

## Remaining acceptance

This stage verifies the protected Arabic negative match on PostgreSQL and SQL Server LocalDB, but does not establish complete search or provider acceptance. Oracle runtime is skipped, engine versions were not emitted in these runs, and the full OrgCore suite was run with SQL Server excluded (its focused fact passed separately). Broader profile/relevance corpus, performance distributions, Party adoption and contact-field adopter remain open.

`SRCH-01`, `SRCH-06`, `DB-PG`, and `DB-SS` remain PARTIAL because their full acceptance scope exceeds these runs; `DB-OR` remains NOT_RUN. Strict DoD remains **2/37 (5%)**. No enterprise-readiness claim is made.
