# Stage 140 — Booking 360 intent keys are bound to action payloads

**Date:** 2026-10-16  
**Status:** Implemented and verified by focused frontend tests, TypeScript, and ESLint.  
**Acceptance impact:** `FRNT-02` remains PARTIAL; strict DoD remains **2/37 (5%)**.

## Verified defect and correction

Venue lifecycle receipts now reject the same key when a cancellation or no-show reason changes. Booking 360 previously retained one idempotency key for each reservation/action pair, even after an ambiguous network failure. If the operator edited the reason before retrying, the client sent a different payload with the old key and received a payload-conflict response.

The view model now stores the pending key with a canonical identity for the action inputs. Identical submissions reuse the key, preserving safe recovery after an unknown response. A changed reason, reschedule target/interval, resource-change target/interval, or resolved price quote replaces the pending key with a new one. Confirmation resolves its quote before selecting the key, so a refreshed quote cannot reuse a receipt key bound to a prior quote. The map stores at most one pending intent per action slot for the mounted view model. No-payload lifecycle actions retain stable identities.

## Changed files

- `SCRIPE-Frontend/src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.ts`
- `SCRIPE-Frontend/src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.test.tsx`
- `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/{en,ar,de,es,fr,ru,zh}.ts`
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_140_BOOKING360_INTENT_KEY_PAYLOAD_BINDING_2026-10-16/STAGE_140_BOOKING360_INTENT_KEY_PAYLOAD_BINDING_2026-10-16.md`
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/00_PROGRESS_DASHBOARD.md`
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md`

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`.

| Command | Result |
|---|---|
| `vitest.cmd run src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.test.tsx --reporter=dot` | **Exit 0**, 18 passed, 0 failed. Includes same/different reason intent retry and expired-quote confirmation identity. |
| `vitest.cmd run src/modules/venue/booking-360/src --reporter=dot` | **Exit 0**, 8 files passed, 47 tests passed. Test execution used an ephemeral `TEMP`/`TMP` directory at the SCRIPE workspace root because the sandbox's default temporary-directory rename failed with `EPERM` before collection. The temporary directory was removed after execution. |
| `tsc.cmd --noEmit` | **Exit 0**, no diagnostics. |
| `eslint.cmd src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.ts src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.test.tsx` | **Exit 0**, no diagnostics. |

After the code test run, the existing seven-language docs portal retry description was updated to explain that unchanged retries keep their key and edited reasons start a new intent. The audit and static checks below ran after that locale edit.

| Command | Result |
|---|---|
| `vitest.cmd run src/modules/shared/docs/src/locales/docsDeepAudit.test.ts --reporter=dot` | **Exit 0**, 3 passed, 0 failed; audit reports 260 registered pages across seven locales after documenting the quote-refresh rule. Used the same ephemeral `TEMP`/`TMP` override and removed its directory afterward. |
| `tsc.cmd --noEmit` followed by ESLint for the seven changed docs locale modules | **Exit 0**, no diagnostics. |

The new parameterized regression covers both cancellation and no-show: two identical deliveries after network-unknown failures reuse a key, while an edited reason gets a different key. These are E2 component/view-model tests using a repository test double; they do not prove real endpoint/provider replay or database atomicity. The test suite emitted two expected offline API-error logs from existing component tests; they did not fail the suite.

No backend, Party, database, migrations, seed data, or provider configuration was changed in this stage. PostgreSQL/SQL Server/Oracle results are unchanged and must not be inferred from these frontend checks.

While selecting the next provider check, the `.env.development` PostgreSQL host did not satisfy the Venue acceptance fixture's loopback-only connection guard. The test command was refused before setting its provider test variable or opening a database connection; no migration or seed ran. No host or connection detail is included. The guard was left intact.

## Remaining limits

The shared frontend gate remains partial: browser E2E, server contract behavior for all action callers, reload recovery, and Party consumer compatibility are not covered by this slice. `FRNT-02` does not close, and overall DoD remains **2/37 (5%)**.
