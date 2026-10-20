# STAGE 283 — Venue hold-expiry cancellation rollback

**State:** COMPLETE — focused unit verification passed; PostgreSQL runtime was not exercised.

**Actual stage scope:** Ensure cancellation during the Venue booking-hold expiry transaction explicitly rolls back the transaction and cleans transaction-scoped audit outbox tracking before cancellation propagates.

**Decision and ownership:** Keep the fix inside the owning Venue background job. Begin the transaction inside the existing `try`; handle `OperationCanceledException` by invoking `RollbackTransactionAsync(CancellationToken.None)` and rethrowing. This preserves cancellation semantics while ensuring cleanup cannot itself be canceled.

**Files and real code changes:**

- `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/BackgroundJobs/BookingHoldExpiryJob.cs` — transaction begin is now covered by exception cleanup; cancellation explicitly requests non-cancelable rollback before rethrow.
- `SCRIPE-Backend/tests/API.IntegrationTests/BackgroundJobs/BookingHoldExpiryJobTests.cs` — regression asserts cancellation propagates, rollback is called with `CancellationToken.None`, and no commit or ledger mutation occurs.

**Before → after behavior:** Previously, cancellation thrown after transaction begin skipped the method's filtered catch and relied on scoped UnitOfWork disposal to end the transaction. Now the job explicitly rolls it back, which also runs EF transaction-interceptor cleanup for pending audit outbox rows.

**Production adopter / module impact:** Venue `BookingHoldExpiryJob`; no other module was changed.

**Security, architecture and Party compatibility:** Uses the existing module UnitOfWork and transaction boundary. No shared Core changes, Party source, migrations, or API contracts changed.

**PostgreSQL evidence:** NOT_RUN. This regression uses NSubstitute mocks and does not establish provider behavior.

**Other provider status:** SQL Server and Oracle NOT_RUN for this slice.

**Build and test evidence:**

Working directory: `D:\01_PROJECTS\SCRIPE`.

- Exit 0; API IntegrationTests and referenced project graph compiled, then the new regression passed **1/1**:
  `dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test SCRIPE-Backend/tests/API.IntegrationTests/API.IntegrationTests.csproj --no-restore --verbosity minimal --filter "FullyQualifiedName~BookingHoldExpiryJobTests.ExecuteAsync_ShouldRollBackWithoutCancellation_WhenCancellationOccursDuringHoldExpiry" -p:NuGetAudit=false`
- Exit 0; the complete affected job test class passed **12/12**, 0 failed, 0 skipped:
  `dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test SCRIPE-Backend/tests/API.IntegrationTests/API.IntegrationTests.csproj --no-build --no-restore --verbosity minimal --filter "FullyQualifiedName~BookingHoldExpiryJobTests"`

The first command emitted existing `NU1900`, `EF1002`, and obsolete-code warnings; it completed the build and test successfully. Tests required the out-of-sandbox process boundary because sandboxed VSTest could not connect to testhost. No restore, database, or external service was used.

**Known problems and unverified claims:** PostgreSQL runtime behavior is not established by these mocked tests. NuGet vulnerability metadata was unavailable during the build; the warning was retained in the command output and not treated as a clean dependency-audit result. Broader Venue PostgreSQL and audit acceptance remain separately tracked.

**Acceptance IDs closed / still open:** Adds regression evidence for transaction cancellation cleanup. `REL-01`, `DB-PG`, `VEN-01/02`, and historical strict DoD remain open or partial as recorded in the rolling ledger; strict DoD remains **2/37**.

**Next stage dependencies and concrete owner actions:** Continue the next justified P0/P1 slice. PostgreSQL-backed HTTP/search and provider acceptance still require a verified isolated scratch service; the shared `SCRIPE_SHARED` development database was not used.
