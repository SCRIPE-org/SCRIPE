# Stage 72 — Finance SQL Server divergent-payload race

**Date:** 2026-10-15  
**State:** PASS for same-key/same-payload convergence and concurrent changed-payload conflict on SQL Server LocalDB.  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Change

Strengthened the Stage 70 `FinanceSqlServerAcceptanceTests.RecordPayment_ConcurrentSameKeyReplaysOnceAndRejectsChangedPayload` scenario. It now runs two separate two-context races through the real Finance handler and SQL Server provider:

1. Two requests with the same key and same payment payload both succeed, exactly one is marked as a replay, and one durable payment row exists.
2. Two requests with the same new key and different amounts produce exactly one success and one `OperationConflict`; exactly one winner row persists with one of the submitted amounts.

The exact LocalDB/database/integrated-security guard remains in place. Test rows are deleted by tenant and the two generated keys in `finally`. No production source, migration, API contract, Party source, or dependency changed in this stage.

## Verification

Commands ran from `D:\01_PROJECTS\SCRIPE` on 2026-10-15. The only database target was the guarded disposable LocalDB database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`; no connection value was printed.

| Check | Command | Result |
|---|---|---|
| Focused SQL Server divergent-payload acceptance | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~FinanceSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` | Exit 0; 1 passed, 0 failed, 0 skipped; 3 seconds. Both actual SQL Server concurrency races and persistent row assertions ran. |
| Full Finance Release suite, PostgreSQL and SQL Server facts enabled | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 40 passed, 0 failed, 0 skipped; 2 seconds. PostgreSQL acceptance facts plus the strengthened LocalDB test ran. |

## Acceptance effect and limits

This materially improves Finance `FIN-02` and SQL Server `DB-SS` evidence for external-payment idempotency. It does not verify concurrent allocation/refund paths, other Finance effects, Oracle, or the complete provider matrix. Both acceptance IDs remain PARTIAL and the strict DoD remains **2/37 (5%)**.
