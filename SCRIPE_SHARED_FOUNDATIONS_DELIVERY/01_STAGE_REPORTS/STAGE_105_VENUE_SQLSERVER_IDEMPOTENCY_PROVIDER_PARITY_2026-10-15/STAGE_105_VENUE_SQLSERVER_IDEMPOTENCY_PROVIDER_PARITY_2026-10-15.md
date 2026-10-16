# Stage 105 — Venue booking idempotency on SQL Server LocalDB

**State:** New guarded SQL Server acceptance fact passes; full Venue suite passes on PostgreSQL and SQL Server.

**Change:** Added `VenueSqlServerAcceptanceTests.Create_draft_same_key_concurrency_and_payload_conflict_are_atomic`. It uses Venue's SQL Server context, current module migrations, the production booking draft handler, repositories, unit of work, and durable booking idempotency receipt. Two independent contexts submit the same key/payload concurrently; the test checks they return the same reservation, persist one reservation/status history/receipt, and reject reuse of that key with a changed quantity. Generated rows are removed in `finally`.

The LocalDB guard requires `(localdb)`, integrated security, and the exact disposable database `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST`. The existing PostgreSQL suite uses its exact loopback scratch target `SCRIPE_SHARED_SF_VENUE_TEST`. No production code, Party source, migration, dependency, or API contract changed.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; Windows, .NET 10.0.12.

| Command | Result |
|---|---|
| Focused `dotnet test` filtered to `VenueSqlServerAcceptanceTests` | Exit 0; 1 passed, 0 failed, 0 skipped. |
| Full `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` with PostgreSQL and SQL Server opt-ins | Exit 0; 523 passed, 0 failed, 0 skipped. |

**Limits:** This adds current SQL Server evidence for booking draft idempotency races and payload conflicts, not every Venue receipt/rollback/audit path. Venue's SQL Server check-in/audit and Oracle runtime remain open. `VEN-01`, `DB-SS`, and `DB-PG` remain PARTIAL; strict DoD remains **2/37 (5%)**.

Docker and Redis were not used.
