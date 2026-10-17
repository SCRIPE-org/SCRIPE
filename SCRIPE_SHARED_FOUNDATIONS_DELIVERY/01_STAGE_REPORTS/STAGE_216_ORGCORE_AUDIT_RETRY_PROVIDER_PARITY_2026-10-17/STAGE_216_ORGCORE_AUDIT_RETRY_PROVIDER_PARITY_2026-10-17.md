# Stage 216 — OrganizationCore audit retry provider parity

**Date:** 2026-10-17  
**State:** Focused acceptance passed on PostgreSQL and SQL Server LocalDB.  
**Scope:** Test-only coverage of failed-save retry coalescing in the OrganizationCore owning context. No production code, migrations, Party source, or development configuration changed.

| DoD measure | Current result |
|---|---:|
| Strict acceptance gates passed | **2 / 37 — 5%** (unchanged; this stage adds evidence, not a closed top-level gate) |
| OrganizationCore PostgreSQL failed-save audit retry | ✅ **1/1 passed**, exit 0, guarded loopback scratch `SCRIPE_SHARED_SF_ORGCORE_TEST` |
| OrganizationCore SQL Server LocalDB failed-save audit retry | ✅ **1/1 passed**, exit 0, guarded scratch `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST` |
| Release test-project build after both provider tests | ✅ **0 warnings · 0 errors**, .NET SDK 10.0.400 |
| Oracle runtime for this behavior | **NOT_RUN** |
| Party source impact | **None** |

## Behavior and evidence

Each provider test migrates its exact scratch database, initializes the Core-owned outbox table through the existing `OutboxTableInitializer`, and uses the real OrganizationCore context with the existing Core audit interceptors. A one-shot EF interceptor throws before the first write for one synthetic `LegalEntity`; the same tracked entity is then updated and saved successfully. The tests verify the final business value, exactly one matching committed entity-change event, stable event/message ID, and that the audit snapshot contains only the committed value. A `finally` block removes the synthetic event/entity. These are real-provider checks of one retry window; they do not prove crash recovery, concurrent workers, other module contexts, or complete audit delivery.

The PostgreSQL command compiled the current Release test project and reported **1 passed, 0 failed, 0 skipped** in 2.5368 seconds. It used .NET SDK 10.0.400, the loopback connection from the existing API development config, changed only in process to `SCRIPE_SHARED_SF_ORGCORE_TEST`; the file and credential values were not printed or modified. The test output did not include a PostgreSQL server version, so this stage does not claim one.

The SQL Server command reported **1 passed, 0 failed, 0 skipped** in 5.4858 seconds. It used .NET SDK 10.0.400 and integrated authentication to the established LocalDB scratch database `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`. No connection string or credentials were written to the report.

The final Release build completed in 5.03 seconds with **0 warnings and 0 errors**. The source test files are:

- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs`
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCoreSqlServerAcceptanceTests.cs`

## Commands and results

| Check | Command/filter | Result |
|---|---|---|
| Current OrganizationCore test project build | `dotnet build <OrganizationCore.Application.Tests.csproj> -c Release --no-restore --disable-build-servers -m:1 -v:minimal` | **PASS, exit 0:** 0 warnings, 0 errors; SDK 10.0.400. |
| PostgreSQL focused acceptance | `dotnet test <OrganizationCore.Application.Tests.csproj> -c Release --no-restore --filter 'FullyQualifiedName~Failed_save_retry_coalesces_audit_snapshot_in_organizationcore_context' --logger 'console;verbosity=normal' --disable-build-servers -m:1` | **PASS, exit 0:** 1 passed, 0 failed, 0 skipped; 2.5368 seconds. Process-only database override to exact guarded loopback scratch target. |
| SQL Server focused acceptance | `dotnet test <OrganizationCore.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~Sql_server_failed_save_retry_coalesces_the_committed_audit_snapshot' --logger 'console;verbosity=normal' --disable-build-servers -m:1` | **PASS, exit 0:** 1 passed, 0 failed, 0 skipped; 5.4858 seconds. Process-only LocalDB target; integrated security. |

Commands ran from temporary directories pinned to SDK 10.0.400 because the workspace default selects preview SDK 11 and its CLI initialization hits a restricted Windows registry read. Temporary pin directories were removed after each completed command. No test/build logs were persisted; the results above are the captured terminal output summary.

## Limits and remaining gates

This stage does not close `SEC-02`, the PostgreSQL or SQL Server provider gates, or the global DoD. The current OrganizationCore test class checks only its own provider contexts. HRMS and Party context-specific retry acceptance, Oracle behavior, failure after server commit/ack loss, actual concurrent audit delivery, broader outbox/inbox semantics, and whole-worktree Git provenance remain open. Party remains owner-controlled and was not touched. Strict DoD remains **2/37 (5%)**.

The earlier Stage 215 PostgreSQL attempt stopped at the fixture's missing outbox table and a testhost timeout. The fixture was corrected to call the existing Core-owned table initializer. Stage 216 supplies the later successful provider results; it supersedes the earlier NOT_VERIFIED status for these two exact OrganizationCore retry scenarios only.
