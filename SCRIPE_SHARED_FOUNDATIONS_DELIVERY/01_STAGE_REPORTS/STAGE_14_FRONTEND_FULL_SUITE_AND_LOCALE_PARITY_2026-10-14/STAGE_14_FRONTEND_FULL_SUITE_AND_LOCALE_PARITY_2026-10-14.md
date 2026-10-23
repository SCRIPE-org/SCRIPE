# Stage 14 — Frontend Full Suite and Locale Parity

Date: 2026-10-14

## Findings and changes

- Ran all frontend Vitest tests with the project-local Vitest executable and the writable workspace temp directory. The first full run completed 2,578 tests successfully and found one failure: CatalogPricing added two overview section keys in English and Arabic but not German, Spanish, French, Russian, or Chinese.
- Added translated `snapshotCaptureTitle` and `snapshotCaptureIntro` entries to those five module locale files. The content documents tenant-scoped idempotency, exact-intent replay/conflict behavior, atomic snapshot-and-line persistence, and binding only after booking confirmation.
- Corrected the Entitlements contact-sales test's too-long ContactName sample from 101 to 201 characters because both the validator and persisted column permit up to 200. The focused validator suite still has five other failures (email syntax/disposable-domain expectations and phone length); no production behavior was changed because this policy is outside the Shared Foundations acceptance scope and its module ownership/provenance is unverified.

## Verification

| Command | Result |
|---|---|
| `node_modules/.bin/vitest.cmd run --no-file-parallelism --maxWorkers=1 --reporter=dot` from `SCRIPE-Frontend`, with `TEMP` and `TMP` set to the writable Codex visualization directory | Completed, exit 1: 2,578 passed, 1 failed, 0 skipped across 267 files; sole failure was missing CatalogPricing section keys in five locales. |
| `node_modules/.bin/vitest.cmd run src/modules/shared/docs/src/locales/docsDeepAudit.test.ts --no-file-parallelism --maxWorkers=1 --reporter=dot` after locale correction | PASS: 3 passed, 0 failed. |
| ESLint on the five changed locale files | PASS, exit 0. |
| `node_modules/.bin/tsc.cmd --noEmit --pretty false` | PASS, exit 0. |
| `dotnet test tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj --no-restore -c Release --filter FullyQualifiedName~SubmitContactSalesLeadCommandValidatorTests --logger 'console;verbosity=minimal'` | FAIL: 7 passed, 5 failed. The remaining failed expectations concern email syntax/disposable domains and a phone limit that differ from the current validator. This is not claimed as Shared Foundations verification. |

The full frontend suite was not rerun after adding only locale string entries; the affected deep audit, ESLint, and TypeScript checks passed after the change. The production frontend build remains unverified from Stage 13.
