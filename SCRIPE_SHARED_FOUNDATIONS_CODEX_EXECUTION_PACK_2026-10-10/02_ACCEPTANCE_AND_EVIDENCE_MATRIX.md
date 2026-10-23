# SCRIPE Shared Enterprise Foundations — Execution acceptance and evidence matrix

**Prepared 2026-10-10.** Initial state below is not an assertion of passing tests. Every row starts `NOT_RUN` until the executing Codex agent provides an exact command/environment/evidence. Codes: `PASS`, `FAIL`, `NOT_RUN`, `BLOCKED`, `DEFERRED` (requires documented risk and owner). `PASS` cannot be inferred from a static report or existing test name. Attach exact source path/symbol, worktree SHA, command/exit/DB provider, after/before behavior and changed file list to each row.

| ID | Priority | Scope / owner | Mandatory acceptance scenario | Initial status |
|---|---|---|---|---|
| SAFE-01 | P0 | Git isolation | Active root/backend/frontend dirty work preserved; only approved isolated local worktree mutated; no remote/commits/Party writes. | NOT_RUN |
| SAFE-02 | P0 | Baseline | Real local base SHA, nested Git topology and drift from Oct 10 report documented; targeted builds/test baseline known. | NOT_RUN |
| IDEM-01 | P0 | Core contract | Existing consumers compile; new policy is additive, opt-in, operation-scoped and module-bound. | NOT_RUN |
| IDEM-02 | P0 | Module adapter | Same trusted tenant/op/version/key/payload across two requests: one committed business effect and safe result replay. | NOT_RUN |
| IDEM-03 | P0 | Module adapter | Two concurrent requests same key/different payload: one commit, loser conflict; no wrong-winner replay. | NOT_RUN |
| IDEM-04 | P0 | Module adapter | Commit followed by lost response and retry: durable replay, no duplicate quota/outbox/business audit. | NOT_RUN |
| IDEM-05 | P0 | Module adapter | Exception before commit, cancellation/timeout, transient failure: no permanent transient receipt; rollback and tracker recovery safe. | NOT_RUN |
| IDEM-06 | P0 | Security | Current authorization, tenant, record scope, feature/FLS checks on replay; entitlement/quota at last slot does not rerun committed mutation. | NOT_RUN |
| IDEM-07 | P1 | Contract compatibility | Old Person hash/keys/receipt semantics untouched; existing Finance/Venue/Catalog contracts backward compatible. | NOT_RUN |
| IDEM-08 | P1 | Contract lifecycle | Key length/normalization, null/empty, versioned fingerprint, retention/no unsafe reuse and operation separation proven. | NOT_RUN |
| CAT-01 | P0 | CatalogPricing | Whitespace key same intent first/retry/winner yields one quote/snapshot; full domain mismatch rejects. | NOT_RUN |
| FIN-01 | P0 | Finance | Payment concurrent winner verifies amount, target and all owning domain equality; mismatch fails. | NOT_RUN |
| FIN-02 | P0 | Finance | Allocation concurrent winner checks same request semantics; unrelated persistence failures propagate sanitized, not masked. | NOT_RUN |
| VEN-01 | P0 | Venue | Generic store no longer promises atomicity without atomic receipt+mutation; specialized handler/booking behavior preserved. | NOT_RUN |
| VEN-02 | P0 | Host DI | Absent/optional Venue does not bind other modules to Venue DbContext or alter unrelated idempotency consumers. | NOT_RUN |
| FRNT-01 | P1 | Frontend core | Explicit intent key remains stable across two actual requests; fresh transport nonce per attempt. | NOT_RUN |
| FRNT-02 | P1 | Frontend core | 401 refresh preserves business intent; no blanket POST/PUT retries; legacy Party contract unaffected. | NOT_RUN |
| SRCH-01 | P1 | Pure shared | EN/AR profile/version corpus has positive and harmful collision cases; originals unchanged. | NOT_RUN |
| SRCH-02 | P1 | Contact semantics | Phone locale ambiguity, email domain/local-part and typed legal ID policies are not falsely normalized/merged. | NOT_RUN |
| SRCH-03 | P0 | Lookup registry | Tenant/scope/searchable-field ACL enforced before count, rank, selection and paging, including Own/hierarchy restrictions. | NOT_RUN |
| SRCH-04 | P0 | FLS | Hidden fields cannot be inferred from match existence, total count, ranking or snippets; by-ID foreign/deleted semantics safe. | NOT_RUN |
| SRCH-05 | P1 | Query foundation | Pre-SQL page/input caps, allowlisted filters/sorts, stable tie, narrow projection, literal wildcard treatment and cancellation. | NOT_RUN |
| SRCH-06 | P1 | Search adopter | Exact/prefix/token behavior and bounded candidate typo tolerance (if justified) use module-owned fields/rank/index. | NOT_RUN |
| REL-01 | P0 | Outbox/inbox | Document real at-least-once semantics; crash after publish before mark and duplicate consumer do not duplicate a consequential effect. | NOT_RUN |
| SEC-01 | P0 | Host anti-replay | Simultaneous same nonce cannot pass through non-atomic Get+Set; tests of chosen cache provider/host composition. | NOT_RUN |
| SEC-02 | P0 | Audit | Committed vs attempted audit semantics documented; sensitive values not exposed; losing idempotency attempt no false committed audit. | NOT_RUN |
| SEC-03 | P0 | Host composition | Feature/quota no-op defaults cannot silently permit protected operations in supported module compositions. | NOT_RUN |
| LOCK-01 | P1 | Jobs/locks | Process/Redis configured behavior, stale owner/lease overlap, scheduler TTL and effect fencing claims measured or constrained. | NOT_RUN |
| MOBILE-01 | P1 | Coach owner handoff | `NoopSyncService` cannot be reported as successful backend sync; real backend envelope required before durability claim. | NOT_RUN |
| CLI-01 | P2 | Generator | Templates changed only after proven adopter; generated code compiles/tests, actual CLI entry point verified. | NOT_RUN |
| DB-PG | P0 | PostgreSQL | Isolated PostgreSQL receipt races, uniqueness, rollback, query translations, migration upgrades, tenant/FLS. | NOT_RUN |
| DB-SS | P0 | SQL Server | Same acceptance as PostgreSQL, including collation and actual concurrency/index plans. | NOT_RUN |
| DB-OR | P0 | Oracle | Same acceptance as PostgreSQL, including Oracle empty string and index/Unicode behavior. | NOT_RUN |
| HOST-01 | P0 | Cross-module host | Modules selectively enabled/disabled: DI, authorization, feature/quota, registry and receipt routing secure. | NOT_RUN |
| PERF-01 | P1 | Query perf | Representative tenant-size baseline and new query plan/latency/candidate/precision results, no invented SLO. | NOT_RUN |
| PARTY-01 | Coordination | Party owner handoff | Written contract + Organization optional-key/receipt migration design + Party search/intent checklist, with ZERO Party code modifications. | NOT_RUN |
| FINAL-01 | P0 | QA | Code diff, focused suites, regression, three-provider gaps, unchanged working tree and `NOT_RUN` openly documented. | NOT_RUN |

## Evidence template for each completed row

```text
Gate ID:
Owner / affected module:
Current verified SHA/branch/worktree:
Original static-audit claim: verified | disproven | not on baseline
Relevant code path and method:
Before failure / test reproduction:
After expected behavior:
Changed files / compatibility assessment:
Test/command + exit code + runtime/database provider:
Result: PASS | FAIL | NOT_RUN | BLOCKED | DEFERRED
Residual risks / coordination / handoff:
```

## Critical release rule

The shared baseline cannot be labelled `ENTERPRISE READY` if any `P0` row is `FAIL`, `NOT_RUN`, or `BLOCKED`. This does not prevent delivering smaller proven slices. For provider-dependent contract changes, one passing database is **not** universal PostgreSQL/SQL Server/Oracle certification. No live production DB access is granted by this pack.
