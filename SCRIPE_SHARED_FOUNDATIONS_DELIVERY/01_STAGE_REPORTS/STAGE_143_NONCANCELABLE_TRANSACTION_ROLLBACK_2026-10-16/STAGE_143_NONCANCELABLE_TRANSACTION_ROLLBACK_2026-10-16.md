# STAGE 143 — Non-cancelable transaction rollback cleanup

**State:** COMPLETE for the bounded rollback-cleanup behavior on SQLite, PostgreSQL, and SQL Server LocalDB. Oracle runtime remains unverified.

**Actual stage scope:** Ensure request cancellation cannot cancel the database rollback needed to discard failed transactional writes and notify EF transaction interceptors.

**Decisions and ownership:** Rollback is cleanup, so the caller's cancellation token is intentionally ignored only for rollback calls. Cancellation continues to flow through transaction begin, operation execution, save, and commit. No domain transaction ownership changed.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/UnitOfWork.cs`: `RollbackTransactionAsync` now calls `RollbackAsync(CancellationToken.None)` and documents the cleanup rule. Both `ExecuteInTransactionAsync` overloads likewise perform uncancelable rollback in their failure path before rethrowing the original exception.
- `SCRIPE-Backend/src/Core/Core.Domain/Abstractions/IUnitOfWork.cs`: documents that rollback cleanup ignores the request token.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/UnitOfWorkCancellationTests.cs`: adds SQLite relational regressions for an already-cancelled caller token and cancellation raised after the operation has saved inside `ExecuteInTransactionAsync`. Assertions verify the rollback interceptor runs and the business row is absent.

**Before → after behavior:** Previously a cancelled token was passed to `RollbackAsync`; provider cancellation could abort cleanup before the rollback interceptor event, while transaction disposal was left to provider behavior. Rollback now completes with a non-cancelled token, notifies the registered interceptor, and then preserves/rethrows the original operation failure.

**Production adopter / module impact:** The base `UnitOfWork` is used by transaction call sites in Venue, Identity, and Entitlements (20 source files found by read-only search). The change adds no module persistence dependency and does not modify module ownership or successful commit semantics. The regression uses a Venue-owned SQLite test context only.

**Security, architecture and Party compatibility:** This is a Core.Infrastructure transaction lifecycle correction with its existing Core.Domain `IUnitOfWork` contract. No persistence abstraction was added. No Party source, tests, migration, or database was touched. Existing module consumer compatibility has compile evidence for Venue only; Identity and Entitlements composition/runtime compatibility remains unverified.

**PostgreSQL evidence:** The new `Unit_of_work_rollback_completes_after_request_cancellation_and_discards_audit` fact passed **1/1** against the exact approved scratch database `SCRIPE_SHARED_SF_VENUE_TEST`. It applies Venue migrations, exercises the production `AuditableEntityInterceptor` and `AuditableEntityTransactionInterceptor`, cancels the caller token before rollback, and asserts the business row is absent and the entity-audit outbox row is detached and absent after rollback. PostgreSQL server version was not emitted by this test run.

**Other provider status:** SQL Server LocalDB's matching acceptance fact passed **1/1** against the exact `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` database. Oracle remains NOT_RUN; provider-neutral API use is not proof of Oracle runtime behavior.

**Build and test evidence:** All commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` using stable .NET SDK 10.0.400. `dotnet exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll build tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore -m:1 --verbosity:minimal` exits **0**, 0 errors and 6 existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11. The focused in-memory SQLite tests pass **2/2**. The new PostgreSQL and SQL Server facts each pass **1/1**. The complete current Venue Release suite with both scratch providers enabled passes **545/545**, 0 failed, 0 skipped, exit 0. The VSTest runner required execution outside the restricted sandbox; no Docker was used.

**Known problems and unverified claims:** Identity and Entitlements compile-time consumers of the shared Unit of Work were not runtime-tested in this stage. Oracle runtime remains unverified. Commit outcome ambiguity on connection loss remains a separate concern; this change does not promise exactly-once transaction outcomes.

**Acceptance IDs closed / still open:** No gate closed. `IDEM-05`, `SEC-02`, `DB-PG`, `DB-SS`, `DB-OR`, and `FINAL-01` remain open or partial as recorded in the living ledger.

**Next stage dependencies and concrete owner actions:** Continue the remaining acceptance work. The testhost issue was isolated to sandbox process communication; bounded tests can run through the approved escalated test path. Verify other shared Unit of Work module compositions and keep Oracle explicitly NOT_RUN until an approved Oracle runtime is available.
