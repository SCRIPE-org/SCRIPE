# STAGE 149 — Venue T13 cancellation receipt on PostgreSQL and SQL Server

**State:** COMPLETE

**Actual stage scope:** Verify the production T13 cancellation handler's durable receipt behavior on PostgreSQL and SQL Server LocalDB, including normalized same-payload replay, changed-reason conflict, and one set of persisted capacity/history effects.

**Decisions and ownership:** Venue owns the cancellation state machine, reason fingerprint and capacity ledger. The acceptance uses the existing Venue handler/repositories/UnitOfWork against module-owned contexts. No production abstraction or schema change was introduced.

**Files and real code changes:**

- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`: add equivalent PostgreSQL and SQL Server T13 acceptance facts using one shared test helper. It seeds a synthetic confirmed reservation and two consumed capacity buckets; invokes `CancelReservationCommandHandler`; replays the normalized reason in a new context; rejects a changed reason; verifies one T13 history row and durable cancellation receipt, cancelled reservation state, and exactly two negative capacity release entries. Cleanup removes only rows keyed by the synthetic tenant/resource/reservation/idempotency key.

**Before → after behavior:** T13 reason fingerprinting had unit-level evidence but no real-provider cancellation receipt path. Now both providers execute the production handler and database persistence. Replay returns the stored result without repeating capacity release or history; changed reason returns `OperationConflict`.

**Production adopter / module impact:** The existing Venue cancellation command is the consumer. The provider-neutral test helper accepts the owning `VenueDbContext` base type and is reused by both provider fixtures. Production source is unchanged.

**Security, architecture and Party compatibility:** Tenant-scoped rows are seeded and verified through the Venue context; cleanup predicates include the synthetic tenant and identifiers. No Party source, tests, migrations, contracts, policy, or database were changed. Confirmed reservation quota consumption is not reversed on cancellation under the documented consumptive T06 quota decision; this test targets the cancellation receipt/capacity behavior, not a change to that quota policy.

**PostgreSQL evidence:** The configured development PostgreSQL connection was loaded privately and its database name was replaced with the approved disposable `SCRIPE_SHARED_SF_VENUE_TEST`; credentials were not printed. The filtered provider command passed the PostgreSQL fact. The existing fixture applied Venue migrations. The engine version was not emitted during this run.

**Other provider status:** SQL Server LocalDB `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` passed the equivalent fact. Oracle remains NOT_RUN for Venue cancellation.

**Build and test evidence:**

- Focused command: `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~Confirmed_cancellation_receipt_replays_reason_and_conflicts_on_change" --logger "console;verbosity=minimal"`; exit 0, **2 passed, 0 failed, 0 skipped** (one PostgreSQL and one SQL Server fact). This compiled the changed test source.
- Full suite command: `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --logger "console;verbosity=minimal"`, with both approved scratch providers enabled; exit 0, **554 passed, 0 failed, 0 skipped**.
- Stage 147's full backend Release solution build remains current for production source: **0 errors, 26 warnings**. Stage 149 changed test source only.

**Known problems and unverified claims:** This verifies only confirmed-reservation T13 cancellation replay. Held-reservation cancellation and its post-commit reserved-quota release/reconciliation are not exercised here. Oracle runtime, broader lifecycle transitions, optional host composition, quota coupling and full mutation matrix remain open. Existing NuGet advisory/network warnings remain.

**Acceptance IDs closed / still open:** No broad gate closes. `VEN-01`, `IDEM-05`, `DB-PG`, and `DB-SS` remain PARTIAL; this adds real-provider T13 receipt/capacity evidence. `DB-OR` remains NOT_RUN. Strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue the highest-value remaining owner-scoped acceptance gap. Preserve the tested consumptive quota policy and do not claim held-cancellation quota reconciliation from this result.
