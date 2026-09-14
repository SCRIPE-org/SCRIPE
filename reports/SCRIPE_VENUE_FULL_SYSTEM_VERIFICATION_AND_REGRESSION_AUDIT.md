# SCRIPE Venue — Full System Verification and Regression Audit

**Audit date:** 2026-09-14
**Branch:** `Venue`
**Scope:** Facility Operations, Resource Scheduling & Booking (RSB), Venue frontend slices 1–6, and the Entitlements quota boundary.
**Evidence rule:** source inspection is marked *static*; commands and automated tests are marked *executed*. A green build is not treated as production evidence.

## A. Executive result

**Status: implementation-verified and suitable for a controlled, tenant-wide user-test pilot; not production-ready.**

The Venue vertical slices form a coherent tenant-scoped operator journey: operational resource profile, recurring/exception availability, booking request and confirmation, operational calendar, Booking 360, live terminal actions, and booking-change actions. RSB keeps booking-time truth in its own context and reaches Entitlements only through the quota contract.

Two genuine frontend correctness defects were found and fixed locally: when no Facility Operations facility existed, Venue Overview fabricated `Main Facility` / `default-facility` and issued an operations-calendar query with that invented identifier; and a 51-resource facility exceeded the Operations Calendar's server-enforced 50-resource request bound. The overview now returns an explicit empty state without that query, pages facility-scoped resources, and composes bounded calendar batches without deriving KPIs from an explicitly truncated response.

Production approval remains blocked by an authoritative site/resource data-scope decision, an explicitly accepted real-provider evidence gap, and an unexecuted browser RTL/accessibility walkthrough. Those are not cosmetic caveats: the first is a security/authorization boundary, and the latter two are release-evidence gaps.

## B. Baseline and worktree protection

| Item | Result |
|---|---|
| Superproject | `Venue`; final remediation pointer commit is recorded with this report |
| Backend | `Venue` at `b52cc2dd198314841de96b45d3d6792ebdfb6fb8`; pushed |
| Frontend | `Venue` at `ffb704a3f1cf683496fc777a3c6e9c5686c7715f`; pushed |
| Audit/remediation edits | Scoped RSB query contract, Venue Overview composition, and the two readiness reports only |
| Pre-existing root change | `reports/SCRIPE_VENUE_RELEASE_READINESS_AUDIT_2026-09-13.md`; preserved untouched |
| Other staged submodule pointer | `SCRIPE-Dev-Tools`; preserved untouched and excluded from this release commit |
| Secondary worktree | `SCRIPE-worktrees/venue-exec` remains dirty and was not deleted; it needs explicit discard/merge disposition before cleanup |
| Diff whitespace | `git diff --check` passed for the root and frontend audit diff (line-ending advisory only) |

The prior `scripe.bundle` removal is already included in `f52b79cf`; no bundle was recreated by this audit.

## C. Execution environment

| Component | Evidence |
|---|---|
| OS | Windows 10 `10.0.26200.0` |
| .NET SDK | `10.0.401` |
| Node / npm | `v24.14.0` / `11.18.0` |
| Backend solution | 100 projects discovered from `SCRIPE-Backend.sln` |
| Docker | Docker Desktop was started successfully and `docker info` reached Server `29.7.2` / `overlayfs`; the user explicitly excluded Docker/provider work from this mission |

Docker/Testcontainers integration tests were not run by explicit mission direction. This is an accepted evidence gap, not a passing result.

## D. Executed build, test, and model checks

| Gate | Command / evidence | Result |
|---|---|---|
| Backend build | `dotnet build SCRIPE-Backend.sln --no-restore -m:1 -v:minimal` | **Passed**: 0 errors, 1 pre-existing/deprecation warning in `TestWebApplicationFactory.cs` for `PostgreSqlBuilder` |
| RSB domain tests | `ResourceSchedulingBooking.Domain.Tests` | **Passed**: 108 / 108 |
| RSB application tests | `ResourceSchedulingBooking.Application.Tests` | **Passed**: 385 / 385, including Cairo date-boundary and profile-filter regressions |
| Core timezone tests | `Core.Application.Tests` | **Passed**: 159 / 159, including Cairo spring/fall runtime-rule regressions |
| Entitlements quota tests | `Entitlements.Application.Tests` | **Passed**: 241 / 241 after rerun |
| First Entitlements attempt | Same suite | 239/240 then `OutOfMemoryException` while SQLite/EF test harness constructed; the isolated failing test passed, then the full rerun passed 241/241. Recorded as host-memory instability, not an assertion failure. |
| RSB pending-model check | PostgreSQL, SQL Server, Oracle contexts | **Passed**: no pending model changes in all three contexts |
| Frontend typecheck | `npx tsc --noEmit` | **Passed** after the overview correction |
| Frontend focused regression | Overview service and view tests | **Passed**: 2 files / 9 tests |
| Frontend complete test suite | `npm run test:regression` | **Passed**: three sequential native shards, single worker/no file parallelism; 37 files/316 tests + 37/192 + 36/229 = **110 / 110 files, 737 / 737 tests**. This replaces the unstable monolithic forks-worker run without skipping any test. |
| Frontend lint | `npm run lint` | Exit 0: 0 errors, 653 warnings. This is not a clean lint gate; warnings are predominantly outside Venue. |
| Frontend production compiler | `npx next build --experimental-build-mode compile` | **Passed**: no stderr; compiled successfully and emitted all 129 routes. Next reports that `generate` or `generate-env` remains necessary to finalize the build. |
| Frontend normal production build | `npm run build` | **Not passed on this workstation**: compilation completes, then Next's isolated static-generation worker exits `134`. The parent 4 GiB heap does not apply because Next strips that limit from the worker; about 1.4 GiB remains free while `.next` alone is about 1.57 GiB. This is an environment/release-runner gate, not a green build. |
| Backend wrapper | `scripe test backend` | Executed non-Docker projects passed, but wrapper ended failure because its exclusion filter was passed to `API.IntegrationTests` and matched no tests. This is a CLI/test-runner gate defect, not a product assertion failure. |

The previous monolithic Vitest worker OOM is characterized and mitigated by a reproducible native-shard script. The complete suite now has a fresh green result after the overview correction.

## E. Ownership and boundary audit

**Verified statically:**

- Facility Operations owns operational profiles; RSB owns availability calendars, exceptions, holds, reservations, occupancy, lifecycle, and booking-time truth.
- RSB has no `EntitlementsDbContext`, Facility Operations DbContext, or Party DbContext access. Quota recovery uses `IQuotaCounterService`, not Entitlements persistence.
- Venue frontend follows view → viewmodel/service → repository → API service layering. No direct `fetch`, Axios, or raw `/api` use was found under `src/modules/venue`.
- Booking 360 and Venue Overview compose module contracts/read models instead of a cross-module EF join.

**Not complete:** no authoritative server-side Site/Resource operator-scope authorization was found. Tenant isolation is necessary but insufficient when a tenant has multiple sites/resources and different operators must not see or act on all of them. This is a **P1 production blocker**.

## F. Reservation lifecycle and persistence discipline

`ReservationLifecycle` is the lifecycle authority. The legal matrix is explicit: Draft → Requested/Held/Cancelled; Requested → Held/Rejected/Cancelled; Held → PendingApproval/Confirmed/Rejected/Expired/Cancelled; PendingApproval → Confirmed/Rejected/Cancelled; Confirmed → CheckedIn/NoShow/Cancelled (and explicitly deferred PartiallyFulfilled); CheckedIn → Completed/Cancelled (plus deferred partial fulfilment); terminal states reject transitions.

T14/T15 are correctly modeled as confirmed-allocation changes, not a second reservation-status authority. T11 and T16 are marked deferred rather than silently exposed as actions.

The request, confirmation, operational lifecycle, and change-operation handlers use the established transaction/CAS repository path. Zero affected rows is treated as an actor-lost/state conflict path, with history/idempotency/capacity work inside the transaction. Existing tests cover status CAS callers, duplicate operational requests, rollback on history failure, request concurrency, and concurrent hold conversion.

**Remaining evidence gap:** a real-provider adversarial matrix was not found for simultaneous T14/T15 changes (including A→B/B→A swap/deadlock, reschedule-vs-cancel, and terminal action after a moved allocation). This is **P2** and should be added before high-contention customer traffic.

## G. Capacity, quota, and recovery

- Capacity allocation has decision-plus-post-CAS confirmation/retry coverage; concurrent hold conversion has an exactly-one-winner test.
- Terminal lifecycle/capacity behavior is covered in the existing predicate and operational transaction suites.
- `BookingQuotaReconciliationJob` is registered through the existing job infrastructure. It enumerates relevant tenants, calculates `[UTC month start, next UTC month start)`, counts T06 history rows for Used and Active holds for Reserved (including unswept expired holds), calls `IQuotaCounterService.ReconcileAsync`, logs per tenant and summary, and isolates one tenant failure.
- RSB quota tests and Entitlements reconciliation/concurrency tests passed as recorded in section D.

The source implementation and tests support the requested non-pooled, non-financial quota recovery slice. No cancellation, pricing, finance, or pooled-quota behavior was added by this audit.

## H. Availability, timezone, and calendar audit

Availability calendars, recurring windows, exceptions, blackouts/maintenance, precedence resolution, and operator calendar data are present. Tests cover the primary resolver paths and typed rejection of an operator-entered nonexistent time.

**Cairo runtime correction completed:** the local runtime's `Africa/Cairo` rules show a 2026 spring transition that skips local midnight (24 April 00:00–00:59) and a fall transition with an ambiguous 23:00 hour (29 October). The original date-boundary callers incorrectly called strict wall-clock conversion at midnight, making Operations Calendar reject the entire spring-transition date and making an Availability Calendar unable to start on that date. `TimeZoneContext.ToUtcStartOfLocalDate` now advances a *date-boundary range only* to the first valid local minute; strict `ToUtc` still rejects an entered nonexistent booking/exception time. The Operations Calendar day range and Availability Calendar effective dates use this method. Core tests verify the spring first-valid-instant and 25-hour fall day; RSB tests verify the Cairo 23-hour calendar range and effective-date persistence. Both modified suites are green (159/159 Core, 382/382 RSB Application).

Calendar rendering and query contracts use resource/profile time-zone values rather than browser time as booking truth. The overview's default date derives from UTC browser time until a selected operator date is supplied; this is a smaller date-boundary UX risk worth covering in browser tests.

## I. Frontend operator journey audit

The implemented route/component surface supports:

1. resource profile and operational configuration;
2. recurring availability and blackout/maintenance authoring;
3. availability/booking request and confirmation;
4. operations calendar;
5. Booking 360 detail;
6. live check-in, no-show, cancel, and complete actions;
7. booking-change/reschedule/transfer operations;
8. Venue Overview KPIs, workload, upcoming schedule, resource activity, and explicit deferred-activity messaging.

Tests cover dialogs, validation, error mapping, focus restoration, `aria-live` feedback, RTL shells and chronological calendar/timeline behavior, and EN/AR locale parity for Venue-owned modules. Browser-level visual and keyboard walkthroughs were not executed. Playwright is installed, but only has Login/Admin specifications; no Venue scenario exists. At audit time no frontend listener was running on `3000` and no API listener was running on the configured `5035`, so an authenticated Venue browser journey could not be honestly run. Automated DOM tests are useful but not RTL visual proof.

### Venue Overview finding corrected in this audit

`VenueOverviewService` previously substituted a fictional facility identity when the tenant had none. This could make an empty tenant appear operational and issue a calendar call for an ID that does not exist. The local frontend correction:

- adds an `empty` overview stage;
- returns no invented facility ID/name and no booking query when no facility exists;
- renders a clear, localized empty state;
- adds English/Arabic copy and service/view regression tests.

### Overview scalability limitation

Overview remains a frontend composition, not a server projection. It now retrieves profiles for the selected facility, pages facility-scoped RSB resources through a bounded encrypted-profile filter, and batches calendar reads at the authoritative 50-resource limit. When a calendar response is explicitly truncated, it returns a localized limited state rather than partial KPIs. Party enrichment is still deduplicated but uses individual contract calls rather than a batch endpoint; a server projection remains a future optimization, not a correctness blocker for the current bounded flow.

## J. Localization, accessibility, and design-system assessment

Venue-owned EN/AR locale tests and RTL-aware component tests exist. No raw direct HTTP calls were found, and no raw status-color usage from the prohibited audit palette was identified in the inspected Venue surfaces. Shared controls are used for dialogs, forms, empty states, status feedback, and actions.

The remaining required release evidence is a real browser pass in English LTR and Arabic RTL covering calendar, forms, dialogs, tables, timeline chronology, keyboard navigation, focus return, and narrow layouts. It requires a controlled started and seeded stack, plus Venue-specific Playwright scenarios. Marked **P2**.

## K. API and authorization assessment

Controllers are Admin-gated and command records carry `Venue.Enabled` feature requirements. Inspectable critical transitions T01/T02/T04/T06/T09/T10/T12/T13/T14/T15 retain server-side command handling rather than frontend-only checks. Read-by-ID tests use indistinguishable not-found behavior for foreign tenants, reducing ID-existence leakage.

This remains **E3 automated evidence**, not E4 runtime security proof: Docker-backed API integration/auth-context tests were explicitly excluded from this mission, and the missing site/resource scope makes a production authorization sign-off inappropriate.

## L. Migrations and provider readiness

The RSB model reports no pending changes for PostgreSQL, SQL Server, or Oracle. This establishes model/migration alignment, but not execution evidence for new/upgrade migrations on all provider engines. Provider execution remains an explicitly accepted external evidence gap in this mission.

## M. Known gaps and required closure order

| Priority | Gap | Required action |
|---|---|---|
| P1 | No authoritative Site/Resource operator data scope | Define scope source/contract, enforce it in every RSB and Facility Operations read/mutation, and add negative cross-site/resource tests. |
| P1 | Real-provider/API integration evidence intentionally unexecuted | User explicitly excluded Docker/provider work. Before production, execute Testcontainers/API security, lifecycle, quota, concurrency and migration tests in a controlled environment. |
| P2 | T14/T15 adversarial concurrency matrix absent | Add real-provider tests for competing transfers/reschedules, cancellation races, terminal-action-after-move, and swap/deadlock behavior when provider verification is reopened. |
| P2 | Browser LTR/RTL and a11y walkthrough absent | Run the real operator journeys in English and Arabic, including calendar/timezone and keyboard/focus flows. |
| P1 | Normal frontend production build not finalized on this workstation | Run `npm run build` on a release-capable CI/runner with sufficient disk and worker memory; retain the final exit code and artifacts. |
| P3 | Backend test wrapper no-match failure | Fix `scripe test backend` filtering so the release command accurately reports the non-Docker suite. |
| P3 | Global frontend lint warnings | Establish a warning-reduction work package; do not call lint clean while 653 warnings remain. |

## N. Regression-risk summary

The highest risks are authorization scope and contention around booking changes, not the basic happy path. The current CAS/transaction design and focused test suite materially reduce double-transition/double-hold risk. The remaining risk is that production has not yet exercised the real provider, data scope, and browser interaction surfaces together.

## O. Release recommendation

**Do not deploy or describe Venue as production-ready yet.**

The audited code is suitable to commit and for a **controlled tenant-wide user-test pilot** after the unrelated worktree changes are intentionally separated. That pilot must not claim site/resource restricted-operator authorization, high-scale overview behavior, browser-validated RTL/a11y, or real-provider concurrency proof. It is appropriate only where every test operator is intentionally permitted to see the whole tenant's Venue data.

Before a production go/no-go, resolve VPR-01's authority model and implementation, collect the explicitly deferred provider evidence, complete the real EN/AR browser walkthrough, and obtain a successful normal frontend production build from a release-capable runner. The secondary `venue-exec` worktree must be reviewed/merged or explicitly discarded before filesystem cleanup; deletion without that decision risks losing unrelated work.
