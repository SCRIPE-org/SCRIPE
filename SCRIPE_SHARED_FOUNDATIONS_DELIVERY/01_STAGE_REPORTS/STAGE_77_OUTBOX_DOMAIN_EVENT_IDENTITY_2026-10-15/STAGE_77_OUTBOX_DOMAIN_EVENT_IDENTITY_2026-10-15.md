# Stage 77 — Preserve domain event identity through outbox delivery

**Date:** 2026-10-15  
**State:** PASS for stable `EventId` and `OccurredOn` through the real PostgreSQL outbox processor; current full backend solution build FAILS in unrelated module seeders.  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Verified defect and correction

The PostgreSQL outbox acceptance test proved a delivered `ReservationCommercialSnapshotBoundEvent` had a different `EventId` from its persisted outbox row. `DomainEvent.EventId` and `OccurredOn` were public get-only properties initialized by the base type. `System.Text.Json` serialized them but could not restore them while materializing a derived record, so deserialization generated a new event identity and timestamp. This weakened any consumer relying on stable event metadata across retry/redelivery.

`Core.Domain.Events.DomainEvent` now marks both properties `[JsonInclude]` and gives them private setters. This preserves the domain-facing read-only contract while allowing the established System.Text.Json outbox serializer to restore the serialized metadata. Party source was inspected read-only: `PartyPerson` raises the shared `EntityDeletedEvent`; its documented consumer clears references idempotently, and does not key business behavior off `EventId`. Party source, tests, migrations, and database were not changed. The backend solution build compiled `PartyKernel.Domain` and `PartyKernel.Application` with this Core contract.

The PostgreSQL acceptance test now captures the event instance received by the real `OutboxProcessorJob` and asserts its `EventId` and `OccurredOn` equal the original values. That focused test passes. The Finance PostgreSQL test collection remains serialized and its synthetic rows are cleaned to prevent shared scratch-database interference.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE`. PostgreSQL tests used the existing API development config in process only, verified loopback, and redirected it to disposable `SCRIPE_SHARED_SF_API_TEST`. SQL Server used guarded LocalDB and the exact disposable `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`. Secrets and connection values were not emitted.

| Check | Command / result |
|---|---|
| Focused outbox processor identity test | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Concurrent_outbox_invocations_dispatch_the_postgresql_batch_once' --logger 'console;verbosity=minimal'` — **exit 0; 1 passed, 0 failed, 0 skipped; 1 second**. Confirms persisted event ID and timestamp reach the actual processor publisher unchanged. |
| Full Finance suite, PG + SQL Server LocalDB facts | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` — **exit 0; 44 passed, 0 failed, 0 skipped; 6 seconds**. |
| Core Domain tests | `dotnet test SCRIPE-Backend\tests\Core.Domain.Tests\Core.Domain.Tests.csproj -c Release --no-restore -m:4 --logger 'console;verbosity=minimal'` — **exit 0; 126 passed, 0 failed, 0 skipped**. |
| Full backend Release solution build | `dotnet build SCRIPE-Backend\SCRIPE-Backend.slnx -c Release --no-restore -m:4` in the approved local runner — **exit 1; 20 errors, 28 warnings**. `Core.Domain` and PartyKernel Domain/Application compiled. Errors are in Identity.Infrastructure, Entitlements.Infrastructure, and Venue.Infrastructure development-seeder code (examples: unresolved `IModuleDevDataSeeder`, mismatched Entitlements seed model members, and assignments to read-only `Reservation.Status`). None is in files changed in this stage; complete Git provenance is unavailable, so origin is not attributed. This was not repaired because those seeders are outside this focused goal slice and their provenance/ownership must not be guessed. Existing `System.Security.Cryptography.Pkcs` NU1902/NU1903 advisories remain. |

A restricted-runner attempt at the solution build exited 1 without diagnostics; the approved local build above produced the inspectable 20-error result. A restricted Core Domain test attempt also returned exit 1 without output; the approved local Core test command above passed.

## Acceptance effect and limits

This closes a concrete stable event-metadata defect for System.Text.Json outbox serialization and strengthens `REL-01` with live PostgreSQL delivery evidence. `REL-01` remains **PARTIAL**: multi-host/fencing, crash recovery, inbox claims, and central audit delivery remain open. The current solution build failure blocks `FINAL-01`; do not report a clean full-backend build. `DB-PG`, `DB-SS`, and `DB-OR` remain bounded/partial as previously recorded. Strict DoD remains **2/37 (5%)**.
