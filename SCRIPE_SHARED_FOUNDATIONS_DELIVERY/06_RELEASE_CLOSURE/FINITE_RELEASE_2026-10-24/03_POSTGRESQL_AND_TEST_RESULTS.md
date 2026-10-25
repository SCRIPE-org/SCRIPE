# PostgreSQL and test results — 2026-10-24

## Current execution

A PostgreSQL 18.6 disposable cluster was used on loopback only for the selected guarded acceptance suites. Each suite received its required exact approved database name through its test-specific environment variable. No test targeted `SCRIPE_SHARED`. The temporary cluster and its databases were stopped and removed after the runs; no database process or scratch directory remains from this work. Connection-string values were not recorded.

| Command / scope | Result | Evidence and limits |
|---|---:|---|
| Initial `dotnet build SCRIPE-Backend.slnx -c Release --no-restore` | Exit 1; 5 CS0246 errors, 96 warnings | All compile errors came from the orphan `WorkOrderLinesController` importing nonexistent `WorkOrder.*` contracts. The owner confirmed no command/feature existed. The controller was removed; no WorkItem alias or WorkOrder implementation was invented. |
| Final `dotnet build SCRIPE-Backend.slnx -c Release --no-restore` from `SCRIPE-Backend` | **Exit 0; 0 errors; 64 warnings; 2:36.65** | API and all solution projects, including test projects, compiled. Warnings include Pkcs/Xml 10.0.12 advisories, EF1002, obsolete calls, EF reference conflicts, and the installed .NET 11 preview SDK notice. No warnings were suppressed. |
| Core Application filtered shared-foundation regression (`Search|EntityLookup|Idempotency|Outbox`) | **126 passed, 0 failed, 0 skipped** | Executed under Release/no-build. |
| WorkManagement Application test project | **37 passed, 0 failed, 0 skipped** | Confirms the existing WorkItem module remains intact after controller removal. |
| Finance PostgreSQL acceptance | **18 passed, 0 failed** | Included changed-payload conflicts, replay authorization, same-key races, lost-ack replay, atomic audit/outbox behavior, and outbox retry/dedup. The test fixture ran module migrations against the disposable database. |
| CatalogPricing PostgreSQL acceptance | **4 passed, 0 failed, 2 skipped** | PostgreSQL cases passed. Two explicitly SQL Server/LocalDB-only cases skipped. |
| Venue PostgreSQL acceptance | **14 passed, 0 failed, 0 skipped** | Guarded PostgreSQL booking/idempotency suite; module migrations ran through EF. |
| OrganizationCore PostgreSQL acceptance | **8 passed, 0 failed, 0 skipped** | Guarded module search/audit/outbox cases; module migrations ran through EF. |
| OrganizationCore API lookup/hierarchy HTTP integration | **4 passed, 0 failed, 0 skipped** | Real API host plus PostgreSQL exercised multilingual lookup and hierarchy scope, including negative cases. Host startup migrated the modules selected by `TestWebApplicationFactory`; this is not an all-17 migration certification. |
| Communication PostgreSQL retry acceptance | **2 passed, 0 failed, 0 skipped** | Two-worker claim/retry scenarios passed. Provider acceptance followed by process crash remains at-least-once. |
| Marketplace PostgreSQL payout batch acceptance | **1 passed, 0 failed, 0 skipped** | Confirms module-local period/currency batching and idempotency. Does not certify real external settlement or parallel-worker recovery. |
| Identity PostgreSQL lookup, notification recipient, and audit | **3 passed, 0 failed after isolated/correct-target runs** | Lookup passed on `SCRIPE_SHARED_SF_API_TEST`; notification scope passed on its required all-modules scratch target; audit passed when run alone after Identity migrations were applied. The first combined attempt used the wrong exact DB for notification and parallelized migration work; it produced a guard failure and a transient missing-table migration race. Do not treat that first attempt as a passing run. |
| API committed audit/outbox PostgreSQL integration | **3 passed, 0 failed, 1 SQL Server-only skip on fresh host DB** | A first attempt reused a database already migrated by direct module tests and collided on `audit_logs`. Rerunning on a fresh allowlisted API-host scratch database passed. The fixture migrates selected modules, not every module. |
| SQL Server / Oracle runtime | **NOT_RUNTIME_VERIFIED** | SQL Server-only tests were skipped without an approved SQL Server target. No Oracle runtime was available. Source, snapshots and translation checks do not equal live runtime certification. |
| Frontend build/tests | **NOT RUN in this continuation** | No frontend source changed. Prior frontend evidence remains dated and scoped (2,792 Vitest passes on 2026-10-23); it was not rerun here. |
| `scripe db status --all` | **NOT a release pass** | Prior read-only CLI attempts could not establish migration status due child `dotnet ef` startup errors and the configured Development target being the unapproved `SCRIPE_SHARED`. The database test fixtures above ran selected migrations directly through EF against isolated scratch databases. No blanket all-module migration claim is made. |

The successful current-session focused runs total **220 passed and 3 skipped** across Core, WorkManagement, Finance, CatalogPricing, Venue, OrganizationCore, Communication, Marketplace, Identity, and API integration. The failed first attempts described above are retained as diagnosis and are excluded from this success count.

## Scope limits

- PostgreSQL acceptance proves only the listed guarded scenarios and module migration paths. It does not certify every module, every endpoint, every migration or future workflow.
- API host integration initialized the contexts selected by its fixture; direct module tests initialized their own contexts. The combined set is not equivalent to a successful `scripe db update --all` against every module.
- SQL Server and Oracle runtime behavior remains **NOT_RUNTIME_VERIFIED**. Oracle runtime was unavailable. Provider snapshots and translation review remain separate evidence.
- No Docker or Redis runtime was started or used. No frontend files changed.
- The disposable database cluster was stopped and removed. No credentials or connection-string values were retained in this report.

## Prior scoped evidence

The 2026-10-23 release status records additional selected passes (including broader Finance, Venue, OrganizationCore, Communication, Marketplace and Identity runs). Those remain dated evidence and are not added to the current-session pass count.