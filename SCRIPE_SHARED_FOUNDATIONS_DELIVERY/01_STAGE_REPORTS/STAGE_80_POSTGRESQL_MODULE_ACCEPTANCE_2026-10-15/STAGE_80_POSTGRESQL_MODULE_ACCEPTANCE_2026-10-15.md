# Stage 80 — PostgreSQL module acceptance

**Date:** 2026-10-15  
**State:** PASS for the listed isolated PostgreSQL suites; SQL Server and Oracle remain separate provider gates.  
**Overall strict DoD:** 2/37 (5%), unchanged.

| Area | Executed result | Provider evidence |
|---|---:|---|
| Finance | ✅ 41 passed, 0 failed, 3 skipped; total 44 | PostgreSQL acceptance facts ran; three SQL Server-only facts skipped. |
| OrganizationCore search | ✅ 6 passed, 0 failed, 0 skipped | The six existing PostgreSQL acceptance facts ran against their exact guarded scratch DB. |
| Venue | ✅ 522 passed, 0 failed, 0 skipped | PostgreSQL acceptance facts enabled; full project passed. |
| CatalogPricing | ✅ 118 passed, 0 failed, 0 skipped | PostgreSQL acceptance fact enabled; full project passed. |
| API committed audit/outbox | ✅ 2 passed, 0 failed, 0 skipped | Focused real PostgreSQL API integration facts passed. |
| SQL Server | ⚠️ Not verified by these runs | Finance's three SQL Server facts skipped; OrgCore SQL Server was excluded from the corrected PG-only run. Existing Stage 67/70/72/73 reports remain the bounded SQL Server evidence. |
| Oracle | ⛔ Not verified | Existing Stage 68 records its guarded test and blocked listener start; no listener/service operation was repeated. |
| Docker / Redis | ⏭ Deferred by owner direction | Not used. |

## Target safety and method

The tests read `Database__Provider` and `Database__ConnectionString` from `SCRIPE-Backend/src/Host/API/.env.development` only inside the test-launching PowerShell process. The configured provider parsed as PostgreSQL. Its configured database name was replaced before launching tests with only these scratch names: `SCRIPE_SHARED_SF_API_TEST`, `SCRIPE_SHARED_SF_ORGCORE_TEST`, `SCRIPE_SHARED_SF_VENUE_TEST`, and `SCRIPE_SHARED_SF_CATALOG_TEST`. The original `SCRIPE_SHARED` database name was not passed to a test process. No connection value or host value is included in this report.

The configured connection endpoint was not loopback. The owner explicitly authorized use of the development server and scratch database names; the test suites additionally enforce their individual approved names, and no suite ran against the configured shared database. The tests themselves applied module migrations and performed their established synthetic-fixture cleanup. No direct SQL client/CLI, Docker, Redis, production database, or manual database mutation was used. The PostgreSQL server version was not re-queried in this stage; prior Stage 65/67/69 evidence reports PostgreSQL 18.6 for its own runs and is not silently substituted for this run's version evidence.

## Commands and exact outcomes

Working directory: `D:\01_PROJECTS\SCRIPE`. Release, no build, serial VSTest. The connection variables were process-only overrides and their values were kept out of output.

| Test command | Exit | Output |
|---|---:|---|
| `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-build -m:1 --logger 'console;verbosity=minimal'` | 0 | 41 passed, 0 failed, 3 skipped, 44 total. The three skipped facts are SQL Server-specific. The opt-in PostgreSQL facts ran. |
| `dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build -m:1 --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` | 0 | 6 passed, 0 failed, 0 skipped, 6 total. |
| `dotnet test SCRIPE-Backend\tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-build -m:1 --logger 'console;verbosity=minimal'` | 0 | 522 passed, 0 failed, 0 skipped, 522 total. |
| `dotnet test SCRIPE-Backend\tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-build -m:1 --logger 'console;verbosity=minimal'` | 0 | 118 passed, 0 failed, 0 skipped, 118 total. |
| `dotnet test SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build -m:1 --filter 'FullyQualifiedName~CommittedEntityAuditPostgreSqlTests' --logger 'console;verbosity=minimal'` | 0 | 2 passed, 0 failed, 0 skipped, 2 total. |

The actual invocations were launched in one approved local-runner script that loaded the development setting privately, replaced database names, enabled the test-specific environment variables, redacted connection-like text, and executed each command. No logs or other evidence files were generated.

## Setup correction and excluded attempt

An initial batch passed `SCRIPE_SHARED_SF_API_TEST` to OrganizationCore. Its test guard requires the distinct `SCRIPE_SHARED_SF_ORGCORE_TEST` database, so six PostgreSQL facts failed their exact-name assertion before opening a database connection. The same unfiltered project invocation tried a SQL Server acceptance fact without `SCRIPE_ORGCORE_SQLSERVER_TEST`; it failed immediately with the missing opt-in message. The corrected run used the exact OrganizationCore name and a PostgreSQL-only test filter, and passed 6/6. These setup failures are not counted as provider behavior. One earlier PowerShell wrapper also swallowed its test output into an assignment; that run is excluded as evidence and was rerun with inspectable output.

## What this proves and what remains

This gives current E3 evidence for bounded Finance payment/outbox, OrganizationCore multilingual/fuzzy search and persistence, Venue lifecycle/receipt/audit, CatalogPricing idempotency, and API committed-audit delivery on the configured PostgreSQL server. It does not prove every business mutation, all transaction failure boundaries, or global exactly-once effects. It does not prove SQL Server/Oracle parity, and it does not run the whole API suite (Docker-dependent tests remain deferred).

The broad backend solution test is still not green for separate reasons documented in Stage 79: Docker/Testcontainers failures, two Party-owned authorization inventory gaps, and a controller module-label mismatch. Party source/tests/migrations/data remain untouched. No acceptance gate is promoted solely from these selected provider runs; strict DoD remains **2/37 (5%)**. Do not claim enterprise readiness.
