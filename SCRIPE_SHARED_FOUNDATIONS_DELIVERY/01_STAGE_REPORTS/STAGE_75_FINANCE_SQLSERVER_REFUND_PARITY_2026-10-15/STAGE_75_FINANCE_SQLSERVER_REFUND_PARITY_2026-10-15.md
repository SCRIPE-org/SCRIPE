# Stage 75 — Finance SQL Server refund provider parity

**Date:** 2026-10-15  
**State:** PASS for SQL Server LocalDB refund replay/conflict durability and the combined Finance Release suite across PostgreSQL and SQL Server.  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Change

Added `Refund_ConcurrentReplayAndChangedPayloadConflictAreDurableAndAtomic` to `FinanceSqlServerAcceptanceTests`. The test uses the existing exact-database LocalDB guard, actual Finance SQL Server migrations and two independent SQL Server contexts. It races same-key/same-payload requests and same-key/different-amount requests, then checks durable refund count and amounts, payment/invoice balances, and the unchanged allocation total. Synthetic rows are scoped to generated tenant/payment/invoice IDs and deleted in `finally`. No production code, schema, Party source, API contract, or dependency changed.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE`. PostgreSQL used the API development connection only in process, after loopback verification, redirected to disposable `SCRIPE_SHARED_SF_API_TEST`. SQL Server used LocalDB, integrated security, and the exact disposable database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`. No connection values were printed or persisted.

| Check | Result |
|---|---|
| Full Finance Release suite, PostgreSQL + SQL Server LocalDB opt-ins | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` — **exit 0; 43 passed, 0 failed, 0 skipped; 3 seconds**. Includes all three provider acceptance facts (PostgreSQL and SQL Server), migration application, and replay/conflict assertions. |
| Compilation | Test project compiled as part of `dotnet test`. Existing NU1902/NU1903 `System.Security.Cryptography.Pkcs` 9.0.11 advisories and a nullable warning at `FinancePostgreSqlAcceptanceTests.cs:1193` were reported; no dependency/source cleanup was part of this test-only stage. |

## Acceptance effect and limits

`FIN-02` now has PostgreSQL and SQL Server LocalDB runtime evidence for selected payment, allocation, and refund idempotency races. `DB-SS` is strengthened for Finance refund behavior. Both gates remain **PARTIAL**: this does not verify Oracle, every Finance operation, all transaction/audit/outbox interactions, production server configuration, or all migration and collation behavior. Strict DoD remains **2/37 (5%)**.
