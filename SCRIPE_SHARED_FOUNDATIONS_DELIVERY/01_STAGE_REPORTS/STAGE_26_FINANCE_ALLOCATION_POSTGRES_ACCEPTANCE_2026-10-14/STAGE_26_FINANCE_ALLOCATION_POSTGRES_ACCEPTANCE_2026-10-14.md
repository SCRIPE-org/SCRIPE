# Stage 26 — Finance Allocation PostgreSQL Acceptance

**State:** PARTIAL — a real two-context PostgreSQL acceptance test is implemented and compiles with the Finance test project. It has not executed against PostgreSQL because the available VSTest host did not connect during the preceding Finance integration attempt.

**Actual stage scope:** Add real-provider acceptance for the Stage 25 Finance allocation concurrency fix, using the existing Finance PostgreSQL context, repositories, unit of work, and entity concurrency tokens.

**Decisions and ownership:** Finance owns the payment, invoice, allocation facts, request fingerprint equality, and persistence. The test uses the already-approved loopback scratch name `SCRIPE_SHARED_SF_API_20261014_TEST`; no production or shared-development database is targeted. No schema/migration, Party source, or production code changed in this stage.

| Measure | Result |
|---|---|
| PostgreSQL test implementation | Added same-payload and changed-payload two-context race assertions plus persisted balance/receipt checks and cleanup. |
| Test project compilation | PASS as part of Finance command-handler test run. |
| Finance command-handler tests | **13 passed, 0 failed, 0 skipped** |
| New allocation PostgreSQL assertions | NOT_RUN; no PG result claimed. |
| Overall DoD | **2/37 — 5%**, unchanged. |

## Test behavior

`SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` adds `AllocatePayment_ConcurrentSameKeyRecoversMatchingWinnerAndConflictsOnChangedPayload`.

- Two separate Finance contexts read the same payment/invoice and synchronize at `SaveChangesAsync`.
- For an identical key and amount, both handler calls must succeed, exactly one must be marked as replay, exactly one allocation must persist, and the payment/invoice balances must change once.
- For an identical key with different amounts, one call must succeed and the other must return `OperationConflict`; one allocation persists and both balances must equal the winning allocation.
- Synthetic invoice/payment/allocation rows are removed in `finally`, in dependency order.

The earlier Finance PostgreSQL test attempt used the approved database name and matched the existing payment acceptance assembly, but VSTest aborted after 90 seconds without running assertions. That attempt preceded this new allocation test. Because the same testhost startup limitation remains and conditions did not change, the new provider test was not retried. The test source compiled, but PostgreSQL execution is still required before acceptance.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

```text
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -c Debug --filter FullyQualifiedName~FinanceCommandHandlersTests --logger 'console;verbosity=minimal'
Exit 0; 13 passed, 0 failed, 0 skipped. The test project, including the new PostgreSQL test source, compiled. The PostgreSQL fact was not selected by this filter and was not executed.
```

Evidence: `05_EVIDENCE/stage26-finance-allocation-postgres-acceptance.log`. Existing dependency vulnerability warnings and the Finance PostgreSQL test nullable warning remain; this stage did not change dependencies.

## Acceptance status and next action

`FIN-02` and `IDEM-03` remain PARTIAL. Do not count this test as provider evidence until its two-context assertions execute against PostgreSQL with inspectable results. Next run this single integration test when the testhost lane is available. SQL Server and Oracle remain unverified for this race.
