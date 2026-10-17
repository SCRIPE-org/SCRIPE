# Stage 214 — Venue frontend retry wiring and documentation

**Date:** 2026-10-17  
**Status:** Implemented; automated frontend verification blocked by the existing partial dependency tree.  
**Scope:** Venue booking service, its unit-test source, and existing seven-language booking documentation. No backend or Party source changes were made in this stage.

| DoD measure | Result |
|---|---:|
| Strict acceptance gates passed | **2 / 37 — 5%** |
| Venue DB/provider evidence (previous stage) | **563 / 563 passed**, PostgreSQL + SQL Server LocalDB; Oracle remains unverified |
| Stage 214 code behavior | Implemented; **not test-executed** |
| Stage 214 static checks | Source inspection only; ESLint blocked by missing `@babel/types` |
| Remaining major status | Frontend Vitest/typecheck/build, docs portal sync, Oracle and broader acceptance gates |

## Change and behavior

Before this change, Venue booking mutations called `IApiService.post` directly. Their request bodies carried idempotency keys, but the shared Axios `postWithRetry` only enables retry when the caller explicitly supplies an `Idempotency-Key` header. Therefore, the documented bounded retry policy was not reached by these Venue operations.

`BookingService` now funnels its nine keyed mutation operations through a private `postIntent` helper. The helper uses the existing `postWithRetry` contract and supplies the same intent key already present in each operation's payload as the header. The methods are create draft, create hold, confirm, check in, complete, mark no-show, cancel, reschedule, and change resource. Reservation reads remain ordinary GET requests. The shared API service owns retry timing and nonce generation; this stage adds no retry framework or persistence abstraction.

The existing `BookingService` unit-test source now checks the header and stable body key for these paths. Existing booking retry-safety text was amended in English, Arabic, French, German, Spanish, Chinese, and Russian. It describes up to three retries for network/timeout and HTTP 500/502/503/504 failures and a refreshed anti-replay nonce per request attempt.

## Files

| File | Module/owner | Evidence and status |
|---|---|---|
| `SCRIPE-Frontend/src/modules/venue/booking/src/data/services/BookingService.ts` | Venue booking service | Static inspection: all nine mutations call `postIntent`; helper passes `Idempotency-Key` to existing `postWithRetry`. **Implemented, not executed.** |
| `SCRIPE-Frontend/src/modules/venue/booking/src/data/services/BookingService.test.ts` | Venue booking unit tests | Assertions cover endpoint, payload, and explicit header for each keyed mutation. **Test source changed; Vitest not run.** |
| `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/en.ts` | Shared docs, English | Retry contract paragraph updated. **Static inspection.** |
| `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/ar.ts` | Shared docs, Arabic | Retry contract paragraph updated. **Static inspection.** |
| `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/fr.ts` | Shared docs, French | Retry contract paragraph updated. **Static inspection.** |
| `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/de.ts` | Shared docs, German | Retry contract paragraph updated. **Static inspection.** |
| `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/es.ts` | Shared docs, Spanish | Retry contract paragraph updated. **Static inspection.** |
| `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/zh.ts` | Shared docs, Chinese | Retry contract paragraph updated. **Static inspection.** |
| `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/ru.ts` | Shared docs, Russian | Retry contract paragraph updated. **Static inspection.** |
| `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md` | Party owner handoff; read-only boundary preserved | Updated current Venue retry behavior and NOT_RUN test status without claiming Party adoption. |
| `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_API_AND_ADOPTION_GUIDE.md` | Party owner handoff; read-only boundary preserved | Added current Stage 214 evidence and limits to the intent-key compatibility guidance. |

## Verification and limits

* Read-only inspection confirmed the shared API method signature accepts the optional headers argument and gates POST retries on an explicit idempotency key. **Historical evidence:** Stage 165 ran the unchanged shared Axios business-intent suite with Booking 360 view-model tests and passed **27/27**; the API tests exercised actual 503/network retries, stable key reuse, and fresh per-attempt nonce. That is E2 for the existing retry mechanism, but predates this Venue wiring change and does not verify `BookingService`'s new mapping. This stage's source inspection is E1.
* `node_modules/.bin/eslint` was invoked on the two Venue service/test files and seven edited locale files. It exited **1** before linting because the partial installation cannot resolve `@babel/types` through `eslint-plugin-react-hooks` / `eslint-config-next`. This is an environment/dependency failure, not a source lint finding.
* `node_modules/.bin/prettier --check` on the same nine files exited **1** before checking files because configured `prettier-plugin-tailwindcss` is missing. No formatter was run in write mode.
* One exact-lock restore was authorized and attempted via `corepack pnpm@9.15.4 install --frozen-lockfile --reporter=silent`, but PowerShell reported `corepack` is not recognized, so **the package installation never started**. The trailing shell status was unusable because `$LASTEXITCODE` was unset. No lockfile/dependency install result is claimed, and no repeat attempt was made. Minimal owner action if frontend verification must proceed on this machine: make Corepack/pnpm 9.15.4 available, then run `pnpm install --frozen-lockfile` from `SCRIPE-Frontend`.
* The local Vitest executable is absent (`SCRIPE-Frontend/node_modules/.bin/vitest` and `node_modules/vitest/vitest.mjs` both not found). Vitest, TypeScript typecheck, frontend production build, and docs portal sync are **NOT_RUN**.
* Git status/diff could not be captured: the parent checkout's Git operation attempts to traverse the nested `NEXORA-Frontend` submodule metadata and receives `Permission denied`. No repeated workaround or metadata permission change was attempted. File ownership relative to earlier concurrent changes cannot be certified from Git in this stage.
* Droprompt was skipped because the mandated helper script was not present at `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1`; no external service call was made.

## Assessment

The change closes the observed call-path gap in source and is narrowly aligned with the shared API retry contract. It does **not** prove the service behavior through executed frontend tests, compilation, browser execution, or a live API. The documentation states the shared retry policy but must not be interpreted as stage-level runtime evidence. No acceptance gate is promoted; strict DoD remains **2/37 (5%)**. The latest executed provider evidence remains Stage 213's Venue suite, **563/563** on PostgreSQL and SQL Server LocalDB, with Oracle NOT_RUN.

**Next verification when the existing dependency tree is healthy:** run the focused `BookingService.test.ts` and `src/core/services/__tests__/api-service-business-intent.test.ts`, then frontend typecheck and production build. Do not claim frontend acceptance until those commands produce inspectable successful output.
