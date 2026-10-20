# Stage 279 — Frontend final regression and pricing retry integrity

**Date:** 2026-10-20  
**Scope:** Correct a verified Venue pricing retry payload drift, align affected test fixtures with the current locale/readiness contracts, and close the full frontend regression/build/typecheck gates.

## Verified correction

`useResourceDetailViewModel.updatePricing` retained an idempotency key in a business-intent ref after an uncertain response, but rebuilt `effectiveFromUtc` from `Date.now()` on each call. A retry could therefore send the same key with a different request payload, which violates the backend's same-key/same-payload contract and could be rejected as an idempotency conflict. The timestamp is now created once with the intent and reused from that intent for every retry. A regression test confirms both key and timestamp stability.

The other failures in the first full run were stale assertions and mocks: Venue shell/settings/customer tests returned translation keys where the current registered English locale returns visible copy; resource namespace expectations used old English/Arabic labels; and the readiness test called its tenant "complete" while omitting required tenant details. The fixtures now reflect the current product locale and the complete setup contract. Three test fixtures also use explicit types rather than `any`.

## Verification

All commands ran on 2026-10-20 from `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` unless noted.

| Check | Command | Result |
|---|---|---|
| First complete regression, before correction | `vitest.cmd run --no-file-parallelism --maxWorkers=1 --shard="{1,2,3}/3" --reporter=dot` (sequential shard loop) | Exit 1; **2,762 passed / 12 failed** out of 2,774. This exposed the retry timestamp bug and 11 stale locale/readiness assertions. |
| Focused corrected regression | `vitest.cmd run <six affected test files> --reporter=dot` | Exit 0; **6 files, 32 passed**. |
| Final full regression | `vitest.cmd run --no-file-parallelism --maxWorkers=1 --shard="$shard/3" --reporter=dot` for `$shard` 1, 2, 3 in sequence | All three shards exit 0: **97 files / 953 tests**, **97 files / 803 tests**, **97 files / 1,018 tests**; **291 files and 2,774 tests passed, 0 failed, 0 skipped**. |
| Production build | `pnpm --dir SCRIPE-Frontend build` from `D:\01_PROJECTS\SCRIPE` | Exit 0; Next.js 16.2.5 Turbopack compiled in 97 seconds, TypeScript completed in 2.3 minutes, and **149/149** static pages generated. Type validation remained enabled. |
| Standalone TypeScript | `tsc.cmd --noEmit` | Exit 0; no diagnostics. |
| Changed-file lint | `eslint.cmd <six changed frontend files>` | Exit 0; **0 errors, 0 warnings**. |
| Backend Release solution build | `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -p:NuGetAudit=false` from `SCRIPE-Backend`, pinned to installed SDK **10.0.400** by a temporary external `global.json` | **Exit 0; 433 warnings, 0 errors.** All project output targets remain `net10.0`. Warnings include NU1900 vulnerability-feed timeouts, obsolete compatibility APIs, and existing EF1002 raw-SQL analyzer findings. |

The full regression originally logged expected error/warning messages from offline and retry-path tests; those tests passed in the final run. No dependency graph or lockfile changes were made. No database operation or Party-owned source edit was part of this stage. The backend build used the installed stable .NET 10 SDK; it did not change project target frameworks.

## Changed frontend files

- `src/modules/venue/resources/src/presentation/viewmodels/useResourceDetailViewModel.ts`
- `src/modules/venue/shared/src/presentation/components/VenueShell.test.tsx`
- `src/modules/venue/settings/src/presentation/views/VenueSettingsView.test.tsx`
- `src/modules/venue/customers/src/presentation/views/VenueCustomersView.test.tsx`
- `src/core/providers/__tests__/i18n-venue-resources-resolution.test.ts`
- `src/modules/shared/home/presentation/components/tenant-command-center/tenantResponsiveWidgets.test.ts`

The existing `useResourceDetailViewModel.test.ts` retry assertion required no edits; it now verifies the corrected stable timestamp alongside the stable idempotency key.

## Limits

This closes the current full frontend automated regression, typecheck, and production-build evidence. It does not certify browser E2E against a live API, Party owner adoption, backend cross-provider behavior, or the full historical 37-gate acceptance matrix. Strict DoD remains **2/37**.
