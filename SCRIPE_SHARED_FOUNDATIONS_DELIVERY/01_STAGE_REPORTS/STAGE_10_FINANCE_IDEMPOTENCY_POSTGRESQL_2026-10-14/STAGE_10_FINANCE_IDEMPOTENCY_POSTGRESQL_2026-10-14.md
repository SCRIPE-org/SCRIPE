# Stage 10 — Finance idempotency and PostgreSQL acceptance

## Outcome

Finance payment command recovery now distinguishes true unique-key races from unrelated persistence failures. Replays for payment allocation, receipts, and refunds are checked against the current authorization/resource scope and normalized request intent before returning success. Added a PostgreSQL acceptance test for durable concurrent payment replay and same-key/different-payload conflict behavior.

## Changes

- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Abstractions/IFinanceUnitOfWork.cs`: exposes provider-aware unique-constraint classification to command recovery paths.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/FinanceUnitOfWork.cs`: classifies PostgreSQL `23505`, SQL Server `2601`/`2627`, and Oracle `1`; unrelated `DbUpdateException`s are no longer treated as idempotency conflicts.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Commands/FinanceCommandHandlers.cs`: checks request intent and current operational scope on initial replay and unique-race recovery for external payments, allocations, receipts, and refunds.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Finance.Application.Tests.csproj`: adds the existing EF relational and Npgsql packages and Finance/Core infrastructure references required by the PostgreSQL test.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`: adds loopback + scratch-database guarded PostgreSQL migration and concurrent replay/payload-conflict coverage. The test uses synthetic tenant/payment identifiers and cleans up its synthetic payment rows.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Commands/FinanceCommandHandlersTests.cs`: checks that exact receipt replay succeeds while changed notes conflict.

## Verification

- `dotnet test SCRIPE-Backend/tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~FinancePostgreSqlAcceptanceTests --logger "console;verbosity=minimal"` — **PASS**, PostgreSQL 18.6, `SCRIPE_SHARED_SF_API_20261014_TEST`, 1 passed, 0 failed, 0 skipped. Two concurrent same-intent requests yielded a successful replay; same-key requests with different amounts yielded one success and one `OperationConflict`; persisted row count and sequential retry behavior were asserted.
- `dotnet test SCRIPE-Backend/tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore` — **PASS**, 15 passed, 0 failed (run after handler/test changes, before adding the PostgreSQL acceptance case).
- `dotnet build SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Finance.Infrastructure.csproj -c Release --no-restore` — **PASS**, 0 errors (after provider-aware classification).
- Test restore/build emitted existing `NU1902`/`NU1903` advisories for `System.Security.Cryptography.Pkcs` 9.0.11. The acceptance test source also emits a nullable warning at its scratch-fact guard; neither prevented the test pass.

## Limits

This stage verifies PostgreSQL payment idempotency, not Finance allocation/receipt/refund behavior against PostgreSQL. SQL Server and Oracle paths were classified in code but were not executed. Venue and CatalogPricing PostgreSQL gates remain separate. The test uses a test substitute for the cross-module Party reader and does not read or modify Party persistence. No Party source, tests, migrations, or database were modified.
