# Stage 39 — Finance PostgreSQL acceptance

**State:** PARTIAL — the bounded Finance PostgreSQL acceptance suite and full Finance test project pass on an isolated local PostgreSQL 18.6 scratch database. Broader Finance/outbox guarantees and provider parity remain open.

**Scope:** Execute the existing Finance provider tests that had previously stopped before assertions because VSTest could not connect to its test host. No source, migrations, or Party files were changed in this stage.

**Isolation:** Reused the Stage 38 PostgreSQL cluster stored under `05_EVIDENCE/stage38-pg-data`, bound for this run to loopback port 55434 after the earlier 55433 listener was found occupied. Created only the disposable `SCRIPE_SHARED_SF_API_20261014_TEST` database, which satisfies the Finance test fixture's local-host and name guards. The `.env.development` database `SCRIPE_SHARED` and all Party databases were not accessed. The process-only `SCRIPE_API_TEST_POSTGRESQL` override was removed after each test command; no connection value was written to the log.

| Check | Result |
|---|---|
| PostgreSQL server | 18.6; initialized cluster from Stage 38, isolated to loopback |
| Filtered Finance PostgreSQL acceptance | **3 passed, 0 failed, 0 skipped; exit 0** |
| Full Finance.Application.Tests | **34 passed, 0 failed, 0 skipped; exit 0** |
| Compilation warning | Existing `CS8602` nullable warning at `FinancePostgreSqlAcceptanceTests.cs:527`; no source fix was made in this evidence stage |
| Shared development / Party DB access | None |
| Docker / Redis runtime | Not attempted, per owner instruction |

The three PostgreSQL cases exercised duplicate receivable event delivery, two-context concurrent allocation replay and changed-payload conflict, and durable payment replay/conflict. Each test applies Finance migrations and cleans up its synthetic tenant-scoped rows. These results verify those specific PostgreSQL paths; they do not prove every payment/allocation/refund boundary, crash-after-publish outbox recovery, inbox claim behavior, all-provider behavior, or universal idempotency atomicity.

**Commands and evidence:** Working directory for both commands was `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. Each used a temporary process environment override targeting the isolated scratch database; credentials are absent because the cluster uses local test-only trust authentication.

```text
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Debug --filter "FullyQualifiedName~FinancePostgreSqlAcceptanceTests" --logger "console;verbosity=normal" -p:NuGetAudit=false
Exit 0; 3 passed, 0 failed, 0 skipped.
Evidence: 05_EVIDENCE/stage39-finance-postgresql-tests.log

dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-build --no-restore -c Debug --logger "console;verbosity=minimal"
Exit 0; 34 passed, 0 failed, 0 skipped.
Evidence: 05_EVIDENCE/stage39-finance-full-tests.log
```

**Cluster lifecycle:** `pg_ctl` could not keep the cluster daemonized beyond its shell process, so the server was run in a foreground execution session. After verification, `pg_ctl stop -m fast` reported that the foreground PID had already exited; `pg_ctl status` then confirmed that no server was running. The database directory was preserved. The next start may perform PostgreSQL automatic recovery; no files or data were removed or manually altered. An unrelated listener on port 55433 was left untouched.

**Acceptance disposition:** `FIN-02` remains PARTIAL with E3 evidence for the tested Finance PostgreSQL cases. `REL-01` moves from BLOCKED to PARTIAL: duplicate receivable delivery now has PostgreSQL evidence, while outbox crash recovery, multi-worker delivery, and InboxMessage consumption remain unverified. Strict DoD remains **2/37 (5%)** because neither acceptance gate is fully satisfied.

**Next useful work:** Verify the remaining Finance rollback/cancellation and refund concurrency gaps only where existing acceptance coverage can exercise them, then continue the outbox crash/retry audit. SQL Server and Oracle remain unverified. Keep Party ownership isolated.
