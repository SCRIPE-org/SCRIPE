# PostgreSQL Acceptance Results

**Provider priority:** PostgreSQL. **Overall result:** selected behaviors pass; PostgreSQL-first release acceptance is not closed. The strict DoD remains **2/37**.

## Runtime evidence

| Slice | Runtime evidence | Result and boundary |
|---|---|---|
| Finance permission on replay | Stage 218 reports PostgreSQL **18.6**, focused same-key replay after permission revocation. Exact filter: `RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult`. | **1/1, exit 0.** Revoked permission returns Forbidden and does not disclose stored payment result. Does not prove every permission/feature/quota/FLS path. |
| Finance acknowledgment loss | Stage 219: same intent/key retried in a fresh context after a test interceptor throws after save. | **1/1, exit 0.** Exactly one durable payment remains and retry is identified as replay. Application-boundary simulation only; no process crash/network partition simulation. Stage 218 separately emitted PG 18.6 on same named scratch target. |
| Finance project | Stage 219, PostgreSQL facts enabled. | **48 passed, 0 failed, 6 skipped, exit 0.** Skips were SQL Server LocalDB opt-in facts. |
| Venue | Stage 213 full provider-enabled Venue test project. | **563 passed, 0 failed, 0 skipped, exit 0** across PostgreSQL and SQL Server LocalDB. The report does not emit PostgreSQL version. Separate dashboard facts include Venue receipt/transaction/replay/race/audit cases; see dashboard and stage records. |
| OrganizationCore search | Stage 166 focused PostgreSQL branch-search transaction/fuzzy-search FLS facts. | **2/2** on PostgreSQL 18.6. This is bounded branch search, not Party contacts. |
| OrganizationCore audit retry | Stage 216 current evidence. | PostgreSQL **1/1**, paired with SQL Server LocalDB 1/1; Oracle not run. |
| HRMS audit retry | Stage 217. | PostgreSQL **18.6, 1/1**. Other provider facts not run for this behavior. |
| HRMS email/IDN search | Stage 175, registered HTTP path. | PostgreSQL scratch evidence: alternate IDN spelling returns tenant row despite foreign-tenant duplicate; email-restricted caller receives zero rows and count. This is one HRMS-owned field-specific adopter. |
| CatalogPricing | Stage 193 report referenced by dashboard. | Full current project **126/126** across PostgreSQL and SQL Server LocalDB. Queue-collision, rollback and Oracle behavior remain open per dashboard. |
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

The retained reports state .NET SDK 10.0.400 and the exact guarded disposable catalog `SCRIPE_SHARED_SF_API_TEST`; values were derived in process and not emitted. Do not run these commands as part of this documentation-only closure.

## Open PostgreSQL-first checks

- Full requirement-by-requirement closure of durable idempotency across all module mutations, stable key namespaces, fingerprint versioning, conflict semantics, quotas, receipts, audit and outbox atomicity.
- Current-authority replay, tenant/PBAC/FLS coverage across every adopter and response-loss behavior beyond named Finance cases.
- Venue automatic transient/deadlock retry and remaining collision/partial-migration cases.
- Complete Search acceptance: Arabic/English profile coverage, Unicode edges, exact/prefix/token/fuzzy performance, deterministic paging, and query-level security/count leakage across each intended module.
- Audit/outbox/inbox failure, redelivery, concurrency and transaction coupling for all required module owners.
- PostgreSQL schema/migration status across the full required module set at the final source state. No new database command was run during the release checkpoint.

## Provider separation

PostgreSQL selected facts are runtime evidence only for their exact tests and targets. SQL Server evidence is separately documented; the current Finance SQL Server migration defect is not cured by PostgreSQL. Oracle current runtime behavior is **NOT_RUN**. Cross-provider certification remains open.

