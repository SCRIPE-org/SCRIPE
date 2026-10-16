# Stage 169 — Finance exact unique-conflict classification

**Date:** 2026-10-16  
**Status:** PARTIAL — exact PostgreSQL behavior and selected SQL Server acceptance verified; Oracle runtime remains unverified.  
**Strict original DoD:** **2/37 (5%)**, unchanged.

## Progress snapshot

| Measure | Result |
|---|---:|
| Strict DoD gates passed | **2 / 37 — 5%** |
| Finance suite after this stage | **45 passed, 0 failed, 6 skipped / 51** |
| PostgreSQL Finance acceptance | Passed; focused same-key race tests **3/3** |
| SQL Server acceptance | **PASS: 6/6** with the existing approved MDF/LDF pair attached; initial no-attach attempt failed before assertions |
| Oracle runtime | **NOT_RUN** |
| Party source changes | **None in this stage** |
| Enterprise ready | **No** |

## Problem and change

Finance’s prior `IsUniqueConstraintViolation(DbUpdateException)` returned true for any provider-confirmed unique-index error. Five handlers then interpreted any such error as one assumed business condition: invoice-number collision, payment-key replay, allocation-key replay, receipt-key replay, or refund-key replay. A collision on a different index could therefore be mislabeled and, for replay paths, trigger an irrelevant winner lookup or conflict response.

`FinanceUniqueConstraint` now names those five expected Finance boundaries. Each handler identifies its exact expected boundary. `FinanceUnitOfWork` returns true only for a provider’s unique-violation code **and** the matching provider-generated index name. Mappings use names found in the existing Finance migrations for PostgreSQL, SQL Server, and Oracle. PostgreSQL exposes its constraint name structurally; SQL Server and Oracle paths require that the exact expected index identifier appear in the provider message. No migration or database schema change was made.

Files changed by this stage:

- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Abstractions/IFinanceUnitOfWork.cs` — adds the semantic uniqueness-boundary enum and makes the expected boundary part of the unit-of-work check.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/FinanceUnitOfWork.cs` — checks provider code plus provider-specific expected index identifier.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Commands/FinanceCommandHandlers.cs` — passes the correct boundary at the five catches.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Persistence/FinanceUnitOfWorkTests.cs` — asserts the PostgreSQL index name must match; unrelated unique and non-unique violations return false.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Commands/FinanceCommandHandlersTests.cs` — updates handler test doubles for the explicit boundary.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` — corrects a stale poison-event diagnostic assertion from the obsolete phrase `Type not found` to the production fixed diagnostic `UnresolvableEventType`.

## Verification evidence

All database-backed test execution targeted `localhost` PostgreSQL database `SCRIPE_SHARED_SF_API_TEST`; the configured `SCRIPE_SHARED` database was explicitly not targeted. Credentials were passed only in process memory and were not printed or written to evidence.

| Check | Command / environment | Result |
|---|---|---|
| Finance persistence and handler unit filters | `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --filter "FullyQualifiedName~FinanceUnitOfWorkTests|FullyQualifiedName~FinanceCommandHandlersTests" --no-restore`; backend directory; .NET SDK 11.0.100-rc.2, target `net10.0` | **PASS, exit 0:** 28 passed, 0 failed, 0 skipped. |
| Focused Finance PostgreSQL concurrency acceptance | Same project, `-c Release --no-build`, filters `RecordPayment_ConcurrentReplayAndPayloadConflict_AreDurableAndAtomic`, `AllocatePayment_ConcurrentSameKeyRecoversMatchingWinnerAndConflictsOnChangedPayload`, `Refund_ConcurrentReplayAndChangedPayloadConflictAreDurableAndAtomic`; connection retargeted from exact configured source database `SCRIPE_SHARED` to `SCRIPE_SHARED_SF_API_TEST` in process | **PASS, exit 0:** 3 passed, 0 failed, 0 skipped. These exercise real PostgreSQL concurrent same-key replay/payload behavior with Finance persistence. |
| Finance complete test project after correction | `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release`; same local scratch target | **PASS, exit 0:** 45 passed, 0 failed, 6 skipped, total 51. All PostgreSQL facts ran; six SQL Server facts skipped because the test connection variable was absent. |
| First complete project attempt | Same project and PostgreSQL scratch target | **FAIL, exit 1:** 44 passed, 1 failed, 6 skipped. The lone failure was a stale assertion expecting `Type not found`; production intentionally stores fixed diagnostic code `UnresolvableEventType`. The assertion was updated, and the complete project then passed as recorded above. |
| Restricted startup attempt | Same focused provider filter after building | **NOT_RUN:** .NET CLI failed before test discovery with a registry access `SecurityException` during telemetry device-id initialization. The same bounded check was rerun through the authorized elevated execution path and passed 3/3. |
| SQL Server / Oracle | Existing provider tests / current environment | SQL Server: **PASS 6/6** with the existing approved MDF/LDF pair attached (see below); the no-attach run is retained as a failed setup attempt. Oracle: **NOT_RUN**. |

### SQL Server attempts after LocalDB discovery

The existing `ScripeSharedFoundationsFinance1` LocalDB instance was inspected read-only, found owned by the current Windows account with no shared name, and started for the approved acceptance attempt. The first connection omitted `AttachDbFilename`; **exit 1, 0 passed/6 failed**, because LocalDB tried to create a database over an existing `.mdf`. File presence checks also confirmed the paired `.ldf`. No file was removed, detached, or replaced. The retry attached the existing exact approved MDF by path through the normal test connection string, using integrated security. Focused payment/allocation/refund concurrency tests passed **3/3**, exit 0; the full Finance SQL Server acceptance class passed **6/6**, exit 0, with `--no-build`. All six reached the existing acceptance tests. This supplies current bounded SQL Server evidence but not Oracle or every Finance operation.

Restore/build emitted .NET SDK preview notice `NETSDK1057` and existing `System.Security.Cryptography.Pkcs` package advisories NU1902/NU1903. There were no compile errors in the successful full run. No new build/test framework, package, migration, or database schema was introduced.

## Review and limits

- PostgreSQL’s exact expected-index path is exercised by real concurrent Finance integration tests. This is stronger than a unit-only assertion.
- SQL Server acceptance now passes for the existing payment/allocation/refund, outbox, and audit scenarios. It does not exercise every exact index classification individually, and Oracle provider exception-message extraction remains unverified. The invoice-reservation mapping has separate unit evidence in Stage 170.
- This is not proof of every Finance concurrency path, unknown-commit recovery, receipts/refunds on all providers, or Finance-wide transaction guarantees.
- The production outbox diagnostic is a stable non-sensitive code. Only the contradictory test expectation changed; outbox runtime behavior did not change in this stage.
- Stage 168’s duplicate-candidate scorer remains a pure helper with no production contact adopter. Party Contacts has not adopted it.
- No Party-owned source, tests, migrations, contracts, or database were changed in this stage.

## Next bounded actions

1. Check the named uniqueness boundaries against Oracle’s actual provider exceptions before asserting Oracle parity.
2. Add a provider-backed duplicate reservation-invoice scenario if the owning Finance acceptance scope requires it; current Stage 170 test for this path is unit-level.
3. Keep contact search status PARTIAL until an owning non-Party module consumes the bounded scorer; Party adoption remains owner-owned.

Do not promote any strict acceptance gate based only on this stage. The original 37-gate DoD remains **2/37 (5%)**.
