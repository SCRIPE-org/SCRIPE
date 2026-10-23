# Stage 170 — Finance reservation uniqueness result semantics

**Date:** 2026-10-16  
**Status:** PARTIAL — handler behavior and Finance/PostgreSQL regressions pass; no provider acceptance assertion for this exact conflict, SQL Server runtime remains blocked, Oracle remains unverified.  
**Strict original DoD:** **2/37 (5%)**, unchanged.

## Progress snapshot

| Measure | Result |
|---|---:|
| Strict DoD gates passed | **2 / 37 — 5%** |
| Targeted Finance unit/handler filters | **29/29 passed** |
| Current Finance test project | **46 passed, 0 failed, 6 skipped / 52** |
| PostgreSQL Finance acceptance | Enabled against localhost `SCRIPE_SHARED_SF_API_TEST`; all PostgreSQL facts passed |
| SQL Server acceptance | Existing Finance SQL Server class passes **6/6** after attaching the exact existing approved MDF/LDF pair; this class does not exercise the new reservation-invoice result path |
| Oracle runtime | **NOT_RUN** |
| Party source changes | **None** |

## Change

Stage 169 made invoice-number conflicts exact, but `CustomerInvoice` has a second unique boundary `(TenantId, ReservationId)`. A conflict on that index is expected during a concurrent duplicate reservation issuance. Treating it as an invoice-number collision would be misleading; allowing it to escape would violate the application’s Result convention for an expected business conflict.

Added `FinanceUniqueConstraint.CustomerInvoiceReservation` mapped to the provider index names in the existing migrations. `IssueCustomerInvoiceCommandHandler` now maps that exact constraint to `ErrorCodes.OperationConflict` and the new bilingual resource `finance.reservationInvoiceConflict`. Invoice-number conflicts continue to map separately to `AlreadyExists` / `finance.invoiceNumberConflict`. No migration, schema, API contract, or Party-owned file changed.

Files:

- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Abstractions/IFinanceUnitOfWork.cs`
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/FinanceUnitOfWork.cs`
- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Commands/FinanceCommandHandlers.cs`
- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Resources/en.json`
- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Resources/ar.json`
- `SCRIPE-Backend/tests/Finance.Application.Tests/Commands/FinanceCommandHandlersTests.cs`

## Verification

| Check | Command / environment | Result |
|---|---|---|
| Targeted invoice and Finance unit/handler tests | `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~IssueInvoice_ConcurrentReservationInvoiceReturnsOperationConflict|FullyQualifiedName~FinanceUnitOfWorkTests|FullyQualifiedName~FinanceCommandHandlersTests"`; backend directory; SDK 11.0.100-rc.2, target `net10.0` | **PASS, exit 0:** 29 passed, 0 failed, 0 skipped. |
| Current full Finance test project | `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-build`; `SCRIPE_SHARED` connection retargeted in process to localhost scratch `SCRIPE_SHARED_SF_API_TEST` | **PASS, exit 0:** 46 passed, 0 failed, 6 skipped, total 52. The six SQL Server facts were skipped because their test variable was not set; PostgreSQL facts ran and passed. |
| SQL Server Finance provider acceptance | `dotnet test ... --filter "FullyQualifiedName~FinanceSqlServerAcceptanceTests"` using the existing goal-named LocalDB instance and exact test database, with `AttachDbFilename` set to its existing approved MDF | **PASS, exit 0:** 6 passed, 0 failed, 0 skipped. The new invoice reservation result mapping itself is only unit-tested; none of these six scenarios asserts that distinct handler result. |

Build/test output included .NET SDK preview notice and existing Pkcs NU1902/NU1903 advisories; no compile errors. No external dependency or database-schema change was introduced.

## Limits and next work

- The new reservation-conflict mapping is unit-tested; a real PostgreSQL unique-reservation race through this command handler has not been exercised.
- PostgreSQL payment, allocation, and refund same-key races remain covered by Stage 169’s real integration tests.
- Existing Finance SQL Server acceptance is now runtime-verified after attaching the exact approved existing MDF/LDF pair. The new reservation-invoice handler result is not included in that acceptance class; SQL Server exception parsing for this particular mapped constraint and Oracle provider exception parsing remain unverified.
- Strict DoD is unchanged. Do not count this result helper as broad Finance idempotency closure.

| Acceptance | Current status |
|---|---|
| Finance expected-constraint classification | **PARTIAL:** PostgreSQL provider-tested for payment/allocation/refund races; invoice reservation mapping unit-tested; SQL Server blocked, Oracle not run. |
| Original delivery DoD | **2/37 (5%)**, unchanged |
