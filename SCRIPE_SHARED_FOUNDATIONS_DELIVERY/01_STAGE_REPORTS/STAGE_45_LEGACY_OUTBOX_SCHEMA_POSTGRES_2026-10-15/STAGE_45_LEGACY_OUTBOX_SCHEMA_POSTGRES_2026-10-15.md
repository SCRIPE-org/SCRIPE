# Stage 45 — Legacy outbox schema preservation on PostgreSQL

**Date:** 2026-10-15  
**Status:** COMPLETE for the bounded legacy-layout migration regression  
**Scope:** Preserve pending outbox/inbox records when the initializer encounters the known quoted PascalCase PostgreSQL schema.

| Measure | Result |
|---|---|
| Code change | Added a focused PostgreSQL regression in `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` for legacy table/column renames and preservation of pending-message values. |
| Compilation evidence | The test source compiled in the preceding focused build; no new build was run for this checkpoint. |
| PostgreSQL | PostgreSQL 18.6, using the existing dedicated local `SCRIPE_SHARED_SF_API_20261014_TEST` database. The shared `SCRIPE_SHARED` database and Party databases were not used. |
| Test execution | `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore --filter FullyQualifiedName~Outbox_initializer_renames_legacy_schema_and_preserves_pending_messages --logger "console;verbosity=normal"`; workdir `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; process-only connection override derived privately from local development configuration and changed only the database name. |
| Test result | Exit **0**; **1/1 passed**, 0 failed, 0 skipped. It verified the pending legacy message type, payload and retry count after the production initializer renamed legacy tables/columns. |
| Earlier attempt | A scratch-cluster attempt produced no test result and was interrupted; its cause was not established. Its goal-owned data directory was removed after the server process/listener were confirmed absent. The successful run above used the normal local PostgreSQL server and dedicated test database. |
| DoD | Unchanged at **2/37 (5%)**. Docker and Redis remain deferred by owner instruction. |

The test creates a per-test schema, inserts a pending legacy message, invokes the production initializer and reads it through EF Core. Its `finally` path drops the per-test schema. This verifies only bounded schema compatibility; it does not establish multi-worker delivery, poison-message handling, inbox deduplication or exactly-once semantics.

The existing backend/frontend idempotency and Axios acceptance table remains in `00_PROGRESS_DASHBOARD.md`: selected backend durable receipts and frontend explicit-key retry preservation have evidence, but universal caller lifecycle, complete durable atomicity, provider parity and a comparative claim that Axios is “best” are not established. Axios remains the project's selected shared transport. Strict DoD stays 2/37.

Implementation and assertion source: `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`. Results are recorded here without raw console logs, per owner instruction.
