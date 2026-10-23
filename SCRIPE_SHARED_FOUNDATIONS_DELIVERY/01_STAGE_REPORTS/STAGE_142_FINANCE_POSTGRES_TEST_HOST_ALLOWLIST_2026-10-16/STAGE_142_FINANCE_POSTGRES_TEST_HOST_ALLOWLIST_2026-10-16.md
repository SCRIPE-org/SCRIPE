# STAGE 142 — Finance PostgreSQL Test-Host Allowlist

**State:** PARTIAL — test fixture compiles; runtime acceptance did not reach test discovery.

**Actual stage scope:** Enable Finance's existing PostgreSQL acceptance facts to use the owner-approved non-loopback development host without weakening the disposable-database guard, then attempt one focused existing cancellation/retry test.

**Decisions and ownership:** The Finance fixture remains loopback-only by default. A non-loopback host is accepted only when the same process explicitly sets `SCRIPE_FINANCE_POSTGRESQL_APPROVED_TEST_HOST` to the connection's exact host. The database must equal `SCRIPE_SHARED_SF_API_TEST`; the previous broad `SCRIPE_SHARED_SF_API_*_TEST` match is removed. This is test-only configuration; no production code, Party source, migrations, or database was changed.

**Files and real code changes:** `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` adds the exact database and host-variable constants, mirrors Venue's opt-in allowlist checks, and reuses the connection variable in the test skip attribute.

**Before → after behavior:** Before, Finance PostgreSQL tests refused every non-loopback host and accepted any database matching a broad API scratch-name pattern. After, loopback still works without extra configuration; an explicitly allowlisted host is permitted only for the single approved Finance API scratch database.

**Production adopter / module impact:** No runtime adopter change. This enables only Finance's existing PostgreSQL test fixtures, including handler-level Inbox/Outbox, idempotency, and cancellation acceptance.

**Security, architecture and Party compatibility:** No secrets were printed or persisted. The effective provider was identified as PostgreSQL and the configured source database label was `SCRIPE_SHARED`; the test destination is independently pinned to `SCRIPE_SHARED_SF_API_TEST`. No database connection, migration, seed, query, or mutation occurred during this stage. No Party source or database was accessed.

**PostgreSQL evidence:** The focused fact `Outbox_processor_propagates_requested_cancellation_without_consuming_retry` was not executed. Initial in-memory connection parsing was rejected before launching `dotnet test`; a later safe shape check confirmed a PostgreSQL host/database field and the configured source name, but the test was not relaunched because the project testhost was demonstrably failing before discovery. No PostgreSQL assertion is claimed.

**Other provider status:** SQL Server / Oracle unchanged; not run in this stage.

**Build and test evidence:** From `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, command `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~FinanceUnitOfWorkTests' --logger 'console;verbosity=minimal'` (with process-local `DOTNET_CLI_TELEMETRY_OPTOUT=1` and `DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1`) compiled the test assembly and dependencies, then exited **1**. VSTest could not connect to testhost after 90 seconds; no tests were discovered or run. The reported testhost process had exited when checked. The same filter was rebuilt and attempted through the installed stable SDK using `dotnet exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll test ...`; it also exited 1 after the same 90-second handshake failure, and its testhost exited. Installed SDK/runtime inspection confirmed .NET 10.0.400 and 11.0.100-rc.2 are available, so SDK selection does not resolve the runner failure. Output included the existing `System.Security.Cryptography.Pkcs` 9.0.11 NU1902/NU1903 advisories. These are build-only results, not passing unit tests.

**Known problems and unverified claims:** The same testhost handshake failure has now appeared in Finance and Venue projects. Do not rerun unchanged VSTest paths or increase timeouts; earlier Venue attempts already waited longer. The Finance PostgreSQL fixture's allowlist behavior is compile-verified but not runtime-verified. PostgreSQL application-level evidence from earlier stages remains historical and does not close current Venue/Finance gates.

**Acceptance IDs closed / still open:** No acceptance gate closed. `IDEM-05`, `REL-01`, `DB-PG`, and `FINAL-01` remain partial or blocked as already recorded in the living ledger.

**Next stage dependencies and concrete owner actions:** Continue independent implementation and verification. For Finance live PostgreSQL acceptance, provide a working local .NET/VSTest testhost execution path; then set the approved scratch connection and exact host opt-in in that process and run the focused fact. Do not use `SCRIPE_SHARED` as a test target.
