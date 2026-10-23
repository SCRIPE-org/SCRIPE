# Stage 104 — Entitlements webhook claim parity on SQL Server

**State:** Guarded SQL Server LocalDB concurrent-claim fact passes; the full Entitlements suite passes with PostgreSQL and SQL Server enabled.

**Change:** Added `EntitlementsWebhookSqlServerAcceptanceTests.PaymobRetryClaim_ConcurrentDeliveriesHaveOneDatabaseWinner`, mirroring the PostgreSQL fact against the existing Entitlements SQL Server provider, module-owned migrations, and repository. Two independent contexts race a conditional retry claim for one failed Paymob event. The test asserts exactly one winner and verifies the stored processing state, attempt count, and safe metadata. It removes only its generated event record.

The fixture checks for the exact disposable LocalDB target `SCRIPE_SHARED_SF_ENTITLEMENTS_SQLSERVER_TEST`, integrated security, and `(localdb)` before opening a connection. PostgreSQL uses the existing guarded loopback database `SCRIPE_SHARED_SF_API_TEST`. No production code or migrations changed; no Party source, tests, or database were touched.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; Windows, .NET 10.0.12.

| Command | Result |
|---|---|
| Focused `dotnet test` filtered to `EntitlementsWebhookSqlServerAcceptanceTests` | Exit 0; 1 passed, 0 failed, 0 skipped. |
| Full `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` with PostgreSQL and SQL Server opt-ins | Exit 0; 360 passed, 0 failed, 0 skipped. |

One initial build attempt failed because the new scratch-fact guard referenced a private constant; making the constant public fixed the test compilation. No database operation occurred in that failed build. The focused test and complete suite passed afterward.

**Limits:** Runtime evidence now covers the Paymob conditional claim on PostgreSQL and SQL Server LocalDB. Stripe's database race, Oracle runtime, end-to-end webhook side effects through the API host, and external gateway exactly-once behavior remain unverified. The related owner gates remain PARTIAL; strict DoD remains **2/37 (5%)**.

Docker and Redis were not used.
