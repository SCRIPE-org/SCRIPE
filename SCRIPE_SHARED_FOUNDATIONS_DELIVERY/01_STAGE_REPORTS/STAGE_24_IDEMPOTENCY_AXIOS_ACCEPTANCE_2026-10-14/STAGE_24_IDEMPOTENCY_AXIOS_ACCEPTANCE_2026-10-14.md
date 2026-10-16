# Stage 24 — Idempotency and Axios Acceptance Clarification

**Date:** 2026-10-14  
**State:** PARTIAL. This stage adds one focused frontend retry test and acceptance clarification; it does not close the backend idempotency or provider gates.

| Area | Status | Evidence | Still open |
|---|---|---|---|
| Backend idempotency key contract | PARTIAL | Core identity is tenant + operation + caller-provided key. Selected CatalogPricing and Finance PostgreSQL scenarios passed (E3); Venue lifecycle evidence is operation-specific. | No universal durable Core receipt; all business mutations, quotas, audit/outbox atomicity, response-loss replay, retention, and provider parity are not proven. |
| Frontend key propagation and lifecycle | PARTIAL | Shared Axios adapter tests cover explicit key stability over 503, network failure, and 401 refresh. Venue flows in Stages 18–23 cover selected mutation intents. New ClickToBookModal focused test passes and checks same key + expiry after an ambiguous quote failure and same-intent rerender. | Not every mutation/caller is inventoried or tested; reload recovery and end-to-end server replay remain open. The modal test covers rerender-driven re-execution, not browser recovery or an end-user retry control. |
| Shared API transport | VERIFIED FOR SELECTED BEHAVIOR | Existing `ApiService` uses Axios with authenticated/public instances, interceptors, cancellation, refresh, and typed error mapping. Focused adapter tests verify stable business key and per-attempt replay nonce. | Axios is the established project transport. No benchmark or comparative evaluation establishes an objective “best” HTTP library; transport quality does not establish backend idempotency. |
| Frontend focused checks | PASS | Direct Vitest: 1 file / 1 test passed; changed-file ESLint and whole-frontend TypeScript check exited 0 after the fixture included all required `CalendarResource` fields. | The production build now passes through the installed Next.js Webpack CLI as recorded in Stage 22; this focused behavior test uses an Axios adapter and does not hit a backend or PostgreSQL. |
| Overall DoD | **2 / 37 — 5%** | Strict acceptance-gate ratio; no additional gate promoted. | Remaining gates stay as recorded in the acceptance ledger. |

## Change and verification

The new test is `SCRIPE-Frontend/src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx`. Its repository mocks are stable across renders so the component effect is not retriggered by a mock-only identity change. It simulates a lost quote response, then re-executes the same quote intent and asserts `idempotencyKey` and `expiresAtUtc` are unchanged. No production code, backend code, Party source, database, or migration was changed in this stage.

From `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`, the package-manager launcher failed with `unable to open database file`; direct local binaries were used. Vitest initially hit a sandbox temp-directory rename denial, so `TEMP` and `TMP` were redirected to `D:\01_PROJECTS\SCRIPE\SCRIPE_SHARED_FOUNDATIONS_DELIVERY\05_EVIDENCE\stage24-vitest-tmp`.

```text
.\node_modules\.bin\vitest.cmd run src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx
Exit 0; 1 test file passed; 1 test passed.

.\node_modules\.bin\eslint.cmd src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.tsx src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx
Exit 0.
```

Evidence: `05_EVIDENCE/stage24-idempotency-axios-acceptance.log`. The test is E2 caller-level evidence with mocked repositories. It is not E3 server/provider evidence. The whole-frontend TypeScript check was rerun after correcting the test fixture and exited 0; the full Vitest suite and production build were not rerun in this stage.

## Acceptance decision

The frontend uses the existing Axios service appropriately for the tested retry and authentication behavior. This supports retaining the established transport; it does not justify calling it universally “best.” Backend key identity and selected module receipts are useful, but current evidence does not show universal end-to-end idempotency. Keep backend and frontend idempotency gates PARTIAL until every in-scope mutation has a stable user-intent key lifecycle and the owning module proves durable atomic receipts/replay under the target provider tests.

## Owner follow-up: what the API service guarantees

The shared `ApiService` does **not** generate a business `Idempotency-Key`. Each caller owns the stable key for its user intent and supplies it in request headers. `postWithRetry` and `putWithRetry` enable automatic retries only when that explicit key is non-empty; the Axios request interceptor preserves the business key while generating a fresh `X-Request-Nonce` for each transport attempt. Those headers serve different contracts. Focused adapter tests prove selected preservation/retry behavior; they do not prove every caller creates, reuses, and retires keys correctly or that the server durably replays every mutation.

Axios remains the established project transport and its tested interceptors, refresh flow, cancellation support, and typed error mapping are adequate evidence to keep using the current integration. No comparative benchmark or feature study was run, so the evidence does not support a universal “best Axios” claim. The overall implementation is not complete: backend/frontend idempotency gates remain PARTIAL and strict DoD remains **2/37 — 5%**. See the living dashboard and acceptance ledger for remaining gates.

### 2026-10-15 current shared Axios retry-key verification

The current `src/core/services/__tests__/api-service-business-intent.test.ts` passes 9/9 with the installed Vitest 4.1.2 CLI: `node node_modules\vitest\vitest.mjs run src\core\services\__tests__\api-service-business-intent.test.ts --reporter=dot` (exit 0). The tests exercise explicit-key POST/PUT retries, network/503 retries, and separation of a stable business key from per-attempt replay nonces. The initial sandbox run failed on a temporary cache rename before tests; the same command passed with normal temp-file access. These remain mocked HTTP adapter tests, not backend replay or caller-wide lifecycle proof. Stage 22 records the successful current Next.js production build.
### 2026-10-15 full frontend regression run

The uncapped full-suite run initially completed with 268/269 files and 2,602/2,603 tests; one unrelated `ValueTypeCatalogView` render test timed out at 15 seconds. That file then passed 10/10 when run alone (6.03 seconds of test time). The full suite was rerun with four workers and passed 269/269 files, 2,603/2,603 tests, exit 0: `node node_modules\vitest\vitest.mjs run --reporter=dot --maxWorkers=4` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` (Vitest 4.1.2). No test/source timeout was changed.