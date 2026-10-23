# PostgreSQL Acceptance Results

## Current-source result — 2026-10-22 (supersedes initial stale-scratch failures)

The exact `SCRIPE_SHARED_SF_*_TEST` scratch databases for Finance, Venue, CatalogPricing and OrganizationCore were recreated after loopback/owner/zero-session preflight and migrated with `scripe db update`. Current-source Release acceptance then passed: Finance **18/18**, Venue **14/14**, Venue reschedule **1/1**, CatalogPricing **4 passed / 2 SQL Server-only skipped**, OrganizationCore **8/8**, OrganizationCore API HTTP **4/4**, and Core lookup registry unit tests **41/41**. Full backend Release solution build passed **54 warnings / 0 errors**. Full command, database, warning and limitation details: [PostgreSQL regenerated-baseline acceptance milestone](POSTGRESQL_REGENERATED_BASELINES_ACCEPTANCE_2026-10-22.md).

One test-only Venue correction was required after its first Release run: three audit tests counted all rows in a shared outbox table while test facts ran concurrently. They now scope audit events by their own serialized entity ID. Rebuild and rerun passed. This does not establish broad all-module runtime acceptance, HTTP Search acceptance, SQL Server/Oracle runtime, or complete security coverage.

## Regenerated-baseline runtime recheck — 2026-10-22

After replacing all 17 modules' migration source with SCRIPE CLI-generated `Initial` baselines, current-source PostgreSQL tests were run against the explicitly named loopback scratch databases. Results supersede any implication below that the regenerated baselines had no runtime attempt:

| Suite | Exact invocation | Result | Interpretation |
|---|---|---|---|
| Finance | `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Debug --no-build --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests'` | **18/18 passed, exit 0** | Existing compiled Finance acceptance assembly against `SCRIPE_SHARED_SF_API_TEST`; test class applied its migration path. The migration-source rebuild preceded this run, but this test assembly was not rebuilt in the same command, so this is not final-source compilation evidence. |
| Core entity lookup | `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Debug --no-build --no-restore --filter 'FullyQualifiedName~EntityLookupRegistryTests'` | **41/41 passed, exit 0** | Unit evidence only; no provider runtime behavior. |
| Venue provider acceptance | `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Debug --no-build --no-restore --filter 'FullyQualifiedName~VenuePostgreSqlAcceptanceTests'` | **14/14 passed, exit 0** | Existing compiled assembly and named Venue scratch before reset attempt; not final-source Release evidence. |
| Venue reservation-change acceptance | `node SCRIPE-Dev-Tools/scripe.js db reset -m Venue --confirm -e development`, then the pending focused test was not rerun | **Reset exit 1** | SCRIPE CLI rollback step exited successfully, but reapplying the new baseline failed with PostgreSQL `42P07` because `booking_idempotency_records` already existed outside the new migration history. The CLI reset rolls migration history back/reapplies; it does not remove orphan tables. No ad hoc SQL or physical database drop was performed. Reservation-change behavior remains unverified. |
| CatalogPricing | `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Debug --no-build --no-restore --filter 'FullyQualifiedName~CatalogPricingPostgreSqlAcceptanceTests'` | **4 passed, 2 skipped, 0 failed; exit 0** | Existing compiled assembly. Skips are SQL Server-specific. Not final-source compilation evidence. |
| OrganizationCore | `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Debug --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests'` | **8/8 passed, exit 0** | Existing compiled assembly. Not final-source compilation evidence. |
| CatalogPricing Release build + PostgreSQL suite | `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~CatalogPricingPostgreSqlAcceptanceTests'` | **Build succeeded; tests failed 4, passed 0, skipped 2; exit 1** | Current source compiled. All four PostgreSQL cases stopped at migration setup with `42P07: relation "catalog_items" already exists`; assertions did not run. SQL Server tests skipped because their opt-in environment was absent. |
| OrganizationCore Release build + PostgreSQL suite | `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests'` | **Build succeeded; tests failed 8, passed 0, skipped 0; exit 1** | Current source compiled. All eight cases stopped at migration setup with `42P07: relation "inbox_messages" already exists`; search, tenant/FLS and audit assertions did not run. |

The CatalogPricing and OrganizationCore test connection strings were derived in process from the development configuration only after verifying the configured provider was PostgreSQL, the host was loopback, and the configured database was `SCRIPE_SHARED`; only the test process received the respective named scratch target. No credentials were printed or persisted. The scratch schemas are stale relative to regenerated `Initial` baselines. The documented SCRIPE reset does not physically remove objects absent from EF history, so these errors do **not** establish application assertion failures, but they prevent current-source runtime acceptance. Do not rerun unchanged suites against these same stale schemas. A clean scratch database provisioned through an approved database-creation path is required to finish these migrations/tests.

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

## 2026-10-22 — Venue PostgreSQL audit/outbox focused rerun

The combined PostgreSQL audit/outbox filter previously completed **6/7 passed, 1 failed, exit 1**. The failing fact was `Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once`; it failed during `Database.MigrateAsync()` with PostgreSQL `42P07` (`booking_idempotency_records` already exists), before reaching the outbox assertions. Current test source already sets `SearchPath="venue,public"` in `CreateVenueContext` (lines 400-412); therefore the earlier missing-search-path hypothesis is falsified. The exact collision root cause remains unverified.

A bounded isolated rerun used only the approved loopback disposable targets `SCRIPE_SHARED_SF_API_TEST` and `SCRIPE_SHARED_SF_VENUE_TEST`, derived in memory from the API development setting without printing its value. Both invocations used the exact filter below and `--no-build`:

```powershell
dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --filter 'FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once' --logger 'console;verbosity=normal'
```

The first invocation exited **1** because VSTest could not connect to its testhost after 90 seconds. One retry set `VSTEST_CONNECTION_TIMEOUT=180`; it also exited **1** after 180 seconds without test discovery/results. The reported testhost processes were no longer present on read-only process inspection. These are **runner-aborted, zero-test-result** invocations, not assertion failures and not passes. No test code or production code changed during these invocations. Do not claim Venue→Identity PostgreSQL outbox redelivery is currently verified by this checkpoint; the earlier 6/7 aggregate leaves this fact failed and unresolved.

### Bounded runner follow-up — 300-second testhost timeout

A third and final bounded invocation of the same Venue PostgreSQL fact used `VSTEST_CONNECTION_TIMEOUT=300` and the same no-build filter. It exited **1** after 300 seconds with “vstest.console process failed to connect to testhost”; no test count or assertion result was produced. The reported testhost PID was absent on immediate process inspection. The approved scratch target names were the same; no reset occurred. Do not treat this as a pass or test assertion failure, and do not retry this runner path absent a changed testhost/runtime condition.

## Current-source Venue audit/outbox retry acceptance — 2026-10-22

The focused PostgreSQL fact `Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once` passed **1/1, 0 failed, 0 skipped, exit 0** against loopback disposable targets `SCRIPE_SHARED_SF_VENUE_TEST` and `SCRIPE_SHARED_SF_API_AUDIT_20261022_TEST`. The Venue context applied/verified its migrations, the first delivery committed the central audit then simulated a lost acknowledgement, the retry completed, and the final central audit row count remained one. The PostgreSQL server version was not emitted.

Command from `SCRIPE-Backend`:

```powershell
dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once' --logger 'console;verbosity=minimal' --logger 'trx;LogFileName=venue-audit-redelivery-targeted.trx' --results-directory $env:TEMP\scripe-shared-foundations-testresults
```

The API and Venue test connection values were derived in process from the development configuration and replaced with the exact guarded scratch database names; no connection values were printed or written to this package. The initial attempt used a Venue database name rejected by the test's exact-target safety guard and is not acceptance evidence. The final run compiled the changed integration-test project, then passed. Existing NU1902/NU1903 dependency advisories and EF1002 test-helper warning were emitted; no dependency versions were changed. This is one selected Venue-to-central-audit path only, not all-module outbox certification.

The test fault injector is now scoped to the event ID under test rather than the first domain event in a potentially non-empty outbox batch. This prevents earlier pending rows from consuming the synthetic lost-ack failure. Production dispatch behavior was not changed.

### Audit/outbox test-class verification after guard correction — 2026-10-22

The complete `CommittedEntityAuditPostgreSqlTests` class passed **3 passed, 0 failed, 1 skipped; exit 0**. The skipped fact is the Venue SQL Server variant because `SCRIPE_VENUE_SQLSERVER_TEST` was intentionally unset; this is **NOT_RUNTIME_VERIFIED**, not a SQL Server pass. The three executed PostgreSQL facts passed against the guarded API/Venue scratch targets. The build included the corrected test attribute; PostgreSQL server version was not emitted. The standalone targeted Venue lost-ack/redelivery fact also passed **1/1** before the full class run.

Exact command from `SCRIPE-Backend`:

```powershell
dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore --filter 'FullyQualifiedName~CommittedEntityAuditPostgreSqlTests' --logger 'console;verbosity=minimal' --logger 'trx;LogFileName=committed-audit-postgresql-final.trx' --results-directory $env:TEMP\scripe-shared-foundations-testresults
```

The SQL Server test is now conditionally skipped when its approved LocalDB scratch setting is absent instead of failing before execution under the PostgreSQL-only availability guard. This classification fix does not provide SQL Server runtime evidence.

## Current-source OrganizationCore lookup/search HTTP acceptance — 2026-10-22

The existing `OrganizationCoreLookupHierarchyHttpTests` class passed **4/4, 0 failed, 0 skipped; exit 0** against the guarded loopback API PostgreSQL scratch `SCRIPE_SHARED_SF_API_AUDIT_20261022_TEST`. The cases exercised candidate-window truncation signaling; hierarchy scope before count/results; FLS-hidden email non-disclosure across search and by-ID resolution; and platform-operator authorization plus bounded legacy-index backfill. The PostgreSQL server version was not emitted. This is an actual API-host/PostgreSQL test path for the OrganizationCore adopter; it does not establish Party-owned adoption or every module's search security.

Exact command from `SCRIPE-Backend`:

```powershell
dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal' --logger 'trx;LogFileName=orgcore-lookup-hierarchy-http.trx' --results-directory $env:TEMP\scripe-shared-foundations-testresults
```

The test connection was derived in process from the development configuration and pointed only to the guarded named scratch; no connection value was printed or persisted. This test run reused the Release integration-test assembly compiled during the immediately preceding audit/outbox test correction. There were no source changes between that compile and this test execution.

## HRMS regenerated-baseline migration test alignment — 2026-10-22

The HRMS PostgreSQL migration acceptance test previously asserted two historical migration IDs that no longer exist after the official clean `Initial` baseline regeneration. The assertion now checks for the provider-generated `*_Initial` migration and retains the behavioral checks that migration creates empty module-owned Outbox and Inbox tables. This updates test expectations to current migration source without changing migrations or production behavior.

Command from `SCRIPE-Backend`:

```powershell
dotnet test tests\Hrms.Application.Tests\Hrms.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~HrmsPostgreSqlMigrationAcceptanceTests' --logger 'console;verbosity=minimal'
```

Result: **exit 0; 0 passed, 1 skipped, 0 failed**. The test project compiled. Runtime was skipped because the dedicated `SCRIPE_HRMS_MIGRATION_POSTGRESQL_TEST` target was not configured in the process. Therefore this is compile/guard evidence only; HRMS migration application and queue-table runtime verification remain **NOT_RUN** by this command.

### HRMS regenerated-baseline PostgreSQL runtime acceptance — 2026-10-22

After creating the uniquely named loopback scratch `SCRIPE_HRMS_MIGRATION_TEST_20261022` (configured source was verified as loopback `SCRIPE_SHARED`; current role had `CREATEDB`; target absence was verified), the guarded HRMS migration fact applied the current provider migration through EF and passed **1/1, exit 0**. It verified an applied `*_Initial` migration and that both module-owned Outbox and Inbox sets are queryable and empty. Database creation was limited to the test database lifecycle; no schema/business SQL, shared development migration, or seed operation was performed. PostgreSQL version was not emitted by the passing test output.

Exact command from `SCRIPE-Backend` (with `SCRIPE_HRMS_MIGRATION_POSTGRESQL_TEST` set in-process to the named scratch):

```powershell
dotnet test tests\Hrms.Application.Tests\Hrms.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~HrmsPostgreSqlMigrationAcceptanceTests' --logger 'console;verbosity=normal'
```

Result supersedes the preceding 0-pass/1-skip compile-only run. This closes only HRMS current-baseline migration application and queue-table creation on this PostgreSQL scratch; HRMS business-flow, concurrency, audit delivery, and other provider runtimes remain separate.

## HRMS lookup adopter unit verification — 2026-10-22

The focused current-source HRMS lookup provider and hierarchy repository tests passed **24/24, 0 failed, 0 skipped; exit 0**. They cover provider-level restricted-field fail-closed behavior, email aliases (including valid IDN ASCII/Unicode forms), safe resolution projections, and repository tenant/hierarchy/deleted-record scoping. This is unit/application evidence (E2), not a PostgreSQL assertion. Separate historical Stage 175 PostgreSQL evidence records the registered HRMS HTTP email/IDN search and restricted-field behavior; it remains scoped to that adopter and is not a fresh rerun.

Exact command from `SCRIPE-Backend`:

```powershell
dotnet test tests\Hrms.Application.Tests\Hrms.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~HrmsStaffLookupProviderTests|FullyQualifiedName~HrmsStaffLookupHierarchyRepositoryTests' --logger 'console;verbosity=minimal'
```

## Identity shared-lookup adopter contract verification — 2026-10-22

The current Identity user/admin lookup provider and hierarchy repository tests passed **63/63, 0 failed, 0 skipped; exit 0**. Coverage includes fail-closed protected-field matching/counting, safe by-ID resolution projection, repository-consistent search, tenant hierarchy scope, current row ownership/paging, email privacy, and Unicode/ASCII email-domain alias handling. These are unit/repository tests; they do not replace PostgreSQL HTTP acceptance for every Identity path.

Exact command from `SCRIPE-Backend`:

```powershell
dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~IdentityUserLookupProviderTests|FullyQualifiedName~IdentityAdminLookupProviderTests|FullyQualifiedName~IdentityUserLookupHierarchyRepositoryTests' --logger 'console;verbosity=minimal'
```

The test project rebuilt successfully. NU1902/NU1903 package advisories were emitted; no package versions were changed.

## All-module PostgreSQL baseline application — 2026-10-23

The official SCRIPE CLI applied the current PostgreSQL `Initial` migration for every registered backend module to a newly created loopback-only scratch database, `SCRIPE_SHARED_SF_ALLMODULES_20261023_TEST`. Source configuration was checked in process: PostgreSQL provider, loopback host, configured base database `SCRIPE_SHARED`, current role `CREATEDB`, and target database absent. Only the physical test database was created in this bootstrap step; module schemas and migrations were created by SCRIPE CLI/EF. No shared development database, business data, or hand-written schema SQL was targeted. The scratch remains available for acceptance.

Migration command, from `SCRIPE-Backend`:

```powershell
node ..\SCRIPE-Dev-Tools\scripe.js db update --all -p PostgreSql -e development --show-errors
```

Result: **exit 0**, 17/17 modules synchronized, CLI-reported duration **152.56s**, API startup build **0 warnings / 0 errors**, migration pipeline **0 errors / 0 warnings**.

Read-only verification command, from the monorepo root:

```powershell
node .\SCRIPE-Dev-Tools\scripe.js db status --all -e development
```

Result: **exit 0**, 17 persistence schemas analyzed, **17 applied / 0 pending / 0 unknown**. The output listed one current `*_Initial` migration as applied for each module. An initial status invocation included unsupported `-p PostgreSql` and exited 1 before status; the supported command above omitted that flag and passed.

This establishes clean PostgreSQL baseline schema creation for all 17 current modules, including module-owned queue tables. It does **not** establish business behavior, event delivery, security behavior, seed validity, upgrades from any older history, SQL Server/Oracle runtime, or production readiness. PostgreSQL server version was not emitted by the CLI.

### Development seed pipeline on the all-module scratch — 2026-10-23

The official SCRIPE development seed command completed against `SCRIPE_SHARED_SF_ALLMODULES_20261023_TEST` after all 17 PostgreSQL baselines were applied.

Command from the monorepo root:

```powershell
node .\SCRIPE-Dev-Tools\scripe.js db seed -e development
```

Result: **exit 0**, CLI reported seed pipeline completed successfully with **0 errors / 0 warnings**, duration **66.18s**. The CLI output did not provide reliable per-module seed counts or row-level assertions. Treat this as successful application seed-pipeline execution on the named scratch, not proof that every module's expected seed data or API behavior was independently validated. No shared development database was targeted.

## Identity notification recipient tenant-isolation — 2026-10-23

A current PostgreSQL integration fact exercised the real Core `NotificationService` with the Identity PostgreSQL context on `SCRIPE_SHARED_SF_ALLMODULES_20261023_TEST`. It seeded synthetic administrators in two tenants, assigned both to a global role, and attempted direct-user, role, and tenant-broadcast delivery from tenant A. **1/1 passed, exit 0**: the out-of-tenant direct recipient was not persisted, and role/broadcast effects were persisted only for tenant A. The test migrated the already-current Identity baseline, used unique synthetic IDs, and removed its rows in `finally`. It reports PostgreSQL runtime behavior for this scenario only.

Exact test invocation:

```powershell
dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~NotificationRecipientPostgreSqlAcceptanceTests' --logger 'console;verbosity=normal' -m:1
```

The process-scoped `SCRIPE_IDENTITY_POSTGRESQL_TEST` value was derived from `src\Host\API\.env.development` in memory, validated as loopback, and had only its database name set to the approved scratch above. Credentials and the connection value were not emitted. The PostgreSQL server version was not emitted by this test. SQL Server and Oracle runtime behavior for this notification path remain **NOT_RUNTIME_VERIFIED**.

## Current configured development database status — 2026-10-23

Read-only command from the monorepo root, with no process-scoped scratch override:

```powershell
node .\SCRIPE-Dev-Tools\scripe.js db status --all -e development --showErrors
```

The CLI scorecard reports **17 modules analyzed, 0 applied / 0 pending / 17 unknown, 17 errors**, with each module status unavailable. The supported `--showErrors` form did not expose the underlying connection error. The PowerShell wrapper observed exit 0 even though the CLI’s internal scorecard marked execution failed; treat the status as a failure, never as a pass. No apply, reset, or schema change was attempted. This configured-development result is distinct from the passing `SCRIPE_SHARED_SF_ALLMODULES_20261023_TEST` status and leaves the configured target migration state **UNVERIFIED**.

## Final-source notification recipient test details — 2026-10-23

The final focused run after the contract naming cleanup passed **6/6, exit 0**: five EF-InMemory scope/service tests plus the real PostgreSQL acceptance fact. PostgreSQL setup used unique synthetic tenant/admin/role IDs and deleted only rows matching those IDs or synthetic notification titles in `finally`. It verifies the in-scope direct recipient, same-role recipients restricted to tenant A, and broadcast restricted to tenant A; the out-of-tenant direct recipient creates no row. Server version was not emitted. SQL Server/Oracle runtime remains **NOT_RUNTIME_VERIFIED**.

## Communication retry query — current continuation (2026-10-23)

Added `CommunicationEmailRetryPostgreSqlAcceptanceTests.RetryQuery_IncludesTenantRowsAndExcludesIneligibleMessagesWithoutStarvation`, guarded to the exact loopback scratch database `SCRIPE_SHARED_SF_ALLMODULES_20261023_TEST`. It inserts synthetic rows, asserts cross-tenant system selection, exclusion of credential/attachment/max-retry/pending/deleted records, deterministic ordering, and cleanup. It does not migrate or reset the database; it checks for pending Communication migrations before inserts.

Verification: `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -m:1 -v minimal` completed exit 0 with 46 warnings and 0 errors (1:55.38), compiling the new test and implementation. Actual test execution did **not** complete: `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj --no-build --no-restore --filter FullyQualifiedName~CommunicationEmailRetryPostgreSqlAcceptanceTests -v minimal` exited 1 after VSTest could not connect to testhost after 90 seconds. `dotnet vstest tests\API.IntegrationTests\bin\Release\net10.0\API.IntegrationTests.dll --TestCaseFilter:FullyQualifiedName~CommunicationEmailRetryPostgreSqlAcceptanceTests --logger:console` also exited 1 after the 180-second testhost timeout. No assertion result is claimed; Communication retry runtime acceptance remains **NOT_VERIFIED**. Earlier Communication application unit tests 25/25 are historical scoped evidence and do not verify this repository path.

## Communication retry candidate query — verified (2026-10-23)

The acceptance fact was moved to Communication’s owner test project after the API integration test host repeatedly failed to connect in the sandbox. Outside that IPC boundary, this exact command passed against the exact guarded loopback scratch `SCRIPE_SHARED_SF_ALLMODULES_20261023_TEST`:

```powershell
dotnet test tests\Communication.Application.Tests\Communication.Application.Tests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~CommunicationEmailRetryPostgreSqlAcceptanceTests -v minimal
```

Result: **1 passed / 0 failed / 0 skipped, exit 0**. It asserted retrieval of two tenant-owned retryable rows with deterministic order, and exclusion of one-time credential, attachment, max-retry, pending, and soft-deleted rows. Setup checked that no migrations were pending; the test did not reset or migrate the database. Synthetic records are deleted in `finally`. The test output did not emit PostgreSQL version, so the current server version is not asserted here. The full Communication suite also passed **25 tests**, with this provider fact skipped when no connection variable was provided (exit 0). This closes the earlier runtime-unverified status for candidate selection only; no multi-worker or external sender delivery guarantee is inferred.

## Current provider migration-source diff checks — 2026-10-23

Read-only SCRIPE CLI `db diff` checks exited 0 with zero pending model changes for HRMS and OrganizationCore on PostgreSQL, SQL Server, and Oracle. These checks inspect EF snapshots against current models; they do not connect to or apply migrations to any database. Current migration sources contain queue-table operations for all six combinations. Existing PostgreSQL runtime passes remain limited to the previously named scratch scenarios; SQL Server and Oracle runtime are **NOT_VERIFIED**.

## Current-source OrganizationCore HTTP Search — 2026-10-23

`dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'` — **exit 0; 4 passed, 0 failed, 0 skipped; 2m30s**. Target: `SCRIPE_SHARED_SF_API_TEST`, an approved loopback test scratch accepted by `TestWebApplicationFactory`'s `SCRIPE_SHARED_SF_API_*_TEST` guard. The process-only test connection was assembled in memory from `.env.development`, changing only the database name; no connection values were emitted. This current-source API-host run supersedes the historical testhost-startup-stalled status for this class. Its fixture applies migrations and clears that disposable test database between tests. Provider version was not emitted. This does not certify Party adoption, SQL Server/Oracle runtime, or production-scale performance.

## Current OrganizationCore HTTP search acceptance — 2026-10-23

The real API-host integration class `OrganizationCoreLookupHierarchyHttpTests` passed **4/4, 0 failed, 0 skipped, exit 0**, duration 2m30s, against loopback scratch `SCRIPE_SHARED_SF_API_TEST`. The test host used the external PostgreSQL scratch seam; that seam rejects any host other than loopback and any database not matching `SCRIPE_SHARED_SF_API_*_TEST`. The connection was derived in memory from `src\Host\API\.env.development` with only its database name overridden; no credential or connection value was printed. The fixture applies migrations and resets this disposable test database between cases. Assertions cover hierarchy scope before counts/results and by-ID resolution, Arabic/English normalized and typo-tolerant search, protected-field/FLS behavior, bounded-candidate signaling, and authorized backfill behavior. PostgreSQL server version was not emitted.

Exact test command:

```powershell
dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'
```

This closes the current-source HTTP/API-host acceptance gap for the OrganizationCore adopter on the named PostgreSQL scratch. It does not certify Party providers, all search modules, SQL Server/Oracle translation/runtime, or production-scale latency.

## Venue confirmed reservation reschedule acceptance — 2026-10-23

The current Venue PostgreSQL acceptance fact `VenuePostgreSqlReservationChangeAcceptanceTests.Reschedule_commits_allocation_receipt_history_and_audit_once_and_replays_same_intent` passed **1/1, 0 failed, 0 skipped, exit 0**. It ran against `SCRIPE_SHARED_SF_ALLMODULES_20261023_TEST`, with connection settings derived in memory from `.env.development` and only the database name overridden. The test validates the complete capacity transfer, confirmed reservation state, one receipt/history/audit effect, exact-intent replay, changed-payload conflict, and targeted cleanup of its synthetic rows. The first `Database.MigrateAsync()` completed; no reset or schema drop occurred. PostgreSQL server version was not emitted.

The test fixture now accepts exactly its original loopback scratch `SCRIPE_SHARED_SF_VENUE_TEST` or the additional loopback scratch `SCRIPE_SHARED_SF_ALLMODULES_20261023_TEST`; the assertions and migration behavior are unchanged. The guard does not accept arbitrary database names.

Exact test command:

```powershell
dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~VenuePostgreSqlReservationChangeAcceptanceTests' -m:1 --logger 'console;verbosity=minimal'
```

The filtered command built the affected Venue projects and test project, then ran the PostgreSQL assertion, all exit 0. This closes the previously unverified confirmed-reschedule PostgreSQL fact; it does not establish concurrent reschedule race behavior or SQL Server/Oracle runtime parity.
