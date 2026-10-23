# Stage 103 — Entitlements Paymob concurrent retry claim on PostgreSQL

**State:** The guarded PostgreSQL concurrent-claim acceptance fact and the full Entitlements suite pass on current source.

**Scope:** Verify Stage 93's conditional retry claim against PostgreSQL with two independent `PostgreSqlEntitlementsDbContext` instances racing to claim one failed Paymob event. The assertion requires one winner and checks the durable row is `Processing`, the attempt count increments once, and safe metadata is updated.

**Execution safety:** The connection was read from API development settings only inside the process, checked for loopback, and changed to the exact test-approved disposable database `SCRIPE_SHARED_SF_API_TEST`. The test applies Entitlements migrations, creates one synthetic Paymob event, and deletes that generated row in `finally`. No Party source, dedicated Party database, or credentials were accessed or emitted.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; Windows, .NET 10.0.12.

| Command | Result |
|---|---|
| `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --filter 'FullyQualifiedName~EntitlementsWebhookPostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` | Exit 0; 1 passed, 0 failed, 0 skipped. PostgreSQL concurrent database winner assertion ran. |
| `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 359 passed, 0 failed, 0 skipped. Includes the guarded PostgreSQL fact. |

The earlier Stage 93 restricted-runner testhost timeout is superseded for this fact by the successful approved local-runner execution. No source defect was discovered by this run.

**Evidence level:** E3 for the Paymob retry-claim database race on PostgreSQL. This test does not exercise Stripe's repository concurrency on PostgreSQL, webhook payment side effects through the API host, SQL Server or Oracle, or external gateway exactly-once effects. `IDEM-03`, `DB-PG`, and overall DoD remain PARTIAL; strict DoD stays **2/37 (5%)**.

Docker and Redis were not used.
