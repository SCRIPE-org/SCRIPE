# STAGE 116 — Verify OrganizationCore backfill restores candidate-index version

**State:** COMPLETE for the bounded backfill acceptance fixture and PostgreSQL/SQL Server OrganizationCore regression matrix.

**Actual stage scope:** Correct the PostgreSQL backfill acceptance setup so its legacy branch has a genuinely missing candidate-index version, then assert the operator-invoked batch restores the current version. Run the focused PostgreSQL fact and full dual-provider OrganizationCore suite.

**Decisions and ownership:** This stage changes a test only. It keeps the approved manual bounded backfill and OrganizationCore ownership. No Party source, database, migrations, or policy were changed.

**Files and real code changes:** `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs` now clears the shadow `CandidateIndexVersion` to `NULL` when constructing the legacy row and verifies that the bounded backfill sets `BranchSearchCandidateTerms.CurrentIndexVersion` after processing it. Before this change the fixture cleared normalized-name profile fields but accidentally left the new candidate-index marker at current version, so it did not model a pre-migration record.

**Before → after behavior:** The previous test only demonstrated normalized-name regeneration for a row whose candidate version remained current. It now exercises a row that is pending by the same null-version condition used by the production fallback and verifies both normalized-name regeneration and candidate-index version advancement.

**Production adopter / module impact:** OrganizationCore branch projection only. The test saves and updates synthetic rows through the owning DbContext, then rolls back its transaction.

**Security, architecture and Party compatibility:** Test-only change in the existing OrganizationCore acceptance fixture; it adds no API, abstraction, persistence owner, or Party dependency. Tenant isolation remains part of the same PostgreSQL fixture. No Party source or DB was accessed.

**PostgreSQL evidence:** The approved loopback `SCRIPE_SHARED_SF_ORGCORE_TEST` scratch target was selected process-locally without printing the development connection value. The focused `Branch_search_runs_against_postgresql_and_is_transactionally_isolated` fact passes **1/1**, exit 0. The test applies migrations, backfills one row with a null version, asserts current version restoration, exercises current/legacy normalization search, then rolls back synthetic data.

**Other provider status:** The full OrganizationCore Release suite passes **284 passed, 0 failed, 1 guarded Oracle skip**, exit 0, with PostgreSQL and SQL Server LocalDB acceptance enabled together. SQL Server candidate-index migration/fuzzy search acceptance remains 1/1 from Stage 115. Oracle remains runtime-unverified.

**Build and test evidence:**

- `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Branch_search_runs_against_postgresql_and_is_transactionally_isolated' --logger 'console;verbosity=normal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`: PostgreSQL scratch variable scoped to the test process; exit 0; **1 passed**. Release build succeeded with existing `NU1902`/`NU1903` package advisories.
- `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --logger 'console;verbosity=minimal'`: approved PostgreSQL and SQL Server LocalDB scratch variables enabled together; exit 0; **284 passed, 0 failed, 1 skipped, 285 total**. The one skip is Oracle.

**Known problems and unverified claims:** This verifies one-row bounded operator backfill and current marker restoration; it does not execute a complete database-wide backfill or establish production-scale duration. SQL Server has migration/fuzzy-search runtime proof but not this exact backfill case. Oracle runtime, broad corpus quality, and production-scale performance remain open.

**Acceptance IDs closed / still open:** No owner DoD gate closed. `SRCH-01`, `SRCH-05`, `PERF-01`, `DB-PG`, `DB-SS`, and `DB-OR` remain PARTIAL/BLOCKED as recorded. Strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue the remaining PostgreSQL-first integrity and security gaps. Do not run a database-wide backfill on the shared development database; the owner-approved operator command is for a bounded, explicitly selected target after validation. Preserve Oracle as unverified until a safe isolated runtime is available.
