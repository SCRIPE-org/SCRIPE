# STAGE 05 — Frontend intents and Coach client correctness

**State:** PARTIAL — authorized client-side behavior is implemented and exercised; browser/live-backend acceptance and real Coach sync remain outside the verified evidence.

**Actual stage scope:** Shared Axios business-intent retry and cancellation semantics, Venue retry compatibility, existing Party consumer compatibility tests without Party source edits, and Coach fail-closed no-op sync behavior.

## Decisions and ownership

- `ApiService` owns transport behavior; endpoint business intent remains an explicit caller-provided stable key. Each retry gets a fresh security nonce. Mutation retries are opt-in; no generic blind POST/PUT retry was added.
- Venue owns booking intent lifecycle and server idempotency. The shared transport does not own Venue policy.
- Party's frontend is read-only compatibility coverage; Party source/UI remains Party-owned and unchanged.
- Coach keeps `NoopSyncService` fail-closed. It is not a backend sync adapter, and no ACK or real mobile sync capability is claimed.

## Files and behavior evidence

The primary current frontend implementation/test files are documented in [Stage 300](STAGE_300_API_CANCELLATION_PRESERVATION_2026-10-20/STAGE_300_API_CANCELLATION_PRESERVATION_2026-10-20.md). Focused tests verify caller cancellation, explicit same-intent retry, fresh nonce per attempt, preserved stable business key over a 401 refresh, changed-payload conflict propagation, no retry without an explicit intent, and timeout/cancellation classification. Stage 220 verified the Venue stable-key retry path and existing Party consumer test folder together; it changed no Party files.

Coach's current no-op service/outbox worker tests ran in Stage 316: persisted outbox stays pending without a server ACK; the placeholder reports no valid session and an explicit push failure.

## Verification

| Check | Command / working directory | Result |
|---|---|---|
| Full frontend Vitest suite, shard 1 | `vitest run --no-file-parallelism --maxWorkers=1 --shard=1/3 --reporter=dot`, `SCRIPE-Frontend` | Exit 0; 97 files / 955 tests |
| Full frontend Vitest suite, shard 2 | Same command with `--shard=2/3` | Exit 0; 97 files / 807 tests |
| Full frontend Vitest suite, shard 3 | Same command with `--shard=3/3` | Exit 0; 97 files / 1,020 tests |
| Frontend total | Stage 308 | **291 files / 2,782 tests**, all passed |
| TypeScript | `node_modules\.bin\tsc.cmd --noEmit`, `SCRIPE-Frontend` | Exit 0 after Stage 300 changes |
| Frontend production build | `node .\node_modules\next\dist\bin\next build --webpack`, `SCRIPE-Frontend` | Exit 0; TypeScript completed and 149/149 static pages generated after Stage 300 changes |
| Frontend lint | Changed-file Oxlint command in Stage 300 | Exit 0; ESLint is not configured here and is not claimed |
| Coach fail-closed tests | `dart.exe flutter_tools.dart test --no-pub --reporter compact test/core/sync/noop_sync_outbox_integration_test.dart test/core/sync/sync_service_test.dart test/core/sync/outbox_worker_test.dart`, `SCRIPE-Coach-App` | Stage 316 exit 0; **16/16** current focused tests |

Detailed command/environment evidence is retained in [Stage 300](STAGE_300_API_CANCELLATION_PRESERVATION_2026-10-20/STAGE_300_API_CANCELLATION_PRESERVATION_2026-10-20.md), [Stage 308](STAGE_308_FRONTEND_FULL_REGRESSION_2026-10-20/STAGE_308_FRONTEND_FULL_REGRESSION_2026-10-20.md), [Stage 220](STAGE_220_VENUE_FRONTEND_RETRY_VERIFICATION_2026-10-17/STAGE_220_VENUE_FRONTEND_RETRY_VERIFICATION_2026-10-17.md), and [Stage 316](STAGE_316_COACH_NOOP_SYNC_CURRENT_VERIFICATION_2026-10-21/STAGE_316_COACH_NOOP_SYNC_CURRENT_VERIFICATION_2026-10-21.md).

## Architecture, security, and Party compatibility

The API service preserves the explicit intent header contract and refresh interceptor behavior. Cancellation is not transformed into success, and Axios timeouts remain failures. The frontend test suite exercises the in-repository Party consumer tests, but nested frontend/Coach Git metadata access is denied in this execution environment; no whole-repository provenance claim is made. No Party source, tests, migrations, active branch, or UI was changed during these stages.

## Remaining limits and acceptance

- `FRNT-01/02` remain **PARTIAL**: browser E2E, live backend/API contract execution for all mutation endpoints, browser reload/dialog-reopen lifecycle coverage, and Party owner runtime adoption are not established by these unit suites.
- `MOBILE-01` remains **PARTIAL**: only fail-closed containment is verified. Coach backend transport, server ACK, idempotent envelope exchange, conflict resolution, and online/offline end-to-end sync are not implemented.
- Historical strict DoD remains **2/37**. This stage does not promote a full frontend/mobile gate.
