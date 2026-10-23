# Stage 35 — Audit Save-Attempt Isolation

**State:** PARTIAL — the source defect is corrected and SQLite relational tests pass; PostgreSQL acceptance is blocked before assertions by VSTest startup.

**Actual stage scope:** Preserve successful entity-change audit snapshots across multiple `SaveChanges` calls in one explicit transaction, while ensuring a later failed save is neither audited nor allowed to erase prior successful changes.

**Decisions and ownership:** The Core Infrastructure interceptor owns this cross-module persistence concern. The owner approved committed-effect audit semantics and failed-save retry coalescing. This fix keeps audit output after the owning transaction commits and leaves domain state in its module context; Party source was not changed.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs`: separates the current `SaveChanges` attempt from snapshots accumulated by successful saves; records snapshots only from `SavedChanges` callbacks and drops the current attempt from `SaveChangesFailed` callbacks.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/ReservationRepositoryTestHarness.cs`: allows tests to attach EF interceptors to its existing SQLite relational context.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/AuditableEntityInterceptorTransactionTests.cs`: adds the successful-save / failed-save / outer-transaction-commit regression.

**Before → after behavior:** Previously, a second `SaveChanges` inside an explicit transaction cleared the first successful entity's pending audit snapshot. If the second save failed and the outer transaction committed, the audit batch could contain the failed entity and omit the committed one. Now each attempt is isolated; successful snapshots remain pending for outer commit, and failed attempts are discarded. A later successful retry is captured from the then-current tracked values.

**Production adopter / module impact:** The test uses the real Venue DbContext and SQLite relational transactions; the implementation is the existing Core interceptor wired to module contexts. No Party provider or source was changed.

**Security, architecture and Party compatibility:** No API or schema changes. Audit remains post-commit and best-effort to the centralized audit store under the approved committed-effect semantics. A failed central audit write is still logged and is not durably retried. Party compatibility is source-level only.

**PostgreSQL evidence:** The bounded Venue PostgreSQL acceptance attempt targeted the approved loopback scratch database, but VSTest failed to connect to its testhost after 90 seconds (exit 1) before emitting test output. No PostgreSQL assertion, migration result, or database behavior is evidenced. Finance in Stage 34 had the same failure in a separate test project. Historical Stage 13 Venue PostgreSQL transaction/audit tests are not evidence for this new regression.

**Other provider status:** The new regression ran on SQLite for deterministic relational transaction behavior. SQL Server and Oracle were not run. SQLite is not provider-parity evidence.

**Build and test evidence:**

- `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~AuditableEntityInterceptorTransactionTests" --logger "console;verbosity=normal"` — exit 0; 1 passed, 0 failed, 0 skipped. The command compiled Core.Infrastructure, Venue.Infrastructure, and Venue.Application.Tests.
- `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj --no-build --no-restore -c Debug --logger "console;verbosity=minimal"` — exit 0; 515 passed, 0 failed, 4 skipped (the four opt-in PostgreSQL acceptance facts). SQLite backed the new test.
- Full sanitized output is in `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/05_EVIDENCE/stage35-audit-save-attempt-isolation.log`.

**Known problems and unverified claims:** Centralized audit persistence remains best-effort after business commit; no durable retry/outbox for an unavailable Identity audit store was added. PostgreSQL acceptance for this exact regression is still unverified. The strict acceptance gate remains PARTIAL and overall DoD remains 2/37 (5%).

**Acceptance IDs closed / still open:** No acceptance ID closed. SEC-02 remains PARTIAL; REL-01 remains BLOCKED.

**Next stage dependencies and concrete owner actions:** Do not repeat these tests while the same testhost startup condition persists. Continue with independent local acceptance work; retry the Venue PostgreSQL suite only after a concrete change to the testhost execution condition.
