# Stage 17 — Idempotency/Axios Evidence and PostgreSQL Attempt

**Date:** 2026-10-14  
**Scope:** Evidence clarification only; no application source changes.  
**State:** INCOMPLETE. No acceptance gate was promoted to PASS.

| Area | Result | Evidence / next proof |
|---|---|---|
| Backend key identity | Partial | `IdempotencyKey` validates a non-empty tenant, operation name, and caller key; identity is tenant + operation + key. `InMemoryIdempotencyStore` is single-process and non-durable by design. Durable guarantees belong to module persistence adapters. |
| Backend end-to-end idempotency | Partial | Existing ledger records selected PostgreSQL acceptance for CatalogPricing and Finance and narrower Venue lifecycle evidence. Atomic receipts with all mutations, quotas, audit/outbox, every consumer, retention, and provider parity remain unproven. |
| Frontend Axios/idempotency | Selected behavior verified | Shared `ApiService` preserves explicit `Idempotency-Key` through focused 503, network, and 401 refresh adapter tests while the transport nonce changes per attempt. `postWithRetry`/`putWithRetry` require a non-empty explicit key. This does not establish key lifecycle across every UI mutation or server receipt correctness. |
| OrgCore PostgreSQL fuzzy acceptance | NOT VERIFIED | Filtered test command exited 1 with no test output or assertion counts. It is not a test pass. Evidence: `../../05_EVIDENCE/stage17-orgcore-fuzzy-postgres.log`. |
| DoD | Unchanged: **2/37 — 5%** | Only ledger gates explicitly marked PASS count. |

## Commands and result

The attempted command was:

```text
dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -c Debug --filter FullyQualifiedName~Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count --logger "console;verbosity=minimal"
```

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. The process received, in memory only, a connection value retargeted to loopback and the approved scratch database `SCRIPE_SHARED_SF_ORGCORE_TEST`; the shared development database was not used. Exit code: **1**. Captured test output: **empty**. Passing/failing assertion counts: **unavailable**. No new test, build, migration, or application implementation was added in this stage.

## Owner-facing conclusion

The key model and Axios retry adapter have meaningful tested slices, but neither frontend nor backend idempotency is complete across all business mutations. Axios is the existing shared transport and behaves as tested; no evidence supports calling a transport “the best” or treating Axios as a substitute for server-side durable atomicity. Keep the overall status PARTIAL until owning-module receipts, replay boundaries, UI intent-key lifecycles, and provider acceptance pass.
