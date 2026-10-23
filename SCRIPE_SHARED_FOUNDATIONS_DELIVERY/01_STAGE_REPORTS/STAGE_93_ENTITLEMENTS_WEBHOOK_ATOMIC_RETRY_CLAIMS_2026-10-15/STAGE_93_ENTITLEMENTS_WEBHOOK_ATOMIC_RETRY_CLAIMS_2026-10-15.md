# Stage 93 — Entitlements webhook atomic retry claims

**Date:** 2026-10-15  
**Status:** Complete for the scoped Paymob/Stripe retry-claim correction; database-provider concurrency acceptance remains open.

## Result

Paymob and Stripe webhook retries now claim a previously `Failed`, `RecoveryPending`, or stale `Processing` event with one conditional EF Core `ExecuteUpdateAsync`. The update changes the event to `Processing`, refreshes the processing timestamp and sanitized metadata, clears the prior error, and increments the attempt count. A retry that loses the conditional update returns the existing retryable `Webhook.EventAlreadyProcessing` result before payment side effects run. This removes the prior read-then-save claim window in these handlers.

The change stays within Entitlements domain repository contracts and module-owned infrastructure. It uses LINQ/EF Core rather than provider-specific SQL. No Party source, tests, migrations, database, or worktree were changed by this stage.

## Changed files

- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/IPaymobEventLogRepository.cs` — declares the atomic retry-claim contract.
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/IStripeEventLogRepository.cs` — declares the equivalent Stripe contract.
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/PaymobEventLogRepository.cs` — implements conditional state claim and attempt update.
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/StripeEventLogRepository.cs` — implements the matching Stripe behavior.
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessPaymobWebhook/ProcessPaymobWebhookCommandHandler.cs` — gates reprocessing on successful claim and synchronizes the tracked event snapshot.
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhook/ProcessStripeWebhookCommandHandler.cs` — gates reprocessing on successful claim and synchronizes the tracked event snapshot.
- `SCRIPE-Backend/tests/Entitlements.Application.Tests/ProcessPaymobWebhookIdempotencyTests.cs` — updates the expected final-save count and verifies a losing Paymob claim performs no payment side effects.
- `SCRIPE-Backend/tests/Entitlements.Application.Tests/ProcessStripeWebhookCommandHandlerTests.cs` — configures successful claims in retry tests and verifies a losing recovery-pending claim performs no payment side effects.
- `SCRIPE-Backend/tests/Entitlements.Application.Tests/Quota/WebhookRetryClaimRepositoryTests.cs` — adds relational SQLite persistence tests for both repository implementations.
- `SCRIPE-Backend/tests/Entitlements.Application.Tests/Integration/EntitlementsWebhookPostgreSqlAcceptanceTests.cs` — adds a guarded PostgreSQL concurrent-claim acceptance test for the approved loopback `SCRIPE_SHARED_SF_API_TEST` database.

## Verification

| Command | Working directory | Result |
|---|---|---|
| `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj -c Release --filter "FullyQualifiedName~ProcessPaymobWebhookIdempotencyTests\|FullyQualifiedName~ProcessStripeWebhookCommandHandlerTests.Handle_FailedStripeEvent_RetriesSideEffects\|FullyQualifiedName~ProcessStripeWebhookCommandHandlerTests.Handle_RecoveryPendingStripeEvent_RetriesSideEffects" --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 10 passed, 0 failed, 0 skipped. The initial run was 9/10 because the Paymob test expected the old two-save path; the expectation was updated and this command then passed. |
| `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj -c Release --filter "FullyQualifiedName~WebhookRetryClaimRepositoryTests" --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 2 passed, 0 failed, 0 skipped. Exercises persisted state and second-delivery rejection in relational SQLite with separate DbContexts. |
| `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj -c Release --no-restore --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 358 passed, 0 failed, 1 skipped (the guarded PostgreSQL acceptance fact, with no connection variable in this run). |
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 0 errors, 19 warnings. This full-solution build ran before the PostgreSQL test file was added. Warnings include existing `System.Security.Cryptography.Pkcs` NU1902/NU1903 advisories and a Finance PostgreSQL-test nullable dereference warning. |

| `dotnet build tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj -c Release --no-restore` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 0 errors, 2 NU1902/NU1903 warnings. Compiles the guarded PostgreSQL acceptance test. |
| `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~EntitlementsWebhookPostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 1; VSTest failed to connect to testhost after 90 seconds. No tests were discovered or counted, so no PostgreSQL assertion result exists. The process-scoped connection selected only the approved scratch name; credentials were not output. |
The tests/build were executed on the local Windows development environment with .NET 10.0.12. The new SQLite repository assertions use separate DbContexts sequentially; they are not a simultaneous race stress test. A guarded PostgreSQL concurrency test is present and compiles, but VSTest failed before test discovery, so PostgreSQL behavior remains unverified for this slice. SQL Server and Oracle runtime behavior also remains unverified. Cross-provider SQL translation, database locking behavior, and event-claim interaction with provider-specific auditing remain open.

## Acceptance status

This stage closes only the bounded handler/repository retry-claim defect. It does not establish exactly-once external payment effects: downstream payment/tenant-provisioning operations retain their own idempotency requirements. Full concurrent delivery and PostgreSQL/SQL Server/Oracle runtime parity are not claimed.

The strict project DoD remains **2/37 (5%)** because none of the 37 owner acceptance gates was promoted to `PASS` by this slice. Overall status remains **IN PROGRESS**, not enterprise-ready.




