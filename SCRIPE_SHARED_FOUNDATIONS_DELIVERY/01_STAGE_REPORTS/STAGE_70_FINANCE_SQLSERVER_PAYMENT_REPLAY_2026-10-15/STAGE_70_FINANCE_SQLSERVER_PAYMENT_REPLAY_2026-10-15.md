# Stage 70 — Finance SQL Server payment replay

**Date:** 2026-10-15  
**State:** PASS for the bounded SQL Server LocalDB payment replay scenario and full Finance test project.  
**Overall strict DoD:** 2/37 (5%), unchanged; FIN-02 and DB-SS remain partial.

## Change

Added `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinanceSqlServerAcceptanceTests.cs`. Its opt-in test accepts only SQL Server LocalDB, integrated security, and the exact disposable database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`. It applies the real Finance SQL Server migrations, races two independent production `RecordExternalPaymentCommandHandler` instances on the same intent key, verifies both requests succeed with one replay and exactly one persisted payment, and confirms a subsequent different amount on that key returns `OperationConflict`. Synthetic payment rows are removed in `finally`.

This is test-only coverage. Finance production code, API contracts, Party source, Party databases, and Redis/Docker configuration were not changed. The new test replaces no provider abstraction and reuses the existing module handler, repository, unit of work, migrations, and validation path.

## Verification

Commands ran from `D:\01_PROJECTS\SCRIPE` on 2026-10-15. Connection values were supplied only to the test process; PostgreSQL was restricted to the loopback `SCRIPE_SHARED_SF_API_TEST` scratch database and SQL Server to the exact LocalDB database guarded in the test.

| Check | Command | Result |
|---|---|---|
| Finance Release test build | `dotnet build SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1` | Exit 0, 0 errors. The initial run reported an xUnit assertion-style warning in the new test; the assertion was corrected before the successful run. Existing `NU1902`/`NU1903` dependency advisories and an existing nullable warning in `FinancePostgreSqlAcceptanceTests.cs` remain. |
| Focused SQL Server LocalDB acceptance | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~FinanceSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` | Exit 0; 1 passed, 0 failed, 0 skipped. Real SQL Server migrations, concurrent same-key writes, durable uniqueness, replay response, and changed-payload conflict ran. |
| Full Finance Release suite with PostgreSQL and SQL Server facts enabled | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 40 passed, 0 failed, 0 skipped, 2 seconds. The existing PostgreSQL facts and new SQL Server LocalDB fact ran. |

The successful VSTest execution used the approved local runner because sandboxed attempts for the OrganizationCore Release suite had failed testhost IPC. No raw logs, connection values, or data files were added to the delivery folder.

## Acceptance impact and limits

`FIN-02` now has bounded PostgreSQL and SQL Server evidence for external-payment same-key races and changed-payload conflict. It remains PARTIAL because allocations/refunds, rollback/cancellation, other payment operations, and Oracle remain outside this new SQL Server test. `DB-SS` remains PARTIAL; this result covers one operation plus real migrations, not full Finance provider parity. Strict DoD remains **2/37 (5%)**.
