# Stage 74 — Finance PostgreSQL refund replay and changed-payload race

**Date:** 2026-10-15  
**State:** PASS for the new PostgreSQL refund race and the combined Finance Release suite on PostgreSQL plus SQL Server LocalDB.  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Change

Added `Refund_ConcurrentReplayAndChangedPayloadConflictAreDurableAndAtomic` to `FinancePostgreSqlAcceptanceTests` (line 764). It uses independent Finance contexts and an actual two-save barrier against the approved disposable PostgreSQL scratch database. The test verifies concurrent identical-key/same-payload refund requests converge to one refund and a replay response; concurrent same-key/different-amount requests yield one winner and one conflict; persisted refund, payment refunded balance, invoice balance, and allocation totals agree; and its synthetic tenant/key rows are cleaned up. This is acceptance-test coverage, not a production handler change.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE`. The PostgreSQL test connection was read from the API development environment only in process, checked to be loopback, and redirected to `SCRIPE_SHARED_SF_API_TEST`. SQL Server used the existing test guard and exact disposable LocalDB database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`. No connection values were printed or persisted. No Docker or Redis runtime was used.

| Check | Result |
|---|---|
| Focused PostgreSQL refund fact | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Refund_ConcurrentReplayAndChangedPayloadConflictAreDurableAndAtomic' --logger 'console;verbosity=minimal'` — **exit 0; 1 passed, 0 failed, 0 skipped; 2 seconds**. |
| PostgreSQL-enabled Finance suite, SQL Server facts unset | Same project, Release, no-restore, `-m:1`, minimal console logger — **exit 0; 40 passed, 0 failed, 2 skipped; 8 seconds**. The two skipped tests were SQL Server-only facts because that run did not set their opt-in variable. |
| Combined PostgreSQL and SQL Server LocalDB Finance suite | Same project, Release, no-restore, `-m:1`, minimal console logger, with both guarded disposable-provider variables set — **exit 0; 42 passed, 0 failed, 0 skipped; 8 seconds**. |
| Restricted-runner attempt | The same broad run reached test discovery but VSTest failed to connect to testhost after 90 seconds (**exit 1; aborted; no test assertions**). The restricted-runner testhost process was not forcibly terminated. An unrestricted approved local run with the same isolated DB targets then completed all 42 tests. |

Build/test output continued to report existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11. No dependency update was made.

## Acceptance effect and limits

`FIN-02` gains E3 evidence for PostgreSQL refund persistence and concurrent same-key replay/conflict, and reinforces selected SQL Server payment/allocation behavior in the combined suite. It remains **PARTIAL**: the test does not close every Finance mutation, rollback/cancellation, receipt-to-audit/outbox atomicity, Oracle runtime, or full multi-provider schema and concurrency matrix. `DB-SS` remains **PARTIAL**; Oracle was not tested. Strict DoD remains **2/37 (5%)**.
