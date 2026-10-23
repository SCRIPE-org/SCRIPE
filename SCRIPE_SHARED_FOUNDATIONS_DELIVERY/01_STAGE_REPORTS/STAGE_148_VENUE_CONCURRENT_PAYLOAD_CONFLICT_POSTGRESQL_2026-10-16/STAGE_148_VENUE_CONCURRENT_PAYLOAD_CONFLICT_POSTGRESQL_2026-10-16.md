# STAGE 148 — Venue concurrent payload conflict on PostgreSQL and SQL Server

**State:** COMPLETE

**Actual stage scope:** Exercise the same-key/different-reason lifecycle race on two real relational providers, then verify winner replay and exactly-once committed Venue effects.

**Decisions and ownership:** The acceptance belongs to Venue because it owns lifecycle receipt semantics, status transition, history, and capacity ledger. It reuses the current handler and repository; no production framework or new abstraction was introduced.

**Files and real code changes:**

- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`: the PostgreSQL and SQL Server T12 facts now use separate contexts and a bounded EF command barrier so both payloads reach the reservation compare-and-swap before either executes. They assert one success, one `OperationConflict`, exactly one T12 history row/receipt and one set of capacity release effects. The winner's whitespace-normalized retry replays; retrying the losing reason still conflicts.
- The existing reusable test handler factory is exposed internally to the SQL Server acceptance fixture, and one file-local barrier interceptor synchronizes the two test contexts.

**Before → after behavior:** Prior provider facts proved T12 replay and changed-payload conflict sequentially. They now force and verify an actual simultaneous same-key race: the status compare-and-swap selects one winner; the losing request reads the committed receipt and compares its semantic fingerprint instead of duplicating the transition or accepting the other reason.

**Production adopter / module impact:** Tests execute the production `MarkReservationNoShowCommandHandler`, `ReservationRepository`, `UnitOfWork`, and durable Venue receipt persistence. Production code is unchanged in this stage; Stage 147's RowVersion correction is exercised by the SQL Server race.

**Security, architecture and Party compatibility:** Venue remains the sole owner of its database state and transaction. Each concurrent command uses its own context. No Party source, tests, migrations, contracts, policy, or database were changed.

**PostgreSQL evidence:** The provider-enabled test command privately loaded the development PostgreSQL connection and targeted only approved disposable `SCRIPE_SHARED_SF_VENUE_TEST`; no credentials were emitted. The filtered provider facts pass 2/2 combined. The test fixture applies the Venue migrations. The engine version was not emitted in this run.

**Other provider status:** SQL Server LocalDB `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` passes its matching provider fact. Oracle is not configured for Venue acceptance and remains NOT_RUN.

**Build and test evidence:**

- Filtered current-scenario command: `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~No_show_receipt_replays_same_reason_and_conflicts_on_changed_reason" --logger "console;verbosity=minimal"`; exit 0, **2 passed, 0 failed, 0 skipped** (one PG and one SQL Server fact).
- Full current Venue Release suite, `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --logger "console;verbosity=minimal"`, with both approved provider variables enabled: exit 0, **552 passed, 0 failed, 0 skipped**. It ran after the filtered invocation compiled the changed test source.
- The production implementation remains covered by Stage 147's current full backend Release build: **0 errors, 26 warnings**. Stage 148 changes test source only.

**Known problems and unverified claims:** This closes the real concurrent changed-payload race for one Venue operation, not all Venue transitions, quotas, or module adapters. Oracle runtime acceptance and the other remaining matrix items stay open. The earlier 90-second sandboxed VSTest startup timeout is not counted; the evidence above comes from the approved local runner.

**Acceptance IDs closed / still open:** No broad gate closes. `VEN-01`, `IDEM-01`, `IDEM-05`, `DB-PG`, and `DB-SS` remain PARTIAL; this provides stronger Venue E3 race evidence. `DB-OR` remains NOT_RUN and strict DoD stays **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue the highest-risk remaining module-owned receipt/concurrency seam; retain the Venue race assertion and do not infer other modules' behavior from this result.
