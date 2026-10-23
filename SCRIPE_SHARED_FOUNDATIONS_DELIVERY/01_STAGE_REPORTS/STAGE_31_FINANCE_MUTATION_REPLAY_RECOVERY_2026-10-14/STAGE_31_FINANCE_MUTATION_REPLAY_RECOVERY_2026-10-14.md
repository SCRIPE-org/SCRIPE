# Stage 31 — Finance Mutation Replay and Failed-Save Recovery

**State:** IMPLEMENTED AND UNIT-VERIFIED; PostgreSQL acceptance remains NOT_RUN in this execution.

**Actual stage scope:** Close verified Finance idempotency recovery gaps for payment, receipt, and refund writes after a failed save. Preserve the module-owned transaction, key, payload, and Result conventions.

**Decision and ownership:** Finance remains the owner of its payment, receipt, refund, and EF tracker state. A generic provider unique-violation signal is not treated as proof that the idempotency index was hit. A handler re-queries the caller key and replays only a semantically matching committed winner. If no winner exists, it preserves the original persistence error (or the existing concurrency result where applicable).

**Files and behavior changes:**

- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Commands/FinanceCommandHandlers.cs` — `RecordExternalPaymentCommandHandler` and `IssuePaymentReceiptCommandHandler` now discard failed tracked state, replay a matching key winner, return an operation conflict for a changed payload, and rethrow the original unique-constraint failure when no idempotency winner exists. `RefundPaymentCommandHandler` now clears failed tracker state and recovers a same-key winner after row-version concurrency; it replays only matching payment/invoice/amount/reason/reference facts, conflicts on a changed payload, and preserves the stale-concurrency result when no winner exists. Refund unique violations also clear state and rethrow when no key winner exists. Other save exceptions clear failed tracked state and propagate.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Commands/FinanceCommandHandlersTests.cs` — adds regression coverage for original exception identity on unrelated payment/receipt unique errors, matching/mismatching receipt winner replay, changed payment payload conflict after a competing unique-key winner, and refund matching/mismatching/no-winner recovery after concurrency failure.

**Before → after:** A generic unique violation could be reported as an idempotency conflict even when no receipt/payment with that key existed. Refund concurrency returned stale immediately without clearing tracked changes or checking for a same-key committed winner. These paths now distinguish the key winner from an unrelated constraint and recover a refund replay after a concurrency loss.

**Production adopter / module impact:** Finance only. No Core persistence contract, migration, schema, or shared receipt framework was added. Existing business keys remain tenant-scoped by the module's unique indexes and query filters.

**Security, architecture, and Party compatibility:** Existing permission, tenant, record-scope, and payload checks execute before replay. Cleanup uses Finance's own unit of work and FinanceDbContext. No Party source, tests, migrations, or database were touched. Git provenance of the broader active worktree remains unverified; no Git mutation was made in this stage.

**PostgreSQL evidence:** NOT_RUN for this stage. Sanitized API development configuration identifies PostgreSQL on loopback port 5432 and the shared development database name `SCRIPE_SHARED`; that database was not accessed. Read-only checks found the PostgreSQL 18 service stopped and the configured port closed. One elevated `Start-Service` attempt failed because this execution context could not open the Windows service. The Finance test variable `SCRIPE_API_TEST_POSTGRESQL` was unset, so the three PG acceptance facts skipped. No migrations, database reads, or writes were run.

**Other providers:** SQL Server and Oracle NOT_RUN for this change.

**Build and test evidence:** Working directory `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

- Regression-first run before the relevant handler fixes: exit 1, 3 failed / 0 passed. Receipt did not rethrow an unrelated unique error; refund did not replay or return changed-payload conflict after the concurrency loss. The focused transcript is in the evidence log.
- Focused post-fix run: `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~UniqueViolation|FullyQualifiedName~Refund_ResolvesConcurrentSameKeyWinnerAfterConcurrencyFailure" --logger 'console;verbosity=minimal'`; exit 0, 8 passed / 0 failed / 0 skipped.
- Full Finance suite against the freshly built test assembly: `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-build --no-restore -c Debug --logger 'console;verbosity=minimal'`; exit 0, 31 passed / 0 failed / 3 skipped / 34 total. Skips were allocation race, duplicate receivable delivery, and payment replay/concurrency because PostgreSQL configuration was absent.
- The compile-enabled focused run emitted existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 and CS8602 at `FinancePostgreSqlAcceptanceTests.cs:527`. These remain unresolved and outside this slice.

Sanitized command/result transcript: `../../05_EVIDENCE/stage31-finance-payment-unique-error-classification.log`.

**Independent review:** A read-only review found no concrete correctness gap in the handler changes. Its two suggested branch tests (receipt mismatched winner and refund concurrency with no winner) were added and pass in the final focused run.

**Known problems and unverified claims:** The unit tests use substituted repositories/unit-of-work and do not prove provider transaction rollback, unique-index diagnostics, two-context concurrency, or durable response-loss replay. Live PostgreSQL tests remain required. SQL Server and Oracle behavior remains unverified. Existing `FinanceCommandHandlersTests` do not prove tenant database filters in provider execution.

**Acceptance IDs:** FIN-02 remains PARTIAL; IDEM-03/IDEM-05 remain PARTIAL/BLOCKED as recorded. No acceptance gate was promoted. Overall strict DoD remains **2/37 — 5%**.

**Next dependency:** Restore authorized access to the existing PostgreSQL service, then run the already-defined Finance PostgreSQL acceptance filter against the approved isolated scratch database. Do not target `SCRIPE_SHARED` or Party databases.
