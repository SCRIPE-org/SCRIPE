# Stage 87 — Venue quote confirmation fails closed (2026-10-15)

**State:** COMPLETE for the bounded Venue booking modal behavior, tests, and frontend Release build. This stage remains limited to the named consumer and does not close platform-wide gates.

## Actual stage scope

Correct the existing `ClickToBookModal` behavior when CatalogPricing cannot return a persisted quote. Preserve the component's stable quote intent key and expiry across an actual lost-response retry.

## Decisions and ownership

Quote calculation and persistence remain owned by CatalogPricing. Venue can confirm only with the server-issued quote ID. The UI no longer manufactures a quote-shaped estimate for booking confirmation. No Party source or policy changed. No database, migration, dependency, or API contract changed in this stage.

## Files and real behavior changes

- `SCRIPE-Frontend/src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.tsx`: clears a prior quote while recalculating; on failure leaves `quote` null and shows the localized unavailable message; disables booking confirmation until an actual quote exists. The `handleConfirm` guard remains in place.
- `SCRIPE-Frontend/src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx`: verifies first response-loss failure stays disabled, a same-intent rerender reuses key and expiry then enables confirmation on actual replay, and persistent pricing failure never creates a draft or fake quote.
- `SCRIPE-Frontend/src/modules/venue/operations-calendar/locales/operations-calendar.en.ts` and `operations-calendar.ar.ts`: add matched English/Arabic quote-unavailable copy.

## Before → after

Previously, a failed quote request created an `ESTIMATE` with a random ID and a hard-coded amount, displayed it under “Authoritative Price,” and left confirmation enabled. Confirmation could then create a draft and hold before sending that nonexistent quote ID to the backend. Now the modal reports that a verified quote is required, keeps confirmation disabled, and creates no draft on that failure path. On an ambiguous response, a repeated calculation retains the same business-intent key and quote expiry; the provider-backed retry returns the original quote and confirmation becomes available.

## Verification

Commands ran on 2026-10-15 from `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`:

| Command | Result |
|---|---|
| `node node_modules\vitest\vitest.mjs run src\modules\venue\operations-calendar\src\presentation\components\ClickToBookModal.test.tsx src\modules\venue\operations-calendar\locales\operations-calendar.locales.test.ts` | Exit 0; 2 test files, **3 passed, 0 failed**. The modal tests cover lost-response key/expiry recovery and fail-closed persistent failure; locale test confirms English/Arabic key parity. |
| `node node_modules\vitest\vitest.mjs run src\modules\venue\operations-calendar` | Exit 0; **7 test files, 19 passed, 0 failed** across the complete Operations Calendar slice. |
| `node node_modules\typescript\bin\tsc --noEmit` | Exit 0; no diagnostics. |
| `node node_modules\eslint\bin\eslint.js` on the changed modal, test, and locale files plus the commercial-pricing service and docs content | Exit 0; no diagnostics. |
| `node node_modules\next\dist\bin\next build --webpack` with `$env:CIRCLE_NODE_TOTAL = '3'` | Exit 0; webpack compiled in 57 seconds, TypeScript completed in 53 seconds, and **146/146** static pages generated using 2 workers. `.next/BUILD_ID` and `.next/prerender-manifest.json` exist. |
| `node node_modules\next\dist\bin\next start --port 31873`, followed by `Invoke-WebRequest http://127.0.0.1:31873/docs/modules/catalog-pricing-overview` | Server ready in 219ms; HTTP **200**. Sandbox networking denied the first loopback request; the same read-only request succeeded with the approved local runner. The server was stopped and port 31873 verified closed. |

The first test run failed because its mock recreated the translation callback each render, causing the effect to issue repeated quote calls. Inspection confirmed the production provider memoizes `t`; the test mock was corrected to maintain a stable function. The rerun passed. An earlier default-worker build exited 1 during static generation and left no prerender manifest; limiting Next to two workers produced a complete build and HTTP 200 smoke response. This verifies the bounded build configuration but does not independently establish the exact cause of the earlier worker failure. No test-runner or build output file was added to the delivery folder.

## Residual risks and acceptance effect

This stage does not prove a browser-level live API flow or the entire Venue booking lifecycle. The API/service tests and CatalogPricing PostgreSQL and SQL Server LocalDB persistence tests are recorded in Stage 86. Oracle remains unverified for quote replay. No strict DoD gate is newly closed; overall strict DoD remains **2/37 (5%)**.

