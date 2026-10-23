# Stage 63 — Outbox poison-event behavior on PostgreSQL

**State:** COMPLETE for existing poison-event retry-limit behavior.  
**Date:** 2026-10-15  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Actual stage scope and ownership

Core Infrastructure owns generic outbox dispatch behavior; Finance's existing PostgreSQL test fixture provides a real non-Party module context. This stage verifies the current terminal retry-limit handling without introducing a new dead-letter subsystem or persistence layer.

## Files and behavior

- `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`: adds `Outbox_processor_quarantines_poison_event_and_delivers_later_valid_event`. It seeds one unresolvable event followed by a valid domain event, runs the actual processor against PostgreSQL, verifies the poison row reaches `RetryCount = 5` with a type-resolution error while the valid row is processed, then runs a second poll and verifies the valid event was delivered only once.
- Production code is unchanged in this stage; quarantine is the existing query behavior (`RetryCount < MaxRetries`) plus setting the terminal retry count for an unresolvable type.

## Verification evidence

Runs were from `D:\01_PROJECTS\SCRIPE`. The API development connection was parsed in-process, validated as loopback, and overridden to approved scratch database `SCRIPE_SHARED_SF_API_TEST`; no connection string was printed. The test creates and deletes only synthetic outbox rows. PostgreSQL server version was not independently queried in this stage.

| Check | Command/result | Evidence |
|---|---|---|
| Poison-event PostgreSQL regression | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Outbox_processor_quarantines_poison_event_and_delivers_later_valid_event' --logger 'console;verbosity=minimal'` | Exit 0; 1 passed, 0 failed, 0 skipped; 1 second. |
| Finance test-project build | `dotnet build SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -m:1` | Exit 0; 0 errors, 7 warnings. Warnings include existing package advisories and a nullable warning elsewhere in the test project. |
| Full Finance suite after the test addition | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 38 passed, 0 failed, 0 skipped; 2 seconds, PostgreSQL acceptance facts enabled. |

## Architecture and residual limits

No new abstraction, schema, background worker, or Party code was added. This test proves the existing max-retry exclusion and batch continuation for one Finance-backed PostgreSQL scenario. It does not establish a separately queryable dead-letter store, operator replay tooling, provider parity, physical crash recovery, Inbox deduplication, or multi-host worker safety. `REL-01` remains PARTIAL and `LOCK-01` remains BLOCKED. No strict DoD gate is promoted.

## Next dependency

Continue with review of current Inbox/outbox consumer adoption and cancellation/retry integration across existing module handlers. Keep claims limited to tested handlers and providers; do not build a general Inbox framework without a demonstrated adopter and approved ownership.
