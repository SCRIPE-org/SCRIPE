# Stage 32 — Idempotency Keys and Axios Owner Acceptance

**Date:** 2026-10-14  
**Stage type:** Read-only acceptance mapping and delivery-record update; no source code or tests changed.  
**Status:** PARTIAL — selected backend/frontend paths have evidence; full-scope completion is not established.

## Owner question

The owner asked whether backend idempotency and frontend business keys are fully handled, whether the shared API service uses Axios well, and whether the broader requested foundations are complete. The evidence supports neither “everything is perfect” nor enterprise readiness. The current strict DoD remains **2/37 (5%)**; this stage does not promote a gate.

## Findings

| Area | Verified | Not established |
|---|---|---|
| Backend key identity | `Core.Application.Idempotency.IdempotencyKey` validates tenant, operation, and caller key, bounds key length, and creates an escaped, collision-resistant storage identity. Stage 28 added delimiter-collision regression coverage. | The shared Core store is process-local and non-durable. Durable replay/atomicity remains module-owned and is only evidenced for selected operations/providers. This does not show all mutations have stable identities or atomically commit business changes, receipts, quotas, audit, and outbox effects. |
| Backend adopters | Selected CatalogPricing, Finance, and Venue paths have module-specific receipt/replay tests and historical PostgreSQL evidence. Stage 31 Finance unit tests pass 31/31, with 3 PostgreSQL facts skipped; its focused recovery slice passes 8/8. | Stage 31 has no live PostgreSQL verification. T01's latest live PostgreSQL test had no inspectable assertions. All operation owners, response-loss boundaries, retention, and SQL Server/Oracle parity are not accepted. |
| Frontend business keys | The shared Axios `ApiService` preserves explicitly supplied `Idempotency-Key` values over tested retries/refresh. Its `postWithRetry` and `putWithRetry` methods require an explicit key for automatic retries. Selected Venue flows have key propagation/lifecycle tests. | The service does not create an intent key for each business action. Callers using ordinary `post`/`put` must supply keys themselves; the repository-wide production call-site search shows selected usages, not universal coverage. Current production module sources have no callers of `postWithRetry` or `putWithRetry`, so their adapter tests prove the shared helper contract, not an automatically retried production mutation. Selected Venue owners carry stable keys in their body/header through the ordinary API methods and reuse them at the intent layer. Browser reload recovery and end-to-end server receipt behavior are not proved by adapter tests. |
| Replay nonce | Mutating requests receive a new `X-Request-Nonce` and timestamp per attempt, distinct from the stable business idempotency key. | The nonce is replay protection, not a substitute for a business key or durable idempotency receipt. |
| Axios choice | Axios is the established project transport; the adapter tests cover selected 503, network retry, and 401 refresh behavior. | No comparative benchmark or evaluation proves Axios is objectively “the best.” Evidence supports retaining the established transport for tested behavior, not a universal ranking. |
| Overall foundations | Selected lookup security, frontend suites, and focused backend module slices have passing evidence recorded in the dashboard and ledger. | PostgreSQL and provider acceptance, frontend production build, complete module adoption, Party owner adoption, architecture/provenance gates, and several reliability/security gates remain open. “Everything complete/perfect” is not supported. |

## Source and test evidence

- `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyKey.cs`: tenant/operation/key validation and storage identity.
- `SCRIPE-Frontend/src/core/services/api.service.ts`: mutating-request nonce handling and explicit-key-gated retry helpers.
- `SCRIPE-Frontend/src/core/services/__tests__/api-service-business-intent.test.ts`: Axios adapter assertions for explicit key preservation and nonce rotation across selected retry/refresh cases.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14.md`: prior focused frontend verification.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_31_FINANCE_MUTATION_REPLAY_RECOVERY_2026-10-14/STAGE_31_FINANCE_MUTATION_REPLAY_RECOVERY_2026-10-14.md`: exact Finance commands, counts, and skipped PostgreSQL facts.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/00_PROGRESS_DASHBOARD.md` and `02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md`: current acceptance state and remaining gates.

No build or test was run for this documentation-only stage. Existing results above are historical results copied from their stage evidence; they are not represented as fresh verification.

## Decision

Keep backend idempotency, frontend key lifecycle, and overall architecture acceptance **PARTIAL**. Keep Axios as the current project transport based on existing selected tests; do not claim it is universally best. Continue only against the remaining acceptance gates, with PostgreSQL-backed correctness and caller adoption as high-value proof. Party source and active Party work were not modified by this stage.

