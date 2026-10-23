# STAGE 146 — Execution-strategy cancellation provider parity

**State:** COMPLETE for the bounded `ExecuteInTransactionAsync` cancellation/rollback path on PostgreSQL and SQL Server LocalDB.

**Actual stage scope:** Verify both execution-strategy wrappers in Core's `UnitOfWork` using real relational providers and the production Venue entity-audit/outbox interceptors. Stage 143 changed rollback calls to ignore request cancellation; Stage 145 added a corresponding fix for explicit `CommitTransactionAsync`. Provider coverage for the wrapper path was still missing.

**Decisions and ownership:** No production behavior changed in this stage. The existing Core Unit of Work owns transaction lifecycle; Venue owns its context, entity, and audit outbox. The tests use a synthetic Venue resource and roll back all writes.

**Files and real code changes:** `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs` adds one guarded PostgreSQL fact and one guarded SQL Server LocalDB fact named `Unit_of_work_execution_strategy_rolls_back_and_discards_audit_after_cancellation`. Each calls the production `ExecuteInTransactionAsync` wrapper, saves a synthetic business row and its audit outbox row inside the transaction, cancels the supplied token, throws cancellation, then verifies the transaction interceptor detached the tracked audit event and the database contains neither business nor outbox rows.

**Before → after behavior:** The code path already had non-cancelable rollback from Stage 143, but it lacked real provider assertions. Both provider tests now show cleanup completes after caller cancellation, even after SaveChanges succeeded within the open transaction.

**Production adopter / module impact:** The tests exercise Core's shared wrapper with Venue's production DbContext and audit interceptors. They do not access Party persistence or change module ownership.

**Security, architecture and Party compatibility:** The shared implementation remains in Core.Infrastructure. No cross-module repository/context access was introduced. No Party source, tests, migrations, database or policy was touched.

**PostgreSQL evidence:** The filtered test command `dotnet exec C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll test tests\\Venue.Application.Tests\\Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Unit_of_work_execution_strategy_rolls_back_and_discards_audit_after_cancellation' --logger 'console;verbosity=minimal'` exits **0** with **1 passed, 1 skipped** (the SQL Server fact is skipped). The enabled fact uses exact loopback scratch `SCRIPE_SHARED_SF_VENUE_TEST`, derives credentials from the effective Single-mode `.env.development` shared config without printing them, and overrides only the database name. The test applies Venue migrations and asserts rollback of business/audit writes. PostgreSQL server and EF provider versions were not emitted in this invocation.

**Other provider status:** The same filtered command with only the exact SQL Server LocalDB scratch configured exits **0** with **1 passed, 1 skipped** (the PostgreSQL fact is skipped). The full current Venue Release suite with both approved scratch providers enabled exits **0**: **550 passed, 0 failed, 0 skipped**. Oracle remains NOT_RUN.

**Build and test evidence:** Stable .NET SDK 10.0.400. The filtered PostgreSQL `dotnet test` command rebuilt `Venue.Application.Tests` before execution. The full suite command is `dotnet exec C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll test tests\\Venue.Application.Tests\\Venue.Application.Tests.csproj -c Release --no-build --no-restore --logger 'console;verbosity=minimal'`, run with the guarded PostgreSQL and SQL Server environment variables set; it passes **550/550**, exit **0**. The full backend Release solution build from Stage 145 remains current for production code; this stage changes tests only.

**Known problems and unverified claims:** This proves the selected execution-strategy cancellation/rollback path for Venue on PostgreSQL and SQL Server. It does not prove transient database retry behavior under injected provider faults, commit-outcome certainty after connection loss, all Identity/Entitlements transaction consumers, Oracle, or physical crash recovery. It does not promise exactly-once external delivery.

**Acceptance IDs closed / still open:** No broad gate closes. `IDEM-05` remains PARTIAL: selected shared Unit of Work rollback paths now have E3 PostgreSQL/SQL Server evidence, but module-owned idempotency receipt/quota atomicity and the wider retry/failure matrix remain open. `SEC-02`, `VEN-01`, `DB-PG`, and `DB-SS` remain PARTIAL; Oracle remains NOT_RUN. Strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue with the highest-value remaining PostgreSQL integrity or authorization gap and prioritize a real business mutation path. No owner action is required for this slice.
