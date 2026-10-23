# Stage 136 — Venue retry semantics documentation

**Date:** 2026-10-16  
**Status:** Complete for this documentation slice  
**Acceptance impact:** No gate closed; strict DoD remains **2/37 (5%)**.

## Change

Updated the existing Venue booking-workspace docs portal page with a retry-safety section. It documents reuse of one idempotency key per booking intent, current tenant and venue-scope authorization before receipt replay, no duplicate confirmation/quota side effect on matching replay, conflict behavior for changed request identity, and the narrower comparison guarantees of legacy receipts. Added localized copy to all seven registered docs locales (English, Arabic, German, Spanish, French, Russian, Chinese); no new documentation framework or page was added.

## Files

- `SCRIPE-Frontend/src/modules/shared/docs/src/data/content/modules/venue/booking-workspace.ts`
- `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/{en,ar,de,es,fr,ru,zh}.ts`

## Verification

From `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`:

- `pnpm exec vitest run src/modules/shared/docs/src/locales/docsDeepAudit.test.ts --reporter=dot` — **exit 0; 1 file and 3 tests passed**. The audit resolved content across all 260 registered docs pages and all seven locales.
- `pnpm exec eslint` against the eight changed TypeScript files — **exit 0; no diagnostics**.

These are targeted documentation checks. No full frontend suite, typecheck, production build, browser E2E, backend test, database operation, or provider test ran in this stage. This documentation does not elevate the underlying provider or full frontend acceptance status.

## Follow-up frontend verification (2026-10-16)

- `pnpm exec tsc --noEmit` — **exit 1 before TypeScript started**, because pnpm reported `unable to open database file`.
- `.\node_modules\.bin\tsc.cmd --noEmit` — **exit 0**, no diagnostics. This used the already installed, lockfile-pinned frontend compiler and did not alter dependencies.
- `.\node_modules\.bin\next.cmd build` — **exit 1**, Turbopack worker process exited before connecting while compiling `docs.css`.
- `.\node_modules\.bin\next.cmd build --webpack` — **exit 1**, Windows returned `EPERM` creating a nested route directory under the existing `.next/server/app` output.

No permission changes, cleanup, or repeated build attempts were made. The page-content audit, ESLint, and typecheck pass; a current production build and browser E2E remain unverified.

## Remaining boundary

PostgreSQL integration tests for the recent Venue replay changes remain unverified because the latest guarded runs failed before VSTest discovery while connecting to testhost. SQL Server and Oracle behavior for these exact replay paths also remains unverified. Continue with the next executable acceptance gap; do not infer cross-provider completion from this documentation or from backend compilation.
