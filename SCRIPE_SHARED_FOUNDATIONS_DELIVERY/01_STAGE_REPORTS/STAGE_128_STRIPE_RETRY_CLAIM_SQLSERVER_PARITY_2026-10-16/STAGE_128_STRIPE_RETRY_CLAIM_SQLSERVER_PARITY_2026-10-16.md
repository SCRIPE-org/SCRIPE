# Stage 128 — Stripe retry-claim SQL Server parity

**Date:** 2026-10-16  
**State:** PASS for the Stripe conditional retry claim on SQL Server LocalDB and PostgreSQL; broader webhook and provider acceptance remain partial.  
**Strict DoD:** 2/37 (5%); no gate closed.

## Scope

Added `StripeRetryClaim_ConcurrentDeliveriesHaveOneDatabaseWinner` to the existing Entitlements SQL Server LocalDB acceptance fixture. Two independent SQL Server contexts race the production `StripeEventLogRepository.TryClaimForRetryAsync` method against one synthetic failed Stripe event. The assertion requires one winner, persisted `Processing`, a single attempt increment, and metadata written by one of the competing claimants. Cleanup runs in `finally`.

The implementation uses the existing module repository and provider contexts; no production code, schema, migration source, Party code, dependency, or development database changed. PostgreSQL and SQL Server test connections targeted only the explicitly guarded scratch databases `SCRIPE_SHARED_SF_API_TEST` and `SCRIPE_SHARED_SF_ENTITLEMENTS_SQLSERVER_TEST`. PostgreSQL configuration was parsed in memory and catalog-swapped after loopback/provider checks; SQL Server used LocalDB integrated security. The configured `SCRIPE_SHARED` catalog was not contacted.

## Verification

- Focused SQL Server test: `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~EntitlementsWebhookSqlServerAcceptanceTests.StripeRetryClaim_ConcurrentDeliveriesHaveOneDatabaseWinner' --logger 'console;verbosity=minimal'`. Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. Exit **0**, **1 passed, 0 failed, 0 skipped**, 14 seconds. The test project compiled successfully; existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 were emitted.
- Full Entitlements Release suite with PostgreSQL and SQL Server acceptance enabled: `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj --configuration Release --no-restore --no-build --logger 'console;verbosity=minimal'`. Exit **0**, **362 passed, 0 failed, 0 skipped**, 22 seconds. The suite includes both provider-specific Paymob and Stripe concurrency facts.

Evidence grade is E3 for these repository claim races against PostgreSQL and SQL Server LocalDB, and E2 for the full project regression run. No database engine version was emitted.

## Remaining scope

Oracle Stripe retry behavior remains NOT_RUN. This stage verifies the conditional repository claim under two relational providers, but does not prove webhook handler response replay, downstream side-effect transaction atomicity, multi-host coordination, or all retry/recovery states. Those do not become accepted merely because the claim race is shared. Strict DoD remains **2/37 (5%)** and no enterprise-readiness claim is made.
