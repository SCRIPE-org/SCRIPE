# Stage 15 — Shared Lookup Paging Guards

Date: 2026-10-14

## Change

The shared `EntityLookupRegistry` now normalizes page values and page size before invoking an owning module's provider. This closes the gap where `PagedResult` previously corrected only response metadata after the provider had already received negative values or an excessive page size. Requests whose normalized page and size would overflow a 32-bit provider offset now return a validation error without querying the provider. The request contract comments and unit tests describe the pre-query behavior.

PartyKernel source and tests were not edited.

## Verification

| Command | Working directory | Result |
|---|---|---|
| `dotnet test tests\\Core.Application.Tests\\Core.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~EntityLookupRegistryTests" --logger "console;verbosity=minimal"` | `D:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend` | PASS, exit 0: 37 passed, 0 failed, 0 skipped. This built the Core Application test dependency graph and ran the focused registry suite. |
| `node_modules\\.bin\\vitest.cmd run --no-file-parallelism --maxWorkers=1 --reporter=dot` | `D:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend` | PASS, exit 0: 267 files, 2,579 tests passed, 0 failed; duration 940.60 seconds. This is the full-suite rerun after the five missing locale translations were added. |
| OrganizationCore PostgreSQL fuzzy acceptance against `SCRIPE_SHARED_SF_ORGCORE_TEST`, with the fixture-required `SCRIPE_ORGCORE_POSTGRESQL_TEST` set in-process from the local PostgreSQL development config and retargeted in memory | `D:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend` | UNKNOWN: wrapper did not return the captured output or exit code; no sanitized log was written. After several minutes, no `dotnet`/test-host process remained, and only the idle wrapper was interrupted. Do not count the modified PostgreSQL regression as passing. |

The preceding first focused build attempt failed to compile because the new local page variable collided with the existing result variable; the local was renamed, then the complete focused suite passed. The compile failure was corrected in this stage.

## Remaining acceptance

The same-name cross-tenant candidate regression added to `OrganizationCorePostgreSqlAcceptanceTests` still needs an inspectable PostgreSQL result. Existing 270/270 OrganizationCore evidence predates this added assertion. Other provider, full solution, and Party-owner acceptance remain open as listed in the living ledger.

## Idempotency and frontend Axios status

| Question | Evidence-based status |
|---|---|
| Is the frontend using Axios? | Yes. The shared `ApiService` creates authenticated and public Axios instances and owns the request/response interceptors. No evidence supports replacing the established HTTP client. |
| Does the frontend preserve a business key on selected retries? | Yes, for the tested paths. The focused API-service tests exercise explicit `Idempotency-Key` preservation through simulated 503, network failure, and 401 refresh retries while a transport nonce is refreshed. `postWithRetry`/`putWithRetry` do not retry without an explicit business key. The full Vitest suite passed 2,579/2,579. |
| Is all frontend idempotency complete? | Unverified. Adapter tests do not prove every UI action creates and retains one key for the full user-intent lifecycle, nor every module's offline/retry path. |
| Is backend idempotency complete? | No. CatalogPricing and Finance have selected PostgreSQL acceptance; the overall ledger still marks broad idempotency transactions, module adoption, quotas/outbox atomicity, retention, and provider parity PARTIAL or BLOCKED. |

Axios is the current supported client and the exercised behavior passes; this is not a claim that every API mutation or end-to-end server replay path is complete. See the delivery-root dashboard for the remaining acceptance gates and strict DoD ratio.

## DoD snapshot

The living acceptance ledger contains 37 explicit gates: 2 PASS, 23 PARTIAL, 10 BLOCKED, 1 NOT_IMPLEMENTED, and 1 DEFERRED. Strict verified DoD is therefore **2/37 (5%)**; partial implementation does not count as a passed gate. This is an acceptance-gate ratio, not a code-completion estimate. The complete current dashboard is `00_PROGRESS_DASHBOARD.md` at the delivery root.

## Stage outcome table

| Measure | Result |
|---|---|
| Work completed in this stage | Shared provider paging bounds added; frontend full suite rerun; idempotency/Axios evidence status appended. |
| Stage-specific verification | Core lookup 37/37 pass; frontend 2,579/2,579 pass. |
| PostgreSQL fuzzy regression | NOT VERIFIED; latest attempt returned no inspectable output or exit code. |
| Strict overall DoD | **5% (2 of 37 gates fully PASS)**. |
| Remaining high-value work | PostgreSQL acceptance with inspectable output; backend persistence/reliability/provider gates; frontend production build; Party owner handoff. |

## Owner-requested completeness check — idempotency and Axios

| Area | Current evidence | Status and limit |
|---|---|---|
| Backend idempotency identity | `IdempotencyKey` scopes caller keys by tenant and operation, validates required values, and caps key length. Core exposes `IIdempotencyStore`; its documented Core implementation is in-memory and only protects one process. | **PARTIAL.** A shared contract does not establish durable, cross-process behavior. Durable guarantees are module-owned and have only the tested adopter coverage recorded in the acceptance ledger. Atomicity across all business mutations, quotas, receipts, and outbox writes is not proven for every module. |
| Frontend business-intent keys | Venue Booking360 creates and retains keys for particular operations. `ApiService` preserves an explicitly supplied `Idempotency-Key` across retry attempts and does not invent one for an unkeyed mutation. | **PARTIAL.** This is the right separation between stable business intent and per-attempt transport nonce, but it does not prove every mutation caller supplies a key or that every backend endpoint persists and replays it correctly. |
| Axios service behavior | The shared service uses authenticated and public Axios instances, request/response interceptors, CSRF and tenant headers, refresh handling, and retry helpers. Focused tests exercise keyed retry and nonce separation. | **PARTIAL.** The code has tested behaviors; “best Axios” is not a measurable acceptance criterion, and the implementation has not been demonstrated perfect across every consumer, 401/refresh race, cancellation, or full production build. |
| Overall completeness | The living acceptance ledger still marks idempotency, multi-provider coverage, and final acceptance as partial or blocked. | **NOT COMPLETE.** No evidence supports saying all requested functionality, architecture rules, or tests are fully complete. |

Evidence inspected for this check: `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyKey.cs`, `IIdempotencyStore.cs`, `SCRIPE-Frontend/src/core/services/api.service.ts`, `api-service-business-intent.test.ts`, and `SCRIPE-Frontend/src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.ts`. The exact remaining gates are maintained in the living acceptance ledger.
