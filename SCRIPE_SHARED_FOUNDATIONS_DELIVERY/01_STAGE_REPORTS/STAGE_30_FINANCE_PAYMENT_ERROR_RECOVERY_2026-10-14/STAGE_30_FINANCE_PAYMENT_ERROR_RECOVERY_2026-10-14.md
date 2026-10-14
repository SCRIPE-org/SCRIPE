# Stage 30 — Finance Payment and Allocation Failure Recovery

**State:** IMPLEMENTED AND UNIT-VERIFIED; real PostgreSQL concurrency remains NOT_RUN.

| Measure | Result |
|---|---|
| Payment recovery | Matching unique-key winner is replayed after clearing failed tracked payment state. |
| Allocation recovery | Concurrency winner, unique-key winner, and unclassified `DbUpdateException` paths clear failed tracked mutations; unclassified errors are rethrown. |
| Error classification and cancellation | Unit tests verify PostgreSQL unique SQLSTATE `23505` is classified as unique, foreign-key violation is not, unknown persistence errors propagate, and cancellation remains cancellation after tracker cleanup. Live provider behavior remains unverified. |
| Finance test project | **23 passed, 0 failed, 3 PostgreSQL facts skipped**. |
| PostgreSQL | NOT_RUN: local service is stopped and was not restarted. |
| Overall DoD | **2/37 — 5%**, unchanged. |

## Change

The payment handler's provider-confirmed unique-key recovery previously queried the winning payment and returned a replay without clearing the failed `RecordedPayment` insert from the Finance change tracker. It now clears that state before winner lookup. An unclassified `DbUpdateException` also clears pending tracked mutations and then rethrows unchanged, preserving the distinction between known unique collisions and other persistence failures.

Allocation's concurrency and known-unique recovery paths already clear state after Stage 29; this stage adds the same cleanup-and-rethrow behavior for unclassified `DbUpdateException`s. Both payment and allocation still resolve replays by comparing the complete semantic payload. No receipt framework, Core behavior, migration, Party source, or provider-specific SQL was added.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

```text
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -c Debug --logger 'console;verbosity=minimal'
Exit 0; 23 passed, 0 failed, 3 skipped, 26 total. The skipped facts were PostgreSQL allocation race, duplicate receivable delivery, and payment replay/concurrency because SCRIPE_API_TEST_POSTGRESQL was not set.
```

New unit tests exercise payment winner recovery, verify an unrelated `DbUpdateException` propagates after cleanup, pass synthetic PostgreSQL exception instances through the classifier to check unique versus foreign-key SQLSTATE behavior, and verify a canceled save remains canceled after cleanup. They do not prove PostgreSQL transaction rollback or two-context races. Existing warnings: NU1902/NU1903 for `System.Security.Cryptography.Pkcs` 9.0.11 and CS8602 at `FinancePostgreSqlAcceptanceTests.cs:527`. Exact results are in `05_EVIDENCE/stage30-finance-payment-error-recovery.log`.

## Acceptance status

FIN-02 remains PARTIAL. Payment and allocation failed-save tracker cleanup, cancellation passthrough, and SQLSTATE classification are unit-tested, but provider-confirmed winner recovery, actual PostgreSQL unique violations, database rollback, and two-context races still need runtime acceptance. No enterprise idempotency claim is supported by this stage alone.
