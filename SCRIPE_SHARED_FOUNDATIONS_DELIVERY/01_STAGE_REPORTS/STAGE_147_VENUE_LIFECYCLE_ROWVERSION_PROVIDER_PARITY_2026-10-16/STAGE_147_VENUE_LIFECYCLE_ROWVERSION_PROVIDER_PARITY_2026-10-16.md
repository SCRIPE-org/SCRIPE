# STAGE 147 — Venue lifecycle replay and SQL Server RowVersion parity

**State:** COMPLETE

**Actual stage scope:** Verify T12 no-show idempotent replay and changed-payload conflict against real PostgreSQL and SQL Server LocalDB, then correct any verified provider defect.

**Decisions and ownership:** Venue owns lifecycle policy, receipts, capacity effects, and persistence. The defect was fixed in Venue.Infrastructure at the existing compare-and-swap repository boundary. No Core receipt abstraction, migration, or Party change was added.

**Files and real code changes:**

- `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Persistence/Repositories/ReservationRepository.cs`, `TryTransitionStatusAsync`: after a successful `ExecuteUpdateAsync`, refresh only the tracked reservation's generated `RowVersion` original/current value. Keep the tracked source status intact so the application handler can reapply the legal transition through `Reservation.TransitionTo`.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`: add PostgreSQL and SQL Server acceptance facts for T12 same-key/same-normalized-reason replay and changed-reason conflict. Assert one T12 history row and durable receipt, released bucket quantities/versions, and exactly two negative ledger release entries. Reuse the existing production handler factory.

**Before → after behavior:** Before, PostgreSQL passed the new lifecycle assertion, but SQL Server failed the actual first T12 commit with `DbUpdateConcurrencyException`: the bulk status update advanced SQL Server's generated RowVersion while the tracked entity still held the old token. An initial whole-entity reload attempt was rejected by the test because it moved tracked status to `NoShow` before the domain transition. The final implementation synchronizes only RowVersion; the handler then transitions the tracked reservation once and its receipt/history/capacity changes save atomically.

**Production adopter / module impact:** Existing Venue lifecycle command handlers calling `TryTransitionStatusAsync` benefit from refreshed concurrency state when they subsequently save the tracked Reservation. This change is module-owned; other modules and Party are unaffected.

**Security, architecture and Party compatibility:** Tenant filters and the status compare-and-swap predicate remain intact. The token refresh is bounded to the same Reservation and context. No Party source, tests, migrations, contracts, or database were touched.

**PostgreSQL evidence:** Development configuration was privately read and provider selection confirmed as PostgreSQL; connection values were not printed or persisted. The test process used that configured server and overrode only the database to the approved disposable `SCRIPE_SHARED_SF_VENUE_TEST`. The T12 fact passed **1/1** after the change as part of the full provider-enabled run. Migrations are applied by the existing acceptance fixture. Engine version was not captured in this run.

**Other provider status:** SQL Server LocalDB `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` passed the filtered T12 fact **1/1** after the fix. Oracle remains NOT_RUN; this SQL Server result does not prove Oracle behavior.

**Build and test evidence:**

- Red reproduction, `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~No_show_receipt_replays_same_reason_and_conflicts_on_changed_reason" --logger "console;verbosity=minimal"`, exit 1: SQL Server failed with `DbUpdateConcurrencyException`; PostgreSQL passed 1/1 in the preceding filtered run.
- The initial whole-entity refresh correction failed the SQL Server fact with `NoShow → NoShow`, confirming tracked domain state must stay at its source status.
- Final verification, `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --logger "console;verbosity=minimal"`, with both approved scratch providers enabled in-process: exit 0, **552 passed, 0 failed, 0 skipped**. This compiled current source and ran all Venue tests. A sandboxed no-build attempt aborted before discovery after the 90-second testhost timeout and is not counted.
- Full backend build, `dotnet build D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\SCRIPE-Backend.slnx -c Release --no-restore`: exit 0, **0 errors and 26 warnings**, 46.64 seconds. Warnings include existing package advisories, unavailable NuGet vulnerability metadata, preview SDK, nullability, and migration naming diagnostics.

**Known problems and unverified claims:** Oracle runtime parity remains unverified. PostgreSQL engine/provider versions were not emitted. This single T12 scenario does not prove the entire Venue mutation/receipt/quota/outbox matrix. The full suite's 552 passing tests are module-suite evidence, not enterprise readiness. Existing package audit advisories and unavailable NuGet vulnerability endpoint warnings remain.

**Acceptance IDs closed / still open:** No broad acceptance gate closes. `VEN-01`, `IDEM-05`, `DB-PG`, and `DB-SS` remain PARTIAL; the stage adds current PostgreSQL and SQL Server E3 evidence and fixes one SQL Server lifecycle persistence defect. `DB-OR` remains NOT_RUN.

**Next stage dependencies and concrete owner actions:** Continue with the next highest-risk incomplete acceptance slice using its existing module-owned seam. Preserve this token-only correction. Do not extrapolate SQL Server/PostgreSQL parity to Oracle or claim full Venue idempotency from this T12 case.
