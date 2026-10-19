# Stage 254 — SCRIPE CLI architecture-scanner fixture refresh

**State:** COMPLETE for the stale scanner-test fixture and CLI test-suite verification.

## Actual scope and cause

Two tests in `SCRIPE-Dev-Tools/scripe-cli/tests/arch-check-scanner.frontend-discovery.test.ts` expected a `shared/docs` module to exist in `SCRIPE-Frontend`. The docs portal is now a separate application, and that module no longer exists in the frontend tree; the tests failed before exercising their intended direct-source and nested-module-root cases.

The tests now create isolated temporary frontend layouts for those two edge cases and clean them up in `finally`. Tests that cover real current multi-feature layouts continue to run against the repository frontend. The architecture scanner implementation was not changed.

## Verification

| Command | Result |
|---|---|
| `npm test -- --reporter=dot tests/arch-check-scanner.frontend-discovery.test.ts` in `SCRIPE-Dev-Tools/scripe-cli` | PASS, exit 0; 1 file, 6 tests passed |
| `npm test -- --reporter=dot` in `SCRIPE-Dev-Tools/scripe-cli` | PASS, exit 0; 18 files, 248 tests passed |
| `npm run build` in `SCRIPE-Dev-Tools/scripe-cli` | PASS, exit 0 (Stage 253; no CLI source changed in this stage) |

No database, migration, Party-owned source, or frontend source was changed. Strict historical DoD remains **2/37**; this test-fixture correction does not close a Shared Foundations acceptance gate by itself.
