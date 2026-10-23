# Stage 127 — Stripe PostgreSQL retry-claim concurrency

**Date:** 2026-10-16  
**State:** PASS for the focused PostgreSQL retry-claim race; the broader Entitlements and provider gates remain partial.  
**Strict DoD:** 2/37 (5%); no gate closed.

## Scope

Added `StripeRetryClaim_ConcurrentDeliveriesHaveOneDatabaseWinner` to the existing Entitlements PostgreSQL acceptance fixture. It seeds one synthetic failed Stripe event, starts two independent `PostgreSqlEntitlementsDbContext` instances together against the production `StripeEventLogRepository.TryClaimForRetryAsync` path, and asserts exactly one caller wins, persisted status is `Processing`, attempts advance once, and safe metadata belongs to the winning claimant. The test removes the synthetic event in `finally`.

No production code, schema, migration, Party source, or configured development database was changed. The API development configuration was parsed in memory, checked as PostgreSQL and loopback with catalog `SCRIPE_SHARED`, and only its process-local test connection was redirected to the fixture-approved `SCRIPE_SHARED_SF_API_TEST` scratch catalog. The development catalog was not contacted.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

Command: `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj --configuration Release --no-restore --no-build --filter 'FullyQualifiedName~EntitlementsWebhookPostgreSqlAcceptanceTests.StripeRetryClaim_ConcurrentDeliveriesHaveOneDatabaseWinner' --logger 'console;verbosity=minimal'`.

Focused result: exit code **0**; **1 passed, 0 failed, 0 skipped**; duration 5 seconds. The class rerun passed **2/2** in 2 seconds, and the full Entitlements project passed **360**, with 0 failed and 1 SQL Server fact skipped, in 17 seconds (command wall time 20.4 seconds). The PostgreSQL webhook class passes **2/2** (Paymob and Stripe claim races). The complete Entitlements Release project then passes **360**, with 0 failures and 1 skipped out of 361; the skipped fact is SQL Server acceptance because its opt-in variable was absent. The full project command exited 0. This is E3 for the two PostgreSQL repository races plus project regression evidence, not proof of end-to-end Stripe webhook delivery or broader multi-provider behavior. No server version was emitted. The preceding compile invocation did not return a complete test summary, so no separate build result is claimed here.

## Remaining scope

The Stripe claim race now has PostgreSQL runtime evidence. SQL Server/Oracle Stripe retry behavior, webhook handler end-to-end replay and side-effect atomicity, broader Entitlements concurrency, and complete idempotency acceptance remain open. The change closes no owner ledger gate; strict DoD remains **2/37 (5%)**. Existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 remain outside this stage.
