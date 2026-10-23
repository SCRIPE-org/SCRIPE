# STAGE 145 — Commit-failure rollback and audit cleanup

**State:** COMPLETE for the bounded Unit of Work commit-failure cleanup behavior on SQLite, PostgreSQL, and SQL Server LocalDB. Oracle runtime remains unverified.

**Actual stage scope:** Close a reproducible gap where `UnitOfWork.CommitTransactionAsync` disposed and cleared its active transaction after `SaveChangesAsync` or commit failure without first issuing rollback. A caller's subsequent `RollbackTransactionAsync` therefore saw no active transaction and could not trigger transaction-scoped audit cleanup.

**Decisions and ownership:** This remains a Core.Infrastructure transaction lifecycle correction. Core owns the generic Unit of Work implementation; each module continues to own its DbContext, business mutation, receipt, quota and outbox. Rollback is cleanup and uses `CancellationToken.None`, consistent with Stage 143. If commit and rollback both fail, the implementation preserves both exceptions in an `AggregateException` rather than hiding the rollback failure or discarding the original cause.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/UnitOfWork.cs`, `CommitTransactionAsync`: on a failed flush or commit, attempt uncancelable rollback before the existing disposal/finally path. If rollback also fails, surface both failures.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/UnitOfWorkCancellationTests.cs`: adds an SQLite regression that cancels during the commit flush and asserts the rollback interceptor runs and the business row is absent.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`: adds equivalent PostgreSQL and SQL Server LocalDB acceptance facts using production entity-audit and transaction interceptors. Each fact first saves business and audit rows inside an open transaction, cancels the commit flush, then asserts rollback removed the rows and detached the tracked audit outbox event.

**Before → after behavior:** Before the fix, the new regression failed with expected rollback callbacks `1`, actual `0`. After the fix, failed/cancelled commit cleanup explicitly rolls back while the transaction remains available to EF interceptors. Business and audit outbox rows are absent after the failed operation, and the tracked audit row is detached.

**Production adopter / module impact:** Venue directly uses `CommitTransactionAsync` in booking, reservation lifecycle, availability and background-job paths. The transaction implementation is in Core; this stage introduces no cross-module persistence dependency and changes no business receipt semantics.

**Security, architecture and Party compatibility:** The change remains within Core Infrastructure and the existing Core Domain `IUnitOfWork` contract. Production audit processing still uses the owning Venue context and its transaction interceptors. No Party source, test, migration, database or policy was changed or exercised by these tests.

**PostgreSQL evidence:** `SCRIPE_SHARED_SF_VENUE_TEST` is the exact loopback scratch target. Using the effective `.env.development` shared connection string with only the database overridden, the new `VenuePostgreSqlAcceptanceTests.Unit_of_work_commit_rolls_back_and_discards_audit_after_request_cancellation` passes **1/1** (exit 0); the SQL Server fact is skipped in that filtered invocation. The test applies the Venue test migrations and asserts no business row, no entity-audit outbox row, and no tracked audit event after cancellation. This invocation did not emit PostgreSQL server or EF provider versions; prior delivery evidence identifies the local PostgreSQL cluster as 18.6 but that version was not re-read here.

**Other provider status:** SQL Server LocalDB `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` matching fact passes **1/1** (exit 0); the PostgreSQL fact is skipped in that filtered invocation. SQLite cancellation regressions pass **3/3**. Oracle is NOT_RUN.

**Build and test evidence:** Stable .NET SDK 10.0.400. From `D:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend`:

- The pre-fix regression command exited **1**: expected one rollback callback, observed zero.
- Focused `dotnet exec C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll test tests\\Venue.Application.Tests\\Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~UnitOfWorkCancellationTests' --logger 'console;verbosity=minimal'` exits **0**: **3 passed, 0 failed, 0 skipped**.
- The provider fact command is `dotnet exec C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll test tests\\Venue.Application.Tests\\Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Unit_of_work_commit_rolls_back_and_discards_audit_after_request_cancellation' --logger 'console;verbosity=minimal'`, run once per provider with its guarded scratch environment variable set. PostgreSQL and SQL Server each pass **1/1**, exit **0**; the other provider's fact is skipped in each filtered invocation.
- The complete Venue command is `dotnet exec C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll test tests\\Venue.Application.Tests\\Venue.Application.Tests.csproj -c Release --no-build --no-restore --logger 'console;verbosity=minimal'`, with both approved scratch-provider variables set. It exits **0**: **548 passed, 0 failed, 0 skipped**.
- `dotnet exec C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll build SCRIPE-Backend.slnx -c Release --no-restore -m:1 --verbosity:minimal` exits **0** in **34.97 seconds**, **0 errors, 26 warnings**. Warnings include existing Pkcs advisories, three NuGet audit-source connectivity warnings, Identity seeder nullability, and generated migration naming warnings.

**Known problems and unverified claims:** This proves the direct Unit of Work commit-cancellation failure path with Venue audit interceptors on PostgreSQL and SQL Server and the full Venue suite. It does not prove commit-outcome certainty after connection loss, rollback failure recovery, every Identity/Entitlements transaction caller, Oracle, or physical process-crash recovery. Do not claim exactly-once external delivery.

**Acceptance IDs closed / still open:** No full gate closes. `IDEM-05` advances from BLOCKED to PARTIAL because a real shared Unit of Work rollback path now has provider evidence, but module-wide receipt/quota/audit transaction guarantees and failure boundaries remain open. `SEC-02`, `VEN-01`, `DB-PG`, and `DB-SS` remain PARTIAL; `DB-OR` remains BLOCKED/NOT_RUN. Overall strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue with the highest-value unverified PostgreSQL mutation atomicity path, using existing module-owned receipts and transactions. Keep Oracle status explicit; do not infer parity from EF compilation. No owner action is required for this slice.
