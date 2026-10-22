# PostgreSQL Acceptance Results

## Final closure update — 2026-10-21

Latest scoped passing evidence (not a blanket PostgreSQL release pass): Finance acceptance **18/18** on its named disposable scratch (Stage 313); Venue **14/14** (Stage 311); OrganizationCore HTTP/search **4/4** after the pending-candidate recall fix (Stage 310); committed-audit outbox redelivery/deduplication **2/2** (Stage 315). Individual suites cover their stated cases only; they do not prove all transactions, all tenant/PBAC/FLS combinations, production-scale search/backfill cost, or every module’s outbox ownership.

## Current Finance PostgreSQL revalidation — 2026-10-21

The Finance PostgreSQL acceptance class was rebuilt and executed under stable .NET SDK **10.0.400** (all projects target `net10.0`) against the integration tests' guarded loopback scratch database `SCRIPE_SHARED_SF_API_TEST`. The process-only `SCRIPE_API_TEST_POSTGRESQL` value was derived in memory from the development connection by replacing only the database name; no connection values were printed or persisted. The test class calls `Database.MigrateAsync()` and performs fixture-scoped cleanup; it does not drop/reset the scratch database.

Exact test command and working directory:

```powershell
dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

Result: **exit 0; 18 passed, 0 failed, 0 skipped**. The stable SDK was selected using a temporary `global.json` outside the repository and removed after the run. This is current PostgreSQL evidence for the Finance facts in that class, not SQL Server/Oracle certification or proof of every Finance behavior.

Separately, the approved CLI's read-only `scripe db status --module Finance --env development` completed with exit 0 and reported PostgreSQL **0 applied / 6 pending** on the configured shared development target. That target was not verified disposable, so no migration was applied there. This status is not a migration failure and does not contradict the scratch test result.

## Final bounded Venue reschedule check — 2026-10-21

Added test-only acceptance source: `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlReservationChangeAcceptanceTests.cs`. Its single fact exercises confirmed-reservation rescheduling, capacity transfer, durable receipt/history/audit, same-intent replay and same-key/different-payload conflict. The test project compiled, but its assertion body did not produce a result.

The test was invoked twice from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` with filter `FullyQualifiedName~VenuePostgreSqlReservationChangeAcceptanceTests`, Release configuration, `--no-restore`, one MSBuild node and `NuGetAudit=false`. The first `dotnet test` invocation selected SDK 11.0.100-rc.2; exit **1**, VSTest failed to connect to testhost after 90 seconds. The second invocation used `dotnet.exe exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll test ...`; exit **1**, the same 90-second testhost connection failure. Each matched one test assembly; **0 assertions ran**, so this is **NOT_RUN / environment-blocked**, not a failing application assertion. Both reported testhost processes exited; no migration application is claimed from these runs, and the scratch state was not rechecked. The database name was forced in-process to `SCRIPE_SHARED_SF_VENUE_TEST`; the configured host was confirmed loopback. No credential or connection-string value is included here.

This does not invalidate Stage 311’s independent Venue PostgreSQL acceptance result (**14/14**) for its covered cases. It leaves confirmed-reschedule receipt, capacity-transfer, history and audit behavior without fresh PostgreSQL runtime evidence.

Following explicit owner authorization, the official SCRIPE CLI applied `20261020215414_InitialCommunication` to `SCRIPE_SHARED_SF_COMMUNICATION_MIGRATION_20261021_TEST`. Command: `node .\SCRIPE-Dev-Tools\scripe.js db update -m Communication -p PostgreSql -e development --no-build --show-errors`; working directory `D:\01_PROJECTS\SCRIPE`; exit 0; CLI reported 100% healthy, 0 errors and 0 warnings. A separate read-only `node .\SCRIPE-Dev-Tools\scripe.js db status -m Communication --json -e development` from the same directory exited 0 and returned `status: verified`, `applied: true` for that migration. PostgreSQL server version was not emitted. This supersedes the earlier failed apply/unknown status for this scratch only. No reset or shared database operation was performed; other PostgreSQL release gates remain partial.

**Latest Stage 280 checkpoint (2026-10-20):** The historical Stage 232 HTTP hierarchy/fuzzy-search fact remains evidence for that one test case only. The current three-test `OrganizationCoreLookupHierarchyHttpTests` class is not verified: one run failed during Identity migration with `42P07`, and a separate scratch run did not reach assertions. An elevated read-only EF check on the named current scratch target found the configured `localhost:5432` endpoint refusing connections. Current Core Search/lookup unit revalidation built successfully but VSTest could not connect to its testhost after 300 seconds, so no assertions ran (exit 1). `scripe db status` now returns unknown/nonzero instead of interpreting unavailable migration history as applied. See [Stage 280](../01_STAGE_REPORTS/STAGE_280_API_SEARCH_AND_CLI_MIGRATION_STATUS_GATE_2026-10-20/STAGE_280_API_SEARCH_AND_CLI_MIGRATION_STATUS_GATE_2026-10-20.md).

**Stage 232 update:** The OrganizationCore provider-level PostgreSQL results below remain valid for their named facts. One actual HTTP search fact passed **1/1, exit 0** on the API scratch for Arabic/fuzzy matching, hierarchy scoping before count/results, and permission denial. API startup logged a Finance migration conflict (`customer_invoices` already exists) and invoked PartyKernel migrations/seeding; the scratch's final migration state is unknown and it must not be reused as a clean baseline. This is not Party-isolation evidence, and the separate FLS-by-field HTTP fact remains NOT_RUN. See [Stage 232](../01_STAGE_REPORTS/STAGE_232_FINANCE_MIGRATION_AND_HTTP_ACCEPTANCE_CHECK_2026-10-17/STAGE_232_FINANCE_MIGRATION_AND_HTTP_ACCEPTANCE_CHECK_2026-10-17.md).

**Provider priority:** PostgreSQL. **Overall result:** selected behaviors pass; PostgreSQL-first release acceptance is not closed. The strict DoD remains **2/37**.

## Stage 222: Finance-owned queue schema

The owner approved superseding ADR-009 with ADR-011, assigning outbox/inbox migration ownership to each module. Finance’s generated PostgreSQL migration now creates `finance.inbox_messages` and `finance.outbox_messages` with keys and processed-time indexes. The change was generated through `scripe db add-migration`, not hand-authored. A deliberate empty migration records the snapshot transition from previously excluded entities; the next generated migration creates the tables. The temporary model override used to generate that transition was removed before final migration generation.

The Finance Release build passed with 13 warnings and 0 errors. Stage 222's full `FinancePostgreSqlAcceptanceTests` class passed **16/16, exit 0**, and applied migrations through the test fixture. Stage 225 then aligned `PostgreSqlFinanceDbContext` with this migration ownership and reran the expanded class: **17/17, exit 0**. Runs used the approved `SCRIPE_SHARED_SF_API_TEST` loopback scratch; the Stage 225 run did not emit PostgreSQL version. Stage 218 previously recorded 18.6 for the same named target. Credentials and connection values were not logged. This closes the Finance PostgreSQL missing-table scenario on that scratch only. Other module migration histories and Finance SQL Server/Oracle migrations remain unverified. `Down` drops both tables and requires a data-preservation plan before rollback.

## Stage 226: OrganizationCore-owned queue schema and search regression

The OrganizationCore snapshot transition and table migration were generated through `scripe db add-migration`; `PostgreSqlOrganizationCoreDbContext` now reports migration ownership so the Core initializer skips this provider context. On a new loopback disposable database (`SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST`), the full `OrganizationCorePostgreSqlAcceptanceTests` class applied all migrations and passed **7/7, exit 0**, reporting PostgreSQL **18.6**. It also reverified audit retry, scoped/fuzzy lookup and query-plan behavior. The plan fact exercised 5,001 synthetic branches and used the tenant-leading candidate-term index; exact measurements and limitations are in the Stage 226 report.

## Stage 224: operation namespace separation

The Finance PostgreSQL acceptance fact `Same_key_is_isolated_across_payment_and_allocation_operation_namespaces` passes **1/1, exit 0**. It sends a same-tenant/same-key payment and allocation through their real handlers, retries each independently, and checks one durable row per owning table plus matching payment/invoice totals. The current test output does not emit the server version; PostgreSQL 18.6 was recorded for the same named scratch in Stage 218. This is a bounded Finance behavior, not global key-retention/fingerprint certification.

## Runtime evidence

| Slice | Runtime evidence | Result and boundary |
|---|---|---|
| Finance permission on replay | Stage 218 reports PostgreSQL **18.6**, focused same-key replay after permission revocation. Exact filter: `RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult`. | **1/1, exit 0.** Revoked permission returns Forbidden and does not disclose stored payment result. Does not prove every permission/feature/quota/FLS path. |
| Finance allocation/refund permission on replay | Stage 221 added PostgreSQL scratch facts for allocation and refund, each authorizing the initial mutation and replaying the same key after permission revocation. | **2/2, exit 0**, test duration 3.1923 seconds. Both return Forbidden and leave exactly one business effect with the expected balances. Target: `SCRIPE_SHARED_SF_API_TEST`; this run did not print the server version. |
| Finance acknowledgment loss | Stage 219: same intent/key retried in a fresh context after a test interceptor throws after save. | **1/1, exit 0.** Exactly one durable payment remains and retry is identified as replay. Application-boundary simulation only; no process crash/network partition simulation. Stage 218 separately emitted PG 18.6 on same named scratch target. |
| Finance project | Stage 219, PostgreSQL facts enabled. | **48 passed, 0 failed, 6 skipped, exit 0.** Skips were SQL Server LocalDB opt-in facts. |
| Venue | Stage 213 full provider-enabled Venue test project. | **563 passed, 0 failed, 0 skipped, exit 0** across PostgreSQL and SQL Server LocalDB. The report does not emit PostgreSQL version. Separate dashboard facts include Venue receipt/transaction/replay/race/audit cases; see dashboard and stage records. |
| OrganizationCore search | Stage 226 fresh scratch full provider-backed acceptance class. | **7/7, exit 0** on PostgreSQL 18.6, including transaction, FLS, tenant/hierarchy, fuzzy matching, index plan, and audit retry. This is bounded branch search, not Party contacts. |
| OrganizationCore audit retry | Stage 216 current evidence. | PostgreSQL **1/1**, paired with SQL Server LocalDB 1/1; Oracle not run. |
| HRMS audit retry | Stage 217. | PostgreSQL **18.6, 1/1**. Other provider facts not run for this behavior. |
| HRMS email/IDN search | Stage 175, registered HTTP path. | PostgreSQL scratch evidence: alternate IDN spelling returns tenant row despite foreign-tenant duplicate; email-restricted caller receives zero rows and count. This is one HRMS-owned field-specific adopter. |
| CatalogPricing | Stage 295 ran the quote-calculation and pending-snapshot capture facts against guarded loopback scratch `SCRIPE_SHARED_SF_CATALOG_TEST`, stable SDK 10.0.400, Release, `--no-build --no-restore -m:1`. | **2/2, exit 0.** Verifies normalized durable replay, same-key/same-payload concurrent winner recovery, changed-payload conflict, current-scope replay, and one persisted snapshot plus lines. Stage 193 separately reports full project **126/126** across PostgreSQL and SQL Server LocalDB. These results do not close queue-collision/rollback or Oracle runtime coverage. |
| Audit/outbox/inbox | Dashboard records PostgreSQL initializer, Venue→Identity redelivery, duplicate delivery, transactional audit commit/rollback and failed-save retry facts. | Selected assertions pass; no blanket claim of all module outbox/inbox, consumer concurrency, audit/quota atomicity or every delivery failure mode. |

## Exact reproducible Finance commands from retained reports

Stage 218 focused command (replace placeholder with the recorded project path; it is intentionally shown without connection values):

```powershell
dotnet test <Finance.Application.Tests.csproj> -c Release --no-restore --filter 'FullyQualifiedName~RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult' --logger 'console;verbosity=detailed' --disable-build-servers -m:1
```

Stage 218 class command:

```powershell
dotnet test <Finance.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal' --disable-build-servers -m:1
```

Stage 219 focused command:

```powershell
dotnet test <Finance.Application.Tests.csproj> -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~RecordPayment_CommitAcknowledgmentLoss_ReplayReturnsTheSingleCommittedPayment' --logger 'console;verbosity=normal'
```

Stage 219 full project command:

```powershell
dotnet test <Finance.Application.Tests.csproj> -c Release --no-build --no-restore --disable-build-servers -m:1 --logger 'console;verbosity=minimal'
```

Stage 221 focused command:

```powershell
dotnet test <Finance.Application.Tests.csproj> -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~AllocatePayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult|FullyQualifiedName~RefundPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult' --logger 'console;verbosity=normal'
```

The run used .NET SDK 10.0.400 and the guarded disposable catalog `SCRIPE_SHARED_SF_API_TEST`; its connection value was not emitted. An initial refund run failed in cleanup because `finance.outbox_messages` did not exist. The final passing test uses cleanup scoped to its synthetic Finance fixture marker. No raw SQL or migration was applied by the test.

The retained reports state .NET SDK 10.0.400 and the exact guarded disposable catalog `SCRIPE_SHARED_SF_API_TEST`; values were derived in process and not emitted. Do not run these commands as part of this documentation-only closure.

## Open PostgreSQL-first checks

### Stage 231 — Core search unit verification attempt

The existing `Core.Application.Tests.Search` filter passes **52/52, exit 0** under stable .NET SDK **10.0.400**, with runtime **.NET 10.0.13**. The successful run was outside the sandbox and reused the compiled `net10.0` assembly. Earlier sandboxed runs under SDK 11.0.100-rc.2 and SDK 10.0.400 both aborted before discovery after a 90-second testhost connection timeout (**exit 1, zero tests**), demonstrating that sandbox process isolation caused the runner failure. This closes shared helper unit verification but is not provider-backed or Party adoption evidence. Exact commands and invocation details are in [Stage 231](../01_STAGE_REPORTS/STAGE_231_CORE_SEARCH_VERIFICATION_TESTHOST_BLOCKER_2026-10-17/STAGE_231_CORE_SEARCH_VERIFICATION_TESTHOST_BLOCKER_2026-10-17.md).

- Full requirement-by-requirement closure of durable idempotency across all module mutations, stable key namespaces, fingerprint versioning, conflict semantics, quotas, receipts, audit and outbox atomicity.
- Current-authority replay, tenant/PBAC/FLS coverage across every adopter and response-loss behavior beyond named Finance cases.
- Venue automatic transient/deadlock retry and remaining collision/partial-migration cases.
- Complete Search acceptance: Arabic/English profile coverage, Unicode edges, exact/prefix/token/fuzzy performance, deterministic paging, and query-level security/count leakage across each intended module.
- Audit/outbox/inbox failure, redelivery, concurrency and transaction coupling for all required module owners.
- PostgreSQL schema/migration status across the full required module set at the final source state. No new database command was run during the release checkpoint.
- Other-module outbox/inbox migration correctness and cross-provider Finance migrations remain open. Finance PostgreSQL is covered by Stage 222 on one disposable scratch. The generated `Down` migration drops queued data; deployments with tables that exist outside migration history require reconciliation before applying the create migration.

## Provider separation

PostgreSQL selected facts are runtime evidence only for their exact tests and targets. SQL Server evidence is separately documented; the current Finance SQL Server migration defect is not cured by PostgreSQL. Oracle current runtime behavior is **NOT_RUN**. Cross-provider certification remains open.

## Latest Finance PostgreSQL result — Stage 229

The current Finance PostgreSQL acceptance class passed **17/17, 0 failed, 0 skipped, exit 0** under stable .NET SDK 10.0.400 on the guarded loopback scratch `SCRIPE_SHARED_SF_API_TEST`. It covers payment/refund replay and changed-payload conflict, concurrent requests, current-permission replay, audit commit/rollback, legacy-schema initializer compatibility and outbox delivery. PostgreSQL version was not emitted by this run. The final Finance Infrastructure Release build passed **0 warnings, 0 errors** after the provider-ownership correction. No PostgreSQL-specific source changed in the later SQL Server migration-generation attempt; the SQL Server queue migrations remain unresolved.


The final bounded test-tree scan found no Communication-specific PostgreSQL acceptance suite. Existing Communication tests are application-level tests, and the API integration fixture registers PostgreSQL Communication contexts; neither fact verifies Communication HTTP behavior or provider-backed business flows. Treat the CLI migration/status result above as schema-application evidence only.
## Final bounded reconciliation — 2026-10-21

The final package records selected PostgreSQL acceptance, not a blanket provider release pass. Confirmed results in the current stage ledger are Finance 18/18 (Stage 313), Venue 14/14 (Stage 311), OrganizationCore HTTP/search 4/4 (Stage 310), committed-audit redelivery/deduplication 2/2 (Stage 315), and official CLI apply plus read-only CLI status for Communication migration `20261020215414_InitialCommunication` on `SCRIPE_SHARED_SF_COMMUNICATION_MIGRATION_20261021_TEST` (Stage 317). The Communication apply command exited 0 and the read-only status reported verified/applied; its server version was not emitted.

These results cover only the named cases and scratch databases. They do not certify every module’s schema, all tenant/PBAC/FLS combinations, all audit/inbox delivery failures, production-scale search/backfill behavior, or SQL Server/Oracle. No PostgreSQL suite was rerun during final reconciliation because no relevant source change occurred. Historical strict DoD remains **2/37**.


## Current OrganizationCore PostgreSQL acceptance — 2026-10-22

The current `OrganizationCorePostgreSqlAcceptanceTests` suite passed **8/8, 0 failed, 0 skipped, exit 0** in **6m38s** against the dedicated loopback target `SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST`. The fixture applied migrations and cleaned up within that test database. SDK: stable **10.0.400**. The output did not report the PostgreSQL server version.

Command from `SCRIPE-Backend`:

```powershell
dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

Executed cases: failed-save audit retry coalescing; branch search transaction isolation; PostgreSQL wildcard literal handling; bounded/stable pagination; tenant scope before count and pagination; typo-tolerant fuzzy search with scope before ranking/count; truncated authorized-candidate signaling; and use of a tenant-leading PostgreSQL candidate index. This result supersedes the earlier statement that the current OrgCore provider suite was not verified. It does not imply platform-wide PostgreSQL acceptance, full FLS coverage, or closure of the Oracle migration/snapshot issue.