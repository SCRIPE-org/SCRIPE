# Stage 125 — Preserve Venue booking intent across dialog reopen

**Date:** 2026-10-16  
**State:** COMPLETE for the bounded Venue dialog intent lifecycle; broader frontend mutation coverage remains PARTIAL.  
**Acceptance:** No top-level gate closed; strict DoD remains **2/37 (5%)**.

## Actual stage scope

Fix the booking-dialog case where the server may commit draft creation but the response is lost, after which a user closes and reopens the dialog to retry the same booking intent.

## Files and real behavior change

- `SCRIPE-Frontend/src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.tsx` — the dialog no longer clears draft, hold, confirmation, and quote keys solely because it closed. Keys remain tied to their existing payload fingerprints across reopen. A hold key rotates at the server-provided `expiresAtUtc`; a fully confirmed workflow clears all intent refs so a later booking gets fresh keys.
- `SCRIPE-Frontend/src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx` — covers an ambiguous draft response, close/reopen with the same payload, successful retry using the same key, and a subsequent deliberate booking receiving a different key.

Before the change, the dialog generated a new draft key after close/reopen. If the first request had committed, replay became a second business intent and could create another draft. Now the same payload reuses its unresolved key across reopen; completion ends that intent and permits a fresh key for the next booking.

## Production adopter and architecture

This is the existing non-Party Venue booking flow; no global retry framework, shared service, dependency, API signature, backend contract, or Party source change was added. The existing component already coordinates repository calls and local booking state. This stage keeps that existing path; the dialog’s broader workflow orchestration remains a frontend architecture review item and was not refactored here.

Transport nonce generation remains in the existing Axios request interceptor and is separate from business intent keys. The current change governs only key lifecycle; it does not claim server-side receipt correctness beyond separately recorded Venue acceptance.

## Verification

Commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` with the already-installed lockfile dependency graph; no installation or lockfile update occurred.

- Regression before the fix: `vitest run src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx --reporter=dot` — exit 1, the new test failed because close/reopen produced a different key.
- Current component tests: `vitest run src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx --reporter=dot --maxWorkers=1 --no-file-parallelism` — exit 0, **4/4 passed**, covering ambiguous close/reopen replay, post-success key renewal, and hold-expiry key rotation.
- Shared Axios and Venue component suites: `vitest run src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx src/core/services/__tests__/api-service-business-intent.test.ts --reporter=dot --maxWorkers=1 --no-file-parallelism` — exit 0, **2 files, 13/13 tests passed**. An initial parallel-fork run timed out before tests began; the bounded single-worker run passed.
- TypeScript: `node_modules\.bin\tsc.cmd --noEmit` — exit 0.
- Changed-file lint: `node_modules\.bin\eslint.cmd src\modules\venue\operations-calendar\src\presentation\components\ClickToBookModal.tsx src\modules\venue\operations-calendar\src\presentation\components\ClickToBookModal.test.tsx` — exit 0.
- Production build: `node_modules\.bin\next.cmd build --webpack` — exit 0; Webpack compiled, Next TypeScript passed, and **146/146** static pages generated. The first sandbox run failed with `EPERM` creating a generated `.next/types` directory; the same build then passed using the approved workspace write escalation. Default Turbopack and pnpm wrapper paths were not rerun.

Evidence is E2 for caller lifecycle tests, typecheck, lint, and build. No live HTTP or provider test was run in this stage.

## Security, compatibility and remaining limits

- Key fingerprints remain the existing resource/customer/time/quantity payload tuple; changing the payload obtains a different key.
- The transport nonce remains fresh per actual Axios request attempt.
- Hold-key renewal uses the actual server expiry. If a hold response is lost, the unchanged key recovers the response; if the known hold expires, a later attempt uses a new key.
- The hold-expiry and booking-key lifecycle regressions use mocked repositories. They prove caller key lifecycle, not durable server replay or absence of duplicate PostgreSQL mutations.
- Full current frontend browser/E2E coverage, all mutation callers, reload recovery, and Party consumer tests remain incomplete. Party files were not edited.

`FRNT-01` and `FRNT-02` remain PARTIAL. Strict DoD remains **2/37 (5%)**. PostgreSQL backend acceptance and provenance gates remain open; no enterprise-readiness claim is made.


