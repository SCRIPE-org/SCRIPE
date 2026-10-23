# STAGE 177 — PostgreSQL Audit / Outbox Replay Check

**State:** PARTIAL — one central audit replay fact passed; the Venue-to-central failure/redelivery fact did not reach assertions because the local PostgreSQL connection was reset during test-host migration setup.

**Actual stage scope:** Execute existing PostgreSQL integration facts for central committed-audit redelivery and Venue-owned outbox delivery into central audit. No source implementation changed in this stage.

**Decisions and ownership:** The API integration fixture and the Venue test each have exact loopback scratch-name guards. The API connection was retargeted in-process to `SCRIPE_SHARED_SF_API_TEST`; the Venue connection was retargeted in-process to `SCRIPE_SHARED_SF_VENUE_TEST`. The configured development database name was not used. No Party source or database target was selected.

**Files and real code changes:** No production or test source changed during this stage. Existing source under review: `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs`, `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessorJob.cs`, and `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs`.

**Before → after behavior:** Not applicable; this stage executed existing tests only.

**Production adopter / module impact:** The passing fact exercises `PostgreSqlIdentityDbContext` outbox processing and central Identity audit persistence. It serializes one `EntityChangeAuditCommittedEvent`, stores two outbox messages with the same event payload, runs the processor, and asserts both messages are processed once while exactly one audit row persists. It does not exercise a publish-failure/redelivery path.

**Security, architecture and Party compatibility:** The successful replay fact supports deduplication of the same committed audit event in the tested Identity/PostgreSQL path. It does not establish audit commit semantics for every module context or Party consumer. The separate Venue test's sensitive-sentinel/log-redaction assertions did not execute. No Party source was changed.

**PostgreSQL evidence:**

| Fact | Command / target | Result |
|---|---|---|
| Central audit duplicate-event redelivery | `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~Outbox_processor_delivers_redelivered_committed_audit_once"` from `SCRIPE-Backend`; guarded `SCRIPE_SHARED_SF_API_TEST` | PASS, 1 passed, 0 failed/skipped, exit 0; 1m50s test duration. |
| Venue PostgreSQL → central audit, injected post-commit acknowledgement loss, redaction and redelivery | `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once"` from `SCRIPE-Backend`; guarded `SCRIPE_SHARED_SF_API_TEST` + `SCRIPE_SHARED_SF_VENUE_TEST` | FAIL before test assertions, 0 passed / 1 failed, exit 1. During API fixture startup, Npgsql received `IOException: An existing connection was forcibly closed by the remote host` while reading Identity migration history. The test method body did not run. |

The PostgreSQL server version was not emitted by the passing fact. A single read-only local check after the failure found the configured loopback port unreachable; querying Windows service state failed because this process could not open the Service Control Manager. The Venue test was not retried under unchanged conditions. The connection failure is an environment/test setup blocker, not evidence that the Venue assertions passed or that application behavior failed.

**Other provider status:** SQL Server Venue outbox fact: NOT_RUN in this stage. Oracle: NOT_RUN. The earlier SQL Server/Oracle status in the ledger is unchanged.

**Build and test evidence:** The targeted API integration assembly was reused with `--no-build`; the PostgreSQL test outputs report actual test counts and exit codes above. No new build, migration generation, source edit, or database cleanup was run in this stage.

**Known problems and unverified claims:** The current local PostgreSQL listener is not reachable at the configured loopback port at checkpoint time; Windows service-state inspection is permission-blocked. Sensitive failure redaction and Venue audit outbox redelivery remain NOT_VERIFIED at runtime. This stage's generic duplicate-event test is not a substitute for the Venue failure test. No PostgreSQL version is established here.

**Acceptance IDs closed / still open:** `REL-01`, `SEC-02`, `DB-PG`, `VEN-02`, and `FINAL-01` remain PARTIAL/BLOCKED as recorded; this stage does not close an original DoD gate. Strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue independent frontend/architecture checks while PostgreSQL is unavailable. Resume the Venue audit integration fact only after the already-approved local PostgreSQL listener is reachable again; do not restart or alter an unknown service/data directory, and do not route the test to the configured development database.
