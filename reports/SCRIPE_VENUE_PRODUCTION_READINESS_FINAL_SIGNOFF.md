# SCRIPE Venue — Production Readiness Final Sign-off

**Date:** 2026-09-14
**Branch:** `Venue`
**Decision:** **AMBER — do not approve production deployment yet**

## What is ready

- The committed Venue operator vertical slices cover resource profile, availability,
  booking request/confirmation, Operations Calendar, Booking 360, live operations,
  and booking-change operations without introducing cross-module DbContext access.
- The final remediation prevents Venue Overview from inventing a facility, silently
  substituting a selected facility, exceeding the Operations Calendar's 50-resource
  request contract, or deriving KPIs from a calendar response that declares itself
  truncated.
- Cairo date-boundary handling now accepts a transition date at its first valid local
  instant while retaining strict rejection of an operator-entered nonexistent time.

## Current automated evidence

| Gate | Result |
| --- | --- |
| Backend solution build | Passed: `dotnet build SCRIPE-Backend.sln --no-restore -v:q`, 0 warnings / 0 errors. |
| RSB application tests | Passed: 385 / 385. |
| New resource-profile filter tests | Passed: 3 / 3. |
| Core Cairo timezone tests | Passed: 159 / 159. |
| Venue Overview focused tests | Passed: service 6 / 6 and view 3 / 3. |
| Complete frontend regression | Passed: 110 files / 737 tests in deterministic serial shards. |
| TypeScript | Passed: `npx tsc --noEmit`. |
| Frontend lint | Exit 0; 0 errors and 653 pre-existing repository warnings. |
| Frontend production compiler | Passed: `npx next build --experimental-build-mode compile`, no stderr, all 129 routes emitted. |

## Blocking evidence and decisions

| Item | Why it blocks a production sign-off | Required closure |
| --- | --- | --- |
| Authoritative Site/Resource scope (VPR-01) | Tenant isolation does not decide which operator may see or act on which site/resource. The existing scope model has no target-set resolver or Venue enforcement point. | Make the four documented product decisions, then implement an Identity-owned auditable scope contract and enforce it in Facility Operations and RSB reads/mutations with negative IDOR tests. |
| Real provider/API proof (VPR-02, VPR-07) | Docker/Testcontainers/provider concurrency evidence was explicitly excluded by the user for this mission. | Run the existing and missing provider/API lifecycle, quota, migration, and adversarial booking-change tests in a controlled provider-capable environment. |
| Browser EN/AR RTL/a11y journey (VPR-05) | No seeded frontend/API stack is runnable from this checkout; component tests are not browser/RTL visual proof. | Start a controlled stack, add/run authenticated Venue Playwright scenarios in English LTR and Arabic RTL, including keyboard/focus/dialog/calendar/timeline and narrow viewport coverage. |
| Normal frontend production build (VPR-09) | This machine compiles the application but its Next static-generation worker exits 134 under the available disk/worker-memory conditions. Compile mode is deliberately not a substitute for final generation. | Run normal `npm run build` in release CI or another machine with sufficient free disk and worker memory, and retain the successful exit/artifacts. |

## Scope and persistence assessment

The final change stays inside Resource Scheduling & Booking and the Venue frontend.
Facility Operations IDs are treated only as encrypted stable references; RSB does not
read Facility Operations persistence. No persistence model changed, so no migration or
pending-model-change work is required for this remediation.

## Release recommendation

The branch is suitable to commit, push, and use for a **controlled tenant-wide user-test
pilot only where operators are intentionally allowed tenant-wide Venue access**. It is
not production-ready and must not be represented as such until every AMBER item above
has current execution evidence. The detailed evidence and remediation history are in
`SCRIPE_VENUE_FULL_SYSTEM_VERIFICATION_AND_REGRESSION_AUDIT.md` and
`SCRIPE_VENUE_PRODUCTION_READINESS_MISSION.md`.
