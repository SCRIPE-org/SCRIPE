# Stage 27 — Finance Outbox Receiver Redelivery

**State:** PARTIAL — added a real PostgreSQL acceptance test for duplicate delivery to a consequential Finance receiver. The test project compiles; the PostgreSQL assertions have not run.

**Actual stage scope:** Verify at-least-once redelivery of the Venue reservation commercial-snapshot event does not create duplicate Finance receivables or lines.

**Decisions and ownership:** Finance owns receivable materialization and its dedup semantics. `MaterializeReservationReceivableHandler` already checks the tenant/reservation invoice key and verifies that an existing invoice matches the immutable snapshot before treating a replay as a no-op. The PostgreSQL test now races two deliveries through separate Finance contexts, expects the losing save to hit the database uniqueness constraint, then performs a fresh delivery and verifies one invoice and line set. No generic inbox framework or cross-module persistence coupling was introduced; this test checks the real receiver's existing business-key deduplication. Party and production code were not changed.

| Measure | Result |
|---|---|
| PostgreSQL redelivery test | Added; two same-event handlers race through separate Finance contexts, then a fresh redelivery checks one invoice and one line set. |
| Full Finance test project | **17 passed, 0 failed, 3 PostgreSQL facts skipped** without the opt-in connection variable. |
| PostgreSQL assertions | NOT_RUN; the acceptance facts were skipped in this run. |
| Overall DoD | **2/37 — 5%**, unchanged. |

## Files and behavior

`SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` adds `MaterializeReceivable_DuplicateOutboxDeliveryCreatesOneInvoiceAndLineSet`. Two contexts cross a save barrier after both observe no invoice, forcing the database uniqueness constraint to arbitrate the race. The losing delivery must fail so the outbox can retry; a fresh context then observes the committed invoice, verifies snapshot ownership fields, and returns without another snapshot read or financial write. Final assertions verify one durable invoice and one line. Cleanup deletes only the synthetic invoice lines and invoice by the unique synthetic tenant/reservation identifiers.

If run against PostgreSQL, this is receiver-level concurrent duplicate and redelivery acceptance, not a test of `OutboxProcessorJob` crash-after-publish-before-mark behavior, RabbitMQ redelivery, concurrent workers, or an InboxMessage claim. The InboxMessage table remains unused. Existing event processing remains at-least-once; the business receiver's natural idempotency is the mechanism exercised here.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

```text
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -c Debug --logger 'console;verbosity=minimal'
Exit 0; 17 passed, 0 failed, 3 skipped, total 20. The skipped tests were the Finance PostgreSQL allocation, duplicate-receivable, and payment acceptance facts because SCRIPE_API_TEST_POSTGRESQL was not set in this non-provider run. The test project, including the new acceptance source, compiled.
```

The build emitted NU1902/NU1903 warnings for `System.Security.Cryptography.Pkcs` 9.0.11 and CS8602 at line 527 in the Finance PostgreSQL acceptance file. Evidence: `05_EVIDENCE/stage27-finance-outbox-receiver-redelivery.log`.

A prior Finance PostgreSQL attempt with the approved scratch target was aborted after VSTest failed to connect to its testhost for 90 seconds. The new concurrent test has not been retried under that unchanged testhost condition; no PostgreSQL behavior is claimed.

The Finance suite was rerun after strengthening the test to include concurrent deliveries:

```text
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -c Debug --logger 'console;verbosity=minimal'
Exit 0; 17 passed, 0 failed, 3 skipped, total 20. All three PostgreSQL acceptance facts, including the concurrent receiver test, skipped because SCRIPE_API_TEST_POSTGRESQL was not set. The modified acceptance test compiles; PostgreSQL assertions remain NOT_RUN.
```

## Acceptance status and next action

`REL-01` remains BLOCKED for provider/runtime evidence. Run the Finance PostgreSQL allocation and redelivery tests in an inspectable testhost lane, then cover the outbox processor's crash-after-publish-before-mark and concurrent-worker behavior if that delivery topology is enabled. Until then, keep the delivery guarantee at-least-once and do not claim exactly-once or InboxMessage dedup.

## Latest PostgreSQL environment check

The API `.env.development` selects PostgreSQL at loopback port 5432 and the configured base database `SCRIPE_SHARED`. A read-only connection probe failed with connection refused before any query or mutation. Windows reported service `postgresql-x64-18` as **Stopped** (`Automatic` start) and no listener on 5432 or 55432. A start attempt did not open the service through the available PowerShell execution context; no service configuration or database was changed. Exact owner-side action: run `Start-Service -Name 'postgresql-x64-18'` in an elevated PowerShell session, then the approved scratch DB probe/tests can continue. No password or connection string was written to evidence.
