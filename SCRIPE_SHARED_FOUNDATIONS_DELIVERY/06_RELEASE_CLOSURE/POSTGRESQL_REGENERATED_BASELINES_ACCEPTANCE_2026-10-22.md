# PostgreSQL Regenerated Baselines — Acceptance Milestone (2026-10-22)

## Result

The owner-authorized clean `Initial` baselines for Finance, Venue, CatalogPricing and OrganizationCore were applied through the official SCRIPE CLI to four explicitly named disposable loopback PostgreSQL databases. Current-source Release acceptance now passes for the four providers' selected persistence scenarios. This does not certify every module, every security combination, SQL Server/Oracle runtime, or the enterprise-wide goal.

## Scratch database reset and migration apply

Initial migration apply on the old scratch schemas failed before tests because those databases retained relations from removed migration history. The SCRIPE `db reset` command rolls migration history back and reapplies migrations; it does not remove orphaned tables outside EF history. Before recreating any database, a process-only preflight verified: the source configuration selected PostgreSQL on loopback with `SCRIPE_SHARED` as its configured database; targets were exact allowlisted test names; the current database role could create/drop the targets and owned existing targets; and there were zero active sessions on them. Only the test-only databases below were dropped and recreated. `SCRIPE_SHARED` was not targeted.

| Module | Disposable database | SCRIPE-generated migration | Apply command result |
|---|---|---|---|
| Finance | `SCRIPE_SHARED_SF_API_TEST` | `20261022190350_Initial` | `node ..\SCRIPE-Dev-Tools\scripe.js db update -m Finance -p PostgreSql -e development --no-build --show-errors` — exit 0 |
| Venue | `SCRIPE_SHARED_SF_VENUE_TEST` | `20261022190535_Initial` | `node ..\SCRIPE-Dev-Tools\scripe.js db update -m Venue -p PostgreSql -e development --no-build --show-errors` — exit 0 |
| CatalogPricing | `SCRIPE_SHARED_SF_CATALOG_TEST` | `20261022190242_Initial` | `node ..\SCRIPE-Dev-Tools\scripe.js db update -m CatalogPricing -p PostgreSql -e development --no-build --show-errors` — exit 0 |
| OrganizationCore | `SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST` | `20261022190500_Initial` | `node ..\SCRIPE-Dev-Tools\scripe.js db update -m OrganizationCore -p PostgreSql -e development --no-build --show-errors` — exit 0 |

Database lifecycle recreation used the PostgreSQL provider's Npgsql connection in an in-memory PowerShell process because the SCRIPE migration reset command cannot clean objects lacking migration history. No business-table DDL/data SQL was executed; schema creation and migration application used EF through SCRIPE CLI. Connection values and credentials were neither printed nor written to a file. The databases are dedicated disposable test targets; this operation did not target the configured shared development database.

## Current-source test results

All commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` under .NET 10 Release. The connection string was loaded in memory from `.env.development`, verified as loopback/PostgreSQL/`SCRIPE_SHARED`, and altered only for the test process to the approved database in the row. No test logs or credentials were persisted.

| Module / case | Exact command | Result |
|---|---|---|
| Finance persistence/idempotency | `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` | **18 passed, 0 failed, 0 skipped; exit 0.** Built current Release test project. |
| Venue PostgreSQL acceptance | `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~VenuePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` | **14 passed, 0 failed, 0 skipped; exit 0.** Includes audit/outbox transaction and rollback assertions. |
| Venue reschedule/receipt | `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~VenuePostgreSqlReservationChangeAcceptanceTests' --logger 'console;verbosity=minimal'` | **1 passed, 0 failed, 0 skipped; exit 0.** Uses current Release test assembly. |
| CatalogPricing PostgreSQL acceptance | `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~CatalogPricingPostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` | **4 passed, 0 failed, 2 skipped; exit 0.** Both skips are SQL Server-specific opt-in tests. |
| OrganizationCore PostgreSQL acceptance | `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` | **8 passed, 0 failed, 0 skipped; exit 0.** Exercises branch search, fuzzy candidate scoping, query/index behavior, and audit retry facts in this class. |
| OrganizationCore API HTTP search/security | `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'` | **4 passed, 0 failed, 0 skipped; exit 0; duration 2m52s.** Uses real API host/registered lookup and PostgreSQL repositories. Covers tenant hierarchy before count/results, Arabic normalization and fuzzy match, capped 500-candidate signal, FLS-hidden email non-disclosure, and platform-operator authorization plus bounded legacy backfill. API fixture applied its participating module migrations through EF to the approved API scratch. |
| Core entity lookup registry | `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~EntityLookupRegistryTests' --logger 'console;verbosity=minimal'` | **41 passed, 0 failed, 0 skipped; exit 0.** Unit tests only; no database provider behavior. |

### Venue test-isolation correction

The first clean-schema run of Venue's 14-case class produced **11 passed / 3 failed**. The failing tests queried every `EntityChangeAuditCommittedEvent` row in a shared outbox table, while xUnit facts use distinct random entities and may execute concurrently. Counts therefore included unrelated facts' rows; the failure did not establish duplicate production effects. The test assertions were corrected to filter the serialized audit `entityId` for their own synthetic entity. The rollback test also asserts no committed audit row for its rolled-back entity. Rebuilt current Release Venue tests then passed **14/14**, and the separate reschedule test passed **1/1**. The source change is test-only at `tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`.

## Backend build and static/provider checks

| Check | Exact command | Result |
|---|---|---|
| Full backend Release build | `dotnet build SCRIPE-Backend.slnx -c Release --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false -v:minimal` | **Exit 0; 54 warnings, 0 errors; 6:49.96.** Includes all solution test projects. Warnings include eight Identity GuardianTriggerSeeder `EF1002` warnings, one API integration-test `EF1002`, and test-project NuGet advisories for `System.Security.Cryptography.Pkcs` / `.Xml` 10.0.12. No warning was suppressed or gate weakened. |
| PostgreSQL model/snapshot drift | `node SCRIPE-Dev-Tools/scripe.js db diff -p PostgreSql` | Exit 0; 17/17 modules in sync, zero reported drift. |
| SQL Server model/snapshot drift | `node SCRIPE-Dev-Tools/scripe.js db diff -p SqlServer` | Exit 0; 17/17 modules in sync, zero reported drift. Static/source check only. |
| Oracle model/snapshot drift | `node SCRIPE-Dev-Tools/scripe.js db diff -p Oracle` | Exit 0; 17/17 modules in sync, zero reported drift. Static/source check only. |

## Remaining acceptance limits

- Only Finance, Venue, CatalogPricing and OrganizationCore have current-source PostgreSQL persistence suites recorded in this milestone. Other module migrations were generated and statically diff-checked but were not runtime-applied here.
- The HTTP class is a bounded current OrganizationCore path, not the complete tenant/PBAC/FLS matrix across modules or permission transitions.
- PostgreSQL runtime version was not emitted by these current commands. Do not attach the earlier historical PostgreSQL 18.6 claim to this milestone.
- SQL Server and Oracle are **NOT_RUNTIME_VERIFIED** by this milestone; no three-provider runtime claim is made. Docker/Redis runtime, whole-worktree Git provenance, Party-owner adoption, full frontend current-state regression, and broader permission/FLS matrices remain outside these results.
- Historical strict DoD remains **2/37**, unchanged. These test counts are scenario-specific and are not an overall completion percentage.
