# Stage 99 — Venue current PostgreSQL acceptance suite

**State:** Current Venue Release test project passes with its guarded PostgreSQL acceptance facts enabled.

**Purpose:** Re-execute the Venue transaction, receipt, idempotency, and audit coverage against current source after Core Outbox scope changes. The suite has no SQL Server LocalDB acceptance class, so this stage makes no Venue SQL Server claim.

**Execution safety:** The launcher read the API PostgreSQL configuration in process, required a loopback host, and redirected the database to the suite's exact approved disposable name `SCRIPE_SHARED_SF_VENUE_TEST`. Credentials and connection values were not printed or persisted. Existing tests applied the Venue migrations and used their own generated synthetic fixtures and transaction cleanup. Party databases and source were not used.

**Command:**

```powershell
dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
Result: **exit 0; 522 passed, 0 failed, 0 skipped, 522 total; 3 seconds.**

**Evidence level:** E3 for the test-covered Venue behavior on PostgreSQL. Server version was not queried in this run.

**Limits:** This confirms current test coverage for selected Venue flows, not every mutation's quota/audit/outbox atomicity, physical crash recovery, SQL Server/Oracle provider behavior, or Party compatibility. `VEN-01`, `DB-PG`, and overall DoD remain PARTIAL; no gate is promoted to PASS by a suite rerun. Strict DoD remains **2/37 (5%)**.

Docker and Redis were not used.
