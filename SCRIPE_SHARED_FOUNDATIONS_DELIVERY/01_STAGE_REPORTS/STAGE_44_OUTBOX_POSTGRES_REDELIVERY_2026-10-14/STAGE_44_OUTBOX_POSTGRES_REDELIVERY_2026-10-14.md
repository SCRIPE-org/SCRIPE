# Stage 44 — PostgreSQL outbox schema and retry-after-commit redelivery

**Date:** 2026-10-14  
**Decision:** A concrete PostgreSQL naming defect is corrected and a real Finance receiver-redelivery scenario passes. The full Finance suite attempt produced no test output and is inconclusive. Overall DoD remains **2/37 (5%)**; no acceptance gate is promoted to PASS.

| Area | Result | Evidence / remaining limit |
|---|---|---|
| PostgreSQL schema initialization | Corrected | Initializer now creates EF-compatible snake_case PostgreSQL tables/columns and renames legacy quoted PascalCase objects in place. |
| Outbox delivery boundary | Verified for one receiver | Actual `OutboxProcessorJob` retry after Finance commits but the publish acknowledgment is lost; second delivery is deduplicated by Finance and leaves one invoice/line set. |
| Focused PostgreSQL test | PASS, 1/1 | `stage44-finance-outbox-redelivery-postgresql.log`; isolated PostgreSQL 18.6 scratch cluster, database `SCRIPE_SHARED_SF_API_20261014_TEST`; test exit 0 and fast-stop exit 0. |
| Full Finance test project | INCONCLUSIVE | Both `dotnet test --no-restore` and direct `dotnet vstest` emitted no build/runner output. The sessions were interrupted; neither has a test result or reliable test exit code. They are not counted as a pass or a test failure. The scratch cluster recovered via WAL recovery, then a clean recovery start and fast shutdown both exited 0. |
| Docker / Redis | DEFERRED | Not run, per owner direction. |
| Party isolation | This stage did not edit PartyKernel; whole-worktree provenance is unverified | The root checkout is on `Feature/CRM` at `421078650c559359e7db306044a71dd18af943fd`. Backend status showed modified PartyKernel files whose origin cannot be established. Git reported permission denied reading `.git/modules/NEXORA-Backend`; the status inventory is incomplete. No Git mutation or additional metadata access attempt was made. |

## Verified defect and change

The PostgreSQL `OutboxTableInitializer` previously created quoted PascalCase tables and column names, while `DatabaseConventions` maps the EF entities to snake_case. In PostgreSQL these are distinct identifiers. As a result, initialization could appear successful while the EF outbox processor queried a different relation and could not see pending messages.

`SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxTableInitializer.cs` now creates `outbox_messages` and `inbox_messages` with snake_case column names. Before creating them, it performs an idempotent in-place rename of the known legacy quoted table and column names. This preserves legacy rows and lets the existing EF model and processor address the same objects. If both legacy and current layouts exist, it raises an explicit reconciliation error instead of choosing one silently. The host currently catches initializer errors and logs a warning, so mixed-layout reconciliation remains an operator task and the multi-layout conflict path is not covered by this test.

The PostgreSQL integration fact inserts a real Finance event into the outbox and invokes the real outbox processor. Its test publisher calls the real `MaterializeReservationReceivableHandler`, waits for that handler to commit the invoice, then throws once to simulate a lost publish acknowledgment. The processor retries the unprocessed message. Finance's existing reservation/snapshot idempotency causes the redelivery to leave a single invoice and line set; the processor then marks the outbox message processed. This demonstrates at-least-once delivery with a naturally idempotent Finance receiver. It does not demonstrate exactly-once publication, multi-worker claiming, poison-message handling, general Inbox deduplication, or atomic cross-database commit.

## Verification record

Focused command, from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`:

```powershell
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --filter FullyQualifiedName~Outbox_retry_after_receiver_commit_redelivers_without_duplicate_invoice
```

The focused test passed **1/1** against the isolated local PostgreSQL 18.6 cluster. The test database was the owner-approved disposable `SCRIPE_SHARED_SF_API_20261014_TEST`; the isolated cluster listened on loopback port 55440. PostgreSQL started and stopped with exit code 0. Evidence is in `../../05_EVIDENCE/stage44-finance-outbox-redelivery-postgresql.log`, `../../05_EVIDENCE/stage44-postgres-server.log`, and `../../05_EVIDENCE/stage44-postgres-stop.log`. The initial pre-fix attempt is evidenced by the server log on port 55438, which records PostgreSQL errors for missing relation `outbox_messages`; the focused test output for that attempt is not available as a separate file. Compilation emitted CS8602 in `FinancePostgreSqlAcceptanceTests.cs:659`, the same nullable warning already present in Stage 39 at line 527; this stage did not alter that unrelated warning.

The docs CLI check was read-only. The repository-documented `node SCRIPE-Dev-Tools/scripe.js docs sync --dry-run ...` command exited 1 because that entry file does not exist. The compiled CLI dry-run, `node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js docs sync --dry-run --category architecture --scope tech --lang all --no-readme`, exited 0 and reported 91 stale pages, 1,694 orphaned pages, and health 77; dry-run wrote no files. The current seven-language Domain Events docs still contain the inaccurate five-second schedule and batch-size-20 sample. Their app locale files identify themselves as generated, and the importer that produces those locale files was not located during this stage, so the portal has not been changed. This documentation correction remains open.

The subsequent full-project attempt used:

```powershell
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore --logger console;verbosity=normal
```

It started the isolated PostgreSQL cluster on loopback port 55441, but the shell session produced no build/test output for more than two minutes. A second attempt ran the already-built test assembly directly with `dotnet vstest` against loopback port 55442, avoiding MSBuild; it also produced no runner output for about a minute. Both attempts are inconclusive: there is no full-suite exit code or test count. The isolated cluster performed automatic WAL recovery when restarted after the second session, then a separate recovery start and fast shutdown both exited 0; final `pg_ctl status` reported no server running. Evidence is in `../../05_EVIDENCE/stage44-finance-full-postgres.log`, `../../05_EVIDENCE/stage44-finance-postgres-server.log`, `../../05_EVIDENCE/stage44-finance-full-postgres-vstest.log`, `../../05_EVIDENCE/stage44-finance-vstest-postgres-server.log`, `../../05_EVIDENCE/stage44-finance-vstest-recovery-start.log`, and `../../05_EVIDENCE/stage44-finance-vstest-recovery-stop.log`. The earlier Stage 39 full Finance pass was **34/34**, but predates the Stage 44 test and is not a substitute for a post-change full-suite run.

## Architecture, security, and scope

This correction stays in Core Infrastructure, where provider-specific schema bootstrapping already lives; it does not move Finance business behavior into Core. The new integration fact exercises the existing Finance receiver's idempotency rather than adding a cross-module persistence dependency. PostgreSQL-specific DDL is intentionally limited to the PostgreSQL provider branch; SQL Server and Oracle code paths were not changed or runtime-tested. No API or event contract changed. No migrations were added. The initializer's broad registration means the shared Core fix can affect any module database using the PostgreSQL branch; broader host startup and optional-module composition tests remain open. The pre-existing modified PartyKernel files and denied Git metadata access prevent a whole-checkout Party-isolation claim; this stage itself changed only Core Infrastructure, Finance test code, and delivery artifacts.

## Remaining actions

1. Resolve why both MSBuild and direct VSTest invocations emit no output in this execution context, then run the full suite once against the approved scratch DB and record its real exit code.
2. Add focused coverage for mixed legacy/current table conflict and startup warning behavior, if that state is expected to be recoverable operationally.
3. Keep `REL-01` PARTIAL until crash/retry boundaries, worker concurrency, poison events, and Inbox semantics have bounded evidence.
4. Update the docs portal's Domain Events page from its supported source-of-truth workflow. Its current seven-language content still describes a 5-second poll and batch size 20; the portal locale files identify themselves as generated and the generating importer was not located in this bounded stage, so those files were not edited directly.

The dashboard's owner-requested backend idempotency, frontend key lifecycle, and Axios assessment is already maintained in `00_PROGRESS_DASHBOARD.md` under **“Idempotency and Axios: owner follow-up”** and **“Owner acceptance request: backend keys, frontend keys, and Axios.”** It remains PARTIAL: selected backend receipt paths and selected frontend retry/key behavior are tested; universal durable atomicity, every caller's key lifecycle, browser reload recovery, and comparative “best Axios” evidence are not established.
