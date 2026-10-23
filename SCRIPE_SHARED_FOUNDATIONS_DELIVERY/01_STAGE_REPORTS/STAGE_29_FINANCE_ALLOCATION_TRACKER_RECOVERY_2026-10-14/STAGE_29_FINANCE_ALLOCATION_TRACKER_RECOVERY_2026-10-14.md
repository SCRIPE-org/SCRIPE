# Stage 29 — Finance Allocation Tracker Recovery

**State:** IMPLEMENTED AND UNIT-VERIFIED; PostgreSQL concurrency remains NOT_RUN.

| Measure | Result |
|---|---|
| Correctness change | Failed allocation saves now discard their pending Finance EF tracked state before replay lookup/return. |
| Handler coverage | Same-key winner replay and changed-payload conflict cases both verify cleanup is invoked. |
| Unit-of-work coverage | A Finance context with tracked allocation state is cleared by the new module-specific recovery operation. |
| Finance test project | **18 passed, 0 failed, 3 PostgreSQL facts skipped**. |
| PostgreSQL | NOT_RUN: PostgreSQL 18 service remains stopped and cannot be started from this execution context. |
| Overall DoD | **2/37 — 5%**, unchanged; durable allocation race/rollback acceptance remains open. |

## Change

`AllocatePaymentCommandHandler` already attempted to recover a committed same-key winner after `DbUpdateConcurrencyException` or a provider-confirmed unique violation. The catch paths previously queried the winner and returned without clearing the pending `PaymentAllocation` insert or the modified payment/invoice entries left in the scoped EF change tracker after the failed save. If the context were reused before disposal, a later save could retry stale financial mutations.

The handler now calls `IFinanceUnitOfWork.DiscardTrackedChangesAfterFailedSave()` before its winner query in both recovery paths. `FinanceUnitOfWork` implements this using its owned `FinanceDbContext.ChangeTracker.Clear()`. The recovery remains Finance-owned; no shared Core behavior or cross-module persistence access was added.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

```text
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -c Debug --logger 'console;verbosity=minimal'
Exit 0; 18 passed, 0 failed, 3 skipped, 21 total. The skipped tests are PostgreSQL allocation concurrency, duplicate receivable redelivery, and payment replay/concurrency acceptance because SCRIPE_API_TEST_POSTGRESQL was not set.
```

The existing handler theory verifies cleanup for both same-payload replay and changed-payload conflict after a simulated concurrency exception. `FinanceUnitOfWorkTests` tracks a `PaymentAllocation`, invokes cleanup, and verifies the real EF change tracker is empty; it configures the Npgsql provider but does not open a connection. Exact run summary is in `05_EVIDENCE/stage29-finance-allocation-tracker-recovery.log`.

Build warnings remain: NU1902/NU1903 for `System.Security.Cryptography.Pkcs` 9.0.11 and CS8602 in `FinancePostgreSqlAcceptanceTests.cs:527`. This run proves module unit behavior, not PostgreSQL transaction semantics or concurrent persistence.

## Acceptance status

FIN-02 remains PARTIAL. Same-key allocation winner recovery now also clears failed tracked state, but the two-context PostgreSQL allocation race, rollback behavior, and unrelated persistence-error propagation still need live-provider acceptance. Do not promote the Finance or global idempotency gates based on this unit run.
