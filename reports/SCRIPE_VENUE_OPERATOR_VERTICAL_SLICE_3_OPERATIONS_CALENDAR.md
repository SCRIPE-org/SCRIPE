# SCRIPE Venue Operator Vertical Slice 3 — Operations Calendar

**Status:** Implemented and verified at available E3 gates  
**Date:** 2026-09-10  
**Owning context:** Resource Scheduling & Booking (RSB), composed with Facility Operations and Party Kernel reads

## 1. Product outcome

An authorized Venue operator can open a day calendar, see capacity-occupying reservations across
bounded resource lanes, inspect a concise booking detail, confirm an eligible live hold, and move
from an empty time slot into the existing Booking Workspace without bypassing search or hold.

## 2. Current code reality

Existing reservation and hold reads are creation-time paged lists with optional single-resource or
single-reservation filters. They have no bounded interval query and cannot efficiently drive a day
calendar. T06 Confirm is implemented and verified. Check-in, no-show, complete, cancel, reschedule,
change-resource, and reject have domain enum/matrix entries but no production command endpoints.
There is no Booking 360 route and no reusable resource×time/virtualization primitive.

Facility Resource Profile list responses currently omit OperatingPolicy/timezone and usage types,
although the existing Venue client contract expects them. That prevents a production calendar from
selecting an authoritative resource timezone without an N+1 detail request per profile.

## 3. Owning module

RSB owns the bounded operations-calendar allocation projection, occupancy semantics, reservation
interval/status, hold expiry, and T06. It does not own Party display data or Facility profile data.

## 4. Participating modules

Facility Operations supplies facility/profile labels and timezone policy through its own API. Party
Kernel supplies customer identity lazily when a detail is opened. The Venue frontend is the
composition layer. No cross-module DbContext, repository, join, navigation, or FK is introduced.

## 5. Scope

Day navigation, facility/timezone/resource filters, at most 50 published leaf resource lanes,
bounded occupancy read, Held/Confirmed/CheckedIn blocks, active-hold expiry, detail sheet, T06,
explicit refresh, empty-slot Booking Workspace prefill, permissions, EN/AR/RTL, accessibility, and
evidence.

## 6. Out of scope

Control Tower, Attention Center, Booking 360, week/month views, Pricing, Finance, payments, invoices,
refunds, cancel/reschedule/change-resource, check-in/no-show/complete actions, public booking,
WebSockets, aggressive polling, and blackout/maintenance authoring.

## 7. Dependencies

Published leaf resources, Facility Resource Profiles with IANA timezone policy, existing
reservations/holds, Party read, T06, `Venue.Enabled`, effective permissions, and the existing Venue
frontend service/repository/DI/i18n architecture.

## 8. Architecture decisions

Add `GET /api/v1/operations-calendar` with `dateLocal`, `timeZoneId`, and a required comma-separated
bounded resource-id set. The server converts the local day start and next-day start through the
existing `TimeZoneContext`, producing a DST-safe 23/24/25-hour half-open UTC interval. Maximums are
50 resources and 500 returned blocks, with explicit truncation metadata.

The response contains only RSB-owned allocation truth and encrypted cross-module IDs. Facility and
Party enrichment remains API composition in the frontend. The timeline uses the server-returned UTC
bounds for positioning; display labels use `Intl` in the server-approved timezone. Chronology remains
left-to-right inside the timeline even when the surrounding product shell is RTL.

## 9. Domain model

No aggregate change. A repository read projection pairs an occupying Reservation with the expiry of
its one live, unexpired Active BookingHold when applicable.

## 10. Aggregate invariants

Occupying statuses are exactly Held, Confirmed, and CheckedIn, matching the existing conflict
predicate. Held is emitted only with an Active hold whose expiry is after the server `asOfUtc`.
Confirmed and CheckedIn occupy independently of a converted hold. Overlap is half-open:
`reservation.Start < day.End && day.Start < reservation.End`.

## 11. Commands

Only existing `ConfirmReservation` (T06) is exposed.

## 12. Queries

New bounded `GetOperationsCalendarQuery`; existing Facility, profile, resource, Party, and reservation
reads remain separately owned.

## 13. APIs

- `GET /api/v1/operations-calendar?dateLocal=&timeZoneId=&resourceIds=`
- Existing Facility/Profile/Resource list APIs
- Existing `GET /api/v1/Parties/{id}` for lazy detail enrichment
- Existing `POST /api/v1/Reservations/{id}/confirm`

## 14. Permissions

Calendar API and menu use `reservations.view`. Lane composition additionally needs
`facilities.view`, `facility-resource-profiles.view`, and `schedulable-resources.view` at their own
APIs. Party enrichment uses `parties.view` when available. T06 uses `reservations.confirm`.
Empty-slot continuation is shown only when the operator has the existing create/search/hold
permissions. No role names are used.

## 15. Feature gates

The calendar query implements `IRequireFeature` for `Venue.Enabled`; the workspace menu remains
feature-gated. Frontend feature UI is explanatory only.

## 16. Quotas

No quota change. T06 retains the verified quota kernel.

## 17. Events

No new event.

## 18. Projections

RSB projects encrypted reservation/resource/customer IDs, reservation reference, UTC interval,
quantity, occupying status, and live hold expiry. Resource/profile/facility labels and customer name
are composed from their owners without persistence duplication.

## 19. Persistence

Read-only repository query only; no schema or model change.

## 20. Migrations

None expected.

## 21. Backend

Add the bounded query/DTO/handler/controller and repository projection. Enrich the Facility-owned
profile list DTO with its already-owned OperatingPolicy and UsageTypes to resolve the discovered
timezone contract blocker. Register the calendar menu entry. Existing lifecycle handlers remain
unchanged.

## 22. Frontend

Add `/venue/calendar`, an operations-calendar domain/data/presentation submodule, bounded day
timeline, toolbar, resource lanes, blocks, detail sheet, and state/view model. Extend the Booking
Workspace with safe query-string prefill for facility/resource/date/start/duration; it still performs
Availability Search, T01, T04, and T06 normally.

## 23. Flutter

Not applicable.

## 24. Localization/RTL

Native English/Arabic key parity. Shell controls and detail sheet follow direction; the chronological
time canvas is explicitly LTR in both languages. Dates/times format with locale and authoritative
timezone.

## 25. Security

Ambient tenant filters remain authoritative. Resource IDs must decrypt inside the tenant-scoped RSB
query and are capped. Frontend facility/resource filters are not claimed as authorization. The known
site/resource operator-scope gap remains explicit.

## 26. Compliance

Customer display data is requested lazily from Party only after an authorized operator opens a
reservation. No customer copy is persisted by RSB or the Venue client.

## 27. Observability

Existing API telemetry applies. Explicit refresh reconciles other-actor changes. Domain conflicts,
feature denial, permission denial, range validation, truncation, and network failure have distinct UI
states.

## 28. Tests

Backend tests cover range/resource bounds, tenant and resource isolation, occupancy status, live hold
semantics, converted/expired exclusion, overlap boundaries, deterministic ordering, DST conversion,
feature declaration, and Facility profile timezone projection. Frontend tests cover service mapping,
layout math, touching blocks, timezone labels, navigation/filter invalidation, render states, detail,
T06 permission/success/conflict/expiry, empty-slot prefill, EN/AR/RTL, keyboard activation, and
accessible labels.

## 29. Backfill/import

None.

## 30. Rollback/forward-fix

The route/query/menu can be removed without data migration. Facility list enrichment is additive.

## 31. Acceptance

Met. An authorized operator can open `/venue/calendar`, select/navigate a local venue day, filter
published leaf-resource lanes, see live Held plus Confirmed/CheckedIn occupancy, open concise
booking detail, confirm an eligible live hold through existing T06, and continue from a genuinely
empty hourly cell into `/venue/bookings/new` with facility/resource/date/time/duration prefilled.
The destination still performs Availability Search, T01, T04, and T06; the calendar never writes a
reservation directly.

## 32. Definition of Ready

Met by repository discovery and the decisions above.

## 33. Definition of Done

Met for all available non-container and non-interactive-browser gates. Focused/full tests,
TypeScript, ESLint, frontend production build, full RSB/Facility tests, solution build, evidence,
and scope fences passed. No persistence model changed, so migration/pending-model checks were not
applicable. Interactive browser capture was attempted but no browser provider was available.

## 34. Evidence

| Gate | Result |
|---|---|
| Runtime SDK | **.NET SDK 10.0.400** |
| Focused Operations Calendar + prefill frontend | **37 passed / 0 failed** across 10 files |
| Full frontend Vitest | **686 passed / 0 failed** across all 101 files, executed in seven one-worker shards after the monolithic worker pool hit an environment OOM |
| TypeScript (`npx tsc --noEmit`) | **Passed** |
| Full ESLint error gate (`npx eslint . --quiet`) | **Passed, 0 errors** |
| Next.js production build | **Passed**, 133 routes including `/venue/calendar` and `/venue/bookings/new` |
| Focused RSB calendar query/repository/menu tests | **9 passed / 0 failed** |
| Focused Facility profile projection tests | **3 passed / 0 failed** |
| Controller permission/catalog parity | **1 passed / 0 failed** |
| API runtime architecture contracts | **41 passed / 0 failed** |
| Full RSB Application tests | **319 passed / 0 failed** |
| Full Facility Operations Application tests | **76 passed / 0 failed** |
| Backend solution build | **Passed: 0 errors, 54 warnings** (offline `NU1900` advisory lookups and the existing `NU1903` on `SSH.NET 2023.0.0`) |
| Backend/frontend/root `git diff --check` | **Passed** (line-ending notices only) |
| Persistence/migrations | No model change; no migration or pending-model-change check required |
| Interactive EN/AR visual check | Attempted against a ready local Next dev server; unavailable because this session exposed no browser provider (`getBrowser` and `iab` both unavailable) |
| Docker-backed API integration | Not run; the existing Docker environment gap remains |

The full frontend test inventory was enumerated and covered by Core (21 files/111 tests), Admin
(14/63), Billing (12/41), Custom Fields (25/319), Shared (9/82), Plugins (1/8), and Venue
(19/62): 101 files and 686 tests total.

## 35. Risks

No authoritative operator site/resource scope exists. The profile list contract was additively
enriched for timezone correctness. Resource count is bounded without virtualization. Party enrichment is lazy, so
blocks show reservation reference/status rather than a customer name until opened. Setup/cleanup
buffers remain availability/conflict truth but are not separately projected as calendar blocks.

## 36. Carryover

Week/month views, bulk Party projection, Booking 360, the remaining lifecycle commands, realtime,
site/resource authorization, Control Tower, and commercial/financial context remain future slices.
Docker-backed API integration and interactive visual capture remain environment gaps. Automated
Arabic/RTL DOM behavior, locale parity, chronological LTR timeline direction, keyboard focus, and
accessible names are verified. Unrelated worktree changes were preserved.
