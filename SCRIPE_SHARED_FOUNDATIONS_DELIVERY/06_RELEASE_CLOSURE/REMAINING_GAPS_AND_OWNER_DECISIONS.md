# Remaining Gaps and Owner Decisions

**Current strict DoD:** **2/37**, unchanged. The original matrix is the authority for the strict score. The dashboard reports 2 PASS, 26 PARTIAL, 7 BLOCKED, 1 NOT_IMPLEMENTED and 1 DEFERRED, which sum to 37; the visible living ledger rows should be reconciled before publishing a per-status breakdown. No gate has been promoted here.

## Release disposition by gate family

| Classification | Items |
|---|---|
| REQUIRED FOR POSTGRESQL-FIRST RELEASE | Remaining Finance durability/idempotency operation matrix and final PG migration status; Venue capacity/booking integrity and transient retry; Search HTTP/database authorization, FLS, tenant, count/rank and bounded performance; audit/outbox/inbox transaction and redelivery requirements; frontend full Vitest/build; final source provenance and architecture review. |
| REQUIRED FOR CROSS-PROVIDER CERTIFICATION | SQL Server Finance migration corrected through CLI-generated migration and verified from a clean disposable target; remaining SQL Server facts; Oracle runtime provider acceptance and migration behavior. |
| REQUIRED FOR PARTY OWNER ADOPTION | Party-owned decision, query scope/FLS implementation, persistence/index/migration/backfill, and provider tests. No Foundation task may claim Party contact search is adopted. |
| BLOCKED BY VERIFIED EXTERNAL DEPENDENCY | Current Git metadata traversal permission prevents independent branch/baseline/full-diff proof. Next build lock blocks an alternate build while lock exists. Oracle runtime infrastructure is not evidenced in current closure. |
| EXPLICITLY DEFERRED | Docker and Redis, per owner instruction. These do not justify unrelated scope expansion. |

The table groups gate families; the authoritative per-ID disposition remains the original 37-row matrix and its living ledger. The five supplementary `SEARCH-*` rows are not additional original strict gates.

## Prioritized risks

| Priority | Finding and evidence | Required action |
|---|---|---|
| P1 | Finance SQL Server migration/runtime schema mismatch reproduced as missing `finance.RecordedPayments`. A handwritten test migration was temporarily applied to the Stage 220 SQL Server scratch target, then removed from source. | Preserve that scratch target. Generate the proper migration only through `scripe db add-migration`; resolve CLI build failure first; verify generated Up/Down and runtime schema on a fresh approved disposable DB. |
| P1 | Whole-worktree branch, baseline SHA and diff provenance remain unavailable due nested `.git/modules/NEXORA-Backend` access denial. | Owner exports read-only Git status, branches/SHAs, baseline comparison and changed/untracked inventory from authorized terminal. No unsafe permission bypass. |
| P1 | Frontend full suite unresolved: prior run has 1 timeout; bounded two-worker follow-up produced no summary. Next production build stalled; alternate Webpack invocation saw existing `.next/lock`. | Confirm no build process, remove stale lock only under owner-controlled safe procedure, then run complete build and Vitest to summaries. |
| P2 | PostgreSQL evidence is selected, not a complete 37-gate release pass. | Close only release-critical original gates with tests against approved disposable PostgreSQL targets. Maintain strict gate status discipline. |
| P2 | Oracle runtime evidence is absent. | Treat as cross-provider certification blocker; do not hold unrelated PostgreSQL closure work open for speculative infrastructure work. |
| P2 | Shared Party contact search is not adopted. Generic providers fail closed pending Party-owned scope/FLS. | Party owner chooses and implements adoption separately. Preserve current fail-closed contract. |
| P2 | Core duplicate candidate scorer has no production adopter. | Review whether it is needed for the approved deliverable; do not build a consumer speculatively. |
| P2 | Dashboard notes unresolved ADR-009 versus skill guidance on per-module outbox ownership. | Architecture owner resolves against accepted ADR/source-of-truth; do not redesign outboxes by inference. |
| DEFERRED | Docker and Redis. | Keep deferred as directed. |

## Exact next three actions

1. **Owner provenance gate:** export current read-only Git status, branch/HEAD and baseline SHAs plus full changed and untracked file inventories for the affected worktrees; verify Party paths are untouched. This is necessary because current metadata access cannot certify origin or isolation.
2. **Migration owner gate:** diagnose why the SCRIPE CLI’s EF build fails even though the separate API Release build passed, then generate the schema correction only via `scripe db add-migration`. Test Up/Down on a new disposable SQL Server target and preserve the altered Stage 220 scratch database.
3. **Frontend closure:** after a safe no-process check and owner-approved stale-lock handling, finish Next production build and run Vitest to a real complete summary; resolve the observed timeout without disabling checks.

Once these gates are satisfied, resume only the PostgreSQL-critical acceptance gaps explicitly listed in the original matrix. Do not start another broad discovery/reporting loop.

## What must not be continued

- No broad feature/framework expansion or Party-owned source changes.
- No handwritten migration files; use the SCRIPE CLI generator and inspect its output.
- No resetting/deleting the modified Finance SQL Server scratch database without a separately authorized, verified target review.
- No repeated attempts against unchanged Git permission errors, testhost timeouts, or build lock conditions.
- No claims that skipped Oracle facts, compiled tests, or isolated frontend test passes certify cross-provider or full-suite acceptance.
- No Docker or Redis work during this release closure.

## Preservation

Current source work can be preserved and resumed after provenance review. The SQL Server scratch database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE220_TEST` is not a clean baseline. No reset, cleanup, commit, push, merge, deployment or remote Git operation was performed for this closure.

