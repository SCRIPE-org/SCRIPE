# STAGE 117 — Verify OrganizationCore backfill on SQL Server LocalDB

**State:** COMPLETE for the bounded null-version backfill behavior on SQL Server LocalDB and the current OrganizationCore dual-provider regression matrix.

**Actual stage scope:** Extend the existing OrganizationCore SQL Server acceptance fact to simulate a legacy branch missing candidate terms and candidate-index version, run one real backfill batch, and verify the normalized projection and version marker are restored. Rerun the full current OrganizationCore suite with PostgreSQL and SQL Server LocalDB enabled.

**Decisions and ownership:** Test-only change. Backfill remains an explicit OrganizationCore-owned operation; this does not initiate a production/shared-database backfill. Party source and database are untouched.

**Files and real code behavior:** `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCoreSqlServerAcceptanceTests.cs` now deletes one synthetic branch's candidate terms, clears normalized name/profile/version to represent a legacy row, invokes `BranchRepository.BackfillNormalizedSearchNamesAsync(batchSize: 1)`, then asserts the current `CandidateIndexVersion` and completion marker were persisted. The test data is inside its LocalDB transaction and rolled back.

**Before → after behavior:** Stage 115 had SQL Server migration and fuzzy lookup runtime proof; Stage 116 added a genuine null-version backfill assertion on PostgreSQL. This stage extends that same legacy-row contract to SQL Server's actual EF provider and migration path.

**Production adopter / module impact:** OrganizationCore branch search and its module-owned repository/backfill only. It is not evidence of Party Contacts adoption.

**Security, architecture and Party compatibility:** Uses the owning OrganizationCore context/repository and explicit synthetic tenant. No cross-module persistence, public contract, or Core abstraction was added. Party was not touched.

**PostgreSQL evidence:** The dual-provider run also enables the approved loopback `SCRIPE_SHARED_SF_ORGCORE_TEST`; the six current PostgreSQL acceptance facts pass in the full run. The focused PostgreSQL null-version backfill fact remains 1/1 from Stage 116.

**Other provider status:** SQL Server test process uses integrated security and the exact approved LocalDB scratch database `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`. The updated `Sql_server_migrations_and_fuzzy_branch_search_work_on_localdb` fact passes **1/1**, exit 0. Full dual-provider OrganizationCore Release suite passes **284 passed, 0 failed, 1 guarded Oracle skip**. Oracle runtime remains unavailable/unverified.

**Build and test evidence:**

- `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~OrganizationCoreSqlServerAcceptanceTests.Sql_server_migrations_and_fuzzy_branch_search_work_on_localdb' --logger 'console;verbosity=normal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`: named SQL Server LocalDB scratch variable, exit 0; **1 passed**. Build completed with existing package advisories.
- `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --logger 'console;verbosity=minimal'`: approved PostgreSQL and SQL Server LocalDB variables enabled together; exit 0; **284 passed, 0 failed, 1 skipped, 285 total**. The one skip is Oracle. The run took 1m34s.

**Known problems and unverified claims:** This proves one-row backfill translation and marker persistence, not full backfill duration, provider query-plan parity, or production-scale load. Oracle runtime remains unverified; broad search relevance/performance and other module providers remain open.

**Acceptance IDs closed / still open:** No owner DoD gate closed. `SRCH-01`, `SRCH-05`, `PERF-01`, `DB-PG`, `DB-SS`, and `DB-OR` remain PARTIAL/BLOCKED as recorded. Strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue the remaining PostgreSQL-first integrity/security items in the acceptance ledger. Keep backfill bounded and explicitly targeted; do not run it against shared development or Party data. Keep Oracle as unverified unless a safe isolated runtime is available.
