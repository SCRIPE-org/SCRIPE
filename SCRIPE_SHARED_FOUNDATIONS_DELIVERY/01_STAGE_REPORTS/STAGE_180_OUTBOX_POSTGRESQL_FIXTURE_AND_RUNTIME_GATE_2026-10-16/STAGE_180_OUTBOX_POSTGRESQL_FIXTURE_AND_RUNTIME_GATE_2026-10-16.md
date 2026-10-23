# Stage 180 — Outbox PostgreSQL fixture and runtime gate

**Date:** 2026-10-16  
**Status:** PARTIAL — Core ownership is corrected and database-independent suites pass. PostgreSQL Venue delivery remains unverified because the API integration host fails while migrating the scratch schema, before the test method executes.

## Changes carried forward and added

Stage 179 corrected the default outbox/inbox migration ownership to match generated migration metadata. The implementation and PostgreSQL acceptance helper use the existing provider-aware OutboxTableInitializer for contexts that do not opt into EF migration ownership.

This stage corrected the PostgreSQL integration fixture to create each module schema and set each context's PostgreSQL SearchPath to its module schema before migration. The standalone Venue context uses the same Venue schema/search path. This is test infrastructure only; PartyKernel source was not edited, though its context registration in the shared API test fixture now uses the PartyKernel schema.

The English and Arabic Outbox portal pages describe current behavior, and ADR-009 records table provisioning ownership.

## Verification

| Check | Command / target | Result |
|---|---|---|
| Focused Core initializer tests | dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~OutboxTableInitializerTests" | PASS, 2/2; exit 0. |
| Full Core application tests | dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-build --no-restore | PASS, 355/355; exit 0; 6 seconds. |
| API unit suite | dotnet test tests/API.UnitTests/API.UnitTests.csproj -c Release --no-build --no-restore | PASS, 228/228; exit 0; 228 ms. |
| Venue PostgreSQL integration | dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once" | FAIL before test method, 0 passed / 1 failed, exit 1. The API fixture fails while applying a migration because relation inbox_messages already exists. No audit/outbox assertions ran. |
| SCRIPE CLI reset/migrate/seed | node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js db reset --module Identity --env development --confirm, the CLI design-time environment resolved from API .env.development after the unprefixed override was ignored; loopback target SCRIPE_SHARED | Identity reset and migration reported complete; the seed phase failed because PermissionSeeder could not find identity.permissions; overall exit 1. The owner authorized local disposable SCRIPE_SHARED. That database was dropped and may now contain only a partial Identity migration state; no production database was selected. |

The .NET test builds compiled the modified Core, API, and API integration-test projects. A routing correction is recorded here because the CLI's design-time factory honors SCRIPE_-prefixed environment variables; the unprefixed variables used for that CLI invocation did not override .env.development. Output included the .NET 11 preview SDK notice, existing package vulnerability advisories, and existing EF raw-SQL analyzer warnings. No dependency or package file changed.

## Database and isolation notes

The PostgreSQL integration test itself was supplied only the guarded loopback targets SCRIPE_SHARED_SF_API_TEST and SCRIPE_SHARED_SF_VENUE_TEST. Its API fixture failed during migration on a duplicate inbox_messages relation, before the Venue test method ran.

A separate SCRIPE CLI reset command was intended for the API scratch database, but its process override was unprefixed. IdentityDbContextFactory loads API .env.development and applies only SCRIPE_-prefixed process overrides, so the CLI used the configured loopback database SCRIPE_SHARED instead of SCRIPE_SHARED_SF_API_TEST. The configured database name and loopback status were verified without displaying credentials. The owner had explicitly authorized reset/migration/seed operations on local disposable SCRIPE_SHARED, so this remained within the authorized target scope and did not select production. The CLI reported that Identity reset and migration completed, then its seeder failed because identity.permissions was absent. The command dropped SCRIPE_SHARED; the database may now be left with only a partial Identity migration state. No further database changes were made.

The separate Venue target SCRIPE_SHARED_SF_VENUE_TEST was not reached by the test method, so this stage claims no Venue database mutation or result. No Party source or active Party workspace was changed.
 
## Acceptance status

Strict DoD remains **2/37 (5%)**. No gate is promoted. PostgreSQL outbox provisioning and Venue audit redelivery remain UNVERIFIED after the code change. SQL Server and Oracle runtime parity for this change remain NOT_RUN. The immediate test blocker is duplicate inbox_messages during API scratch migration; the CLI seeder also fails on missing identity.permissions. Do not repeat these commands under unchanged schema conditions.

Stage 177's earlier PostgreSQL central-audit duplicate-event fact remains historical evidence for that exact path only; it does not verify Venue delivery, the changed initializer, or all providers. Overall delivery is incomplete and not enterprise-ready.

## DoD snapshot

| Measure | Status |
|---|---:|
| Verified acceptance gates | 2/37 — 5% |
| Newly promoted gates in this stage | 0 |
| PostgreSQL Venue behavior after change | UNVERIFIED |
| SQL Server / Oracle runtime for this change | NOT_RUN |

