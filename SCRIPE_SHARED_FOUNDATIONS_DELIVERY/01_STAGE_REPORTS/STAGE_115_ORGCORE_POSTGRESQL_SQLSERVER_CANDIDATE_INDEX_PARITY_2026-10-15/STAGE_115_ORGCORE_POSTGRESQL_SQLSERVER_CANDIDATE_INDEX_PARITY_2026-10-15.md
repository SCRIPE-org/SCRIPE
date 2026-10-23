# STAGE 115 — OrganizationCore candidate index parity on PostgreSQL and SQL Server

**State:** COMPLETE for the current OrganizationCore search/migration acceptance on the two available relational runtimes; cross-provider Shared Foundations acceptance remains PARTIAL.

**Actual stage scope:** Execute current OrganizationCore migrations and real branch-search acceptance on PostgreSQL and SQL Server LocalDB, then run the full current OrganizationCore Release test project with both provider variables enabled.

**Decisions and ownership:** No code or migration changes were made in this stage. The stage verifies Stage 113's OrganizationCore-owned `CandidateIndexVersion` and tenant-leading index migration across currently available providers. Party source and Party database were not used.

**Files and real code behavior:** No production source changes in this stage. Verified existing provider migrations `20261015181534_AddBranchCandidateIndexVersion` (PostgreSQL), `20261015181546_AddBranchCandidateIndexVersion` (SQL Server), and `20261015181552_AddBranchCandidateIndexVersion` (Oracle). The SQL Server acceptance invokes current `Database.MigrateAsync()` and exercises fuzzy branch search; the PostgreSQL suite applies current migrations and exercises search, backfill compatibility, scope, pagination, and candidate-plan assertions.

**Before → after behavior:** Prior to this stage, the candidate-index version migration had PostgreSQL runtime proof but only SQL Server source/build evidence. Afterward, PostgreSQL and SQL Server LocalDB both execute the current OrganizationCore migration/search acceptance successfully. Oracle still has migration source/build evidence only and no live runtime proof.

**Production adopter / module impact:** OrganizationCore is the real owning adopter for branch search. Party Contacts remains independently owned and unmodified; this stage is not evidence of Party search adoption.

**Security, architecture and Party compatibility:** Search tests retain the OrganizationCore module repository and tenant-scoped query; provider parity introduces no cross-module persistence access. No Party tests or data were touched.

**PostgreSQL evidence:** Process-scoped connection setting was sourced from the backend development configuration without printing its value, loopback-validated, and retargeted only to approved `SCRIPE_SHARED_SF_ORGCORE_TEST`. Full current OrganizationCore Release test project passes **284 passed, 0 failed, 1 guarded Oracle skip**, exit 0, with PostgreSQL and SQL Server variables enabled together. Its six PostgreSQL acceptance facts pass within this run.

**Other provider status:** SQL Server LocalDB acceptance `Sql_server_migrations_and_fuzzy_branch_search_work_on_localdb` passes **1/1**, exit 0, against `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST` using integrated security. It applies current OrganizationCore migrations and exercises fuzzy search. Oracle acceptance remains skipped; no Oracle runtime claim is made.

**Build and test evidence:**

- `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --filter 'FullyQualifiedName~OrganizationCoreSqlServerAcceptanceTests.Sql_server_migrations_and_fuzzy_branch_search_work_on_localdb' --logger 'console;verbosity=normal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`: SQL Server LocalDB variable scoped to the approved scratch DB; exit 0; **1 passed**.
- `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --logger 'console;verbosity=minimal'`: PostgreSQL and SQL Server LocalDB variables both scoped to approved scratch databases; exit 0; **284 passed, 0 failed, 1 skipped, 285 total**. The one skip is Oracle.

**Known problems and unverified claims:** No Oracle runtime, three-provider parity, production-scale query latency, or large legacy-backfill execution is proven here. SQL Server acceptance is one guarded provider fact plus module suite coverage, not exhaustive provider equivalence. Existing package advisories remain as previously recorded.

**Acceptance IDs closed / still open:** No owner DoD gate closed. `SRCH-01`, `SRCH-05`, `PERF-01`, `DB-PG`, `DB-SS`, and `DB-OR` remain PARTIAL/BLOCKED as recorded; strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue the highest-value remaining PostgreSQL integrity/security items from the living ledger. Keep Oracle runtime unverified unless its isolated provider service is safely available; do not substitute SQL translation or compilation for runtime proof.
