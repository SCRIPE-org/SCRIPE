# STAGE 152 — Finance PostgreSQL audit retry acceptance

**State:** COMPLETE for this bounded acceptance slice.

**Actual stage scope:** Verify the approved committed-effect audit semantics through the real Finance PostgreSQL `DbContext`: when one `SaveChangesAsync` fails before database commit, a same-context retry preserves the pending audit EventId and refreshes its snapshot to the final tracked values, committing exactly one business row and one audit outbox row.

**Decisions and ownership:** Finance owns the payment entity and database context; Core owns the shared audit interceptor. The test injects a one-shot failure before the database write and does not change production behavior. The approved policy permits failed-save retry coalescing for an unsuccessful save attempt; a committed save remains a separate event. No cross-module transaction or Party code was added.

**Files and code changes:**

- `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`: add `Failed_save_retry_coalesces_audit_snapshot_in_finance_context` and the test-only `FailOnceRecordedPaymentSaveInterceptor`. The test changes a synthetic `RecordedPayment.Reason` after the injected failure, retries through the same Finance context, and verifies persisted final data, stable EventId, exactly one audit row, and no failed-attempt snapshot in the event.

**Before → after:** Finance had PostgreSQL audit/outbox commit and rollback evidence, but failed-save retry coalescing was only exercised through Venue and SQLite-focused tests. Finance's production context now has direct PostgreSQL acceptance for the same Core interceptor behavior.

**Production adopter / architecture:** The test uses `PostgreSqlFinanceDbContext`, Finance-owned `RecordedPayment`, Core `AuditableEntityInterceptor`, and `AuditableEntityTransactionInterceptor`. It does not reach into another module's repository or `DbContext`.

**PostgreSQL evidence:** The test uses the owner-approved disposable `SCRIPE_SHARED_SF_API_TEST` database on the development PostgreSQL server, privately loaded from the root backend development config and process-overridden only to that scratch database. PostgreSQL **18.6** was reported by a companion integration fact against the same configured development server in Stage 151; this Finance test invocation did not itself print `ServerVersion`. No connection value or payment PII was output.

**Other providers:** The full Finance suite also ran its SQL Server LocalDB facts against `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`. The new retry test is PostgreSQL-specific; equivalent Finance retry coalescing on SQL Server and Oracle remains unverified. Oracle remains NOT_RUN.

**Build and test evidence:**

- Focused command from `D:\01_PROJECTS\SCRIPE`: `dotnet test SCRIPE-Backend/tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Failed_save_retry_coalesces_audit_snapshot_in_finance_context' --logger 'console;verbosity=minimal'` — final exit 0; **1 passed, 0 failed, 0 skipped**. Two earlier attempts exposed EF Core translation failures in test verification/cleanup predicates using `Contains(..., StringComparison.Ordinal)`; those predicates were changed to provider-translatable `Contains(value)` and the final run passed.
- Full command from `D:\01_PROJECTS\SCRIPE`: `dotnet test SCRIPE-Backend/tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore --logger 'console;verbosity=minimal'` — exit 0; **50 passed, 0 failed, 0 skipped** with PostgreSQL and SQL Server LocalDB configured.
- Build used preview .NET SDK 11.0.100-rc.2 for `net10.0`; existing Pkcs NU1902/NU1903 advisories and NU1900 vulnerability-feed connectivity warnings appeared. The final build had no new xUnit analyzer warning from this test.

**Known problems and unverified claims:** This adds one real module context, not proof for every module context. Identity, Entitlements, HRMS, Party consumers, save failures after a database attempt, unknown commit outcomes, transient provider retries and Oracle still need separate evidence. The synthetic interceptor fails before SQL persistence; it proves the retry state policy but not recovery from an ambiguous network commit.

**Acceptance IDs closed / still open:** No broad gate closes. `SEC-02`, `IDEM-05`, `DB-PG`, and `DB-SS` remain PARTIAL; strict DoD remains **2/37 (5%)**.

**Party isolation:** No Party source, tests, migrations, contracts or workspace were modified.
