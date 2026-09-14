# SCRIPE Venue Operator Vertical Slice 4 — Booking 360

**Status:** Implemented and verified  
**Date:** 2026-09-11

## 1. Product outcome

Provide one canonical operational reservation-detail route that composes existing RSB, Party, and
Facility Operations truth and becomes the destination from Operations Calendar and Booking Workspace.

## 2. Current code reality

RSB exposes a tenant-filtered reservation-by-id query, a separately permissioned hold query, and
append-only `BookingStatusHistory` persistence with no request-scoped history read. Operations Calendar
currently duplicates a small detail/confirm drawer. Booking Workspace has no canonical detail link.

## 3. Owning module

Resource Scheduling & Booking owns reservation, hold, lifecycle, interval, quantity, and history truth.

## 4. Participating modules

Party Kernel owns customer display identity. Facility Operations owns profile, Facility, operating
timezone, and usage-type metadata. The frontend Venue composition layer coordinates their bounded reads.

## 5. Scope

Read-only Booking 360, existing T06 Confirm reuse, Calendar navigation, Booking Workspace navigation,
graceful enrichment failure, EN/AR/RTL, accessibility, and evidence.

## 6. Out of scope

Check-in, no-show, completion, cancellation, rescheduling, resource changes, Pricing, Finance, payments,
Communication activity, Attention Center, Control Tower, and new lifecycle commands.

## 7. Dependencies

Verified Vertical Slices 1–3 and the existing T06 command.

## 8. Architecture decisions

Add the smallest same-module RSB operational-detail projection. Compose Party and Facility data in the
frontend through their existing repositories. Do not create a Booking 360 aggregate, table, cross-module
EF relationship, or cross-module DbContext read.

## 9. Domain model

No new domain entity. The projection reads `Reservation`, the currently live `BookingHold`, and ordered
`BookingStatusHistory` rows.

## 10. Aggregate invariants

Reservation remains lifecycle authority. The detail surface never mutates state except by dispatching
the existing T06 command.

## 11. Commands

Reuse `ConfirmReservationCommand` only.

## 12. Queries

Add a tenant-filtered `GetReservationOperationalDetailQuery`; no broad collection load.

## 13. APIs

Add `GET /api/v1/reservations/{id}/operational-detail`.

## 14. Permissions

Core detail requires `reservations.view`. Confirm requires `reservations.confirm`. Party, resource,
profile, and Facility enrichment obey their module-owned view permissions.

## 15. Feature gates

The RSB detail query requires `Venue.Enabled`.

## 16. Quotas

No new quota behavior.

## 17. Events

No new events.

## 18. Projections

The RSB projection contains encrypted IDs, reservation reference/status/schedule/quantity, a live active
hold where one exists, and deterministic lifecycle history. It contains no Party or Facility payload.

## 19. Persistence

Read-only repository extension for history-by-reservation. No model change.

## 20. Migrations

None required.

## 21. Backend

Added `GetReservationOperationalDetailQuery`, its response DTO, and
`GET /api/v1/reservations/{id}/operational-detail`. The handler reads only ambient-tenant-filtered
RSB repositories and returns encrypted stable IDs. `BookingStatusHistoryRepository` now provides a
reservation-scoped, chronological, no-tracking read.

Review also exposed a pre-existing T06 defect: an expired-but-unswept `Active` hold could be
converted before the expiry job ran. The existing hold CAS remains the linearization point, but now
atomically requires `Status == Active && ExpiresAtUtc > nowUtc`; the command supplies server UTC via
`IDateTimeProvider`. Exact expiry is rejected. Idempotency, tenant filtering, history, ledger, and
post-commit quota ordering are unchanged.

## 22. Frontend

Added `/venue/bookings/[reservationId]` with a Booking 360 domain/data/presentation submodule. It
loads one RSB projection, then composes exact Party customer and resource/profile/Facility reads.
Booking 360 owns only narrow display contexts, not sibling module entity types. Calendar blocks now
navigate to the canonical route and the duplicate Calendar detail sheet was removed. Confirmed
Booking Workspace results now offer both `View booking` and `Create another booking`.

Rendered sections are header/status, customer identity, schedule/resource/Facility/timezone,
quantity, live hold/confirmation, and lifecycle timeline. Missing Party or Facility enrichment
degrades locally without hiding core reservation truth. Contacts, notes/request context, usage type,
money, and communication activity are absent because current approved projections do not supply
them.

## 23. Flutter

Not involved.

## 24. Localization / RTL

Native English/Arabic locale parity covers every status, transition, state, and action. The shell
uses logical RTL layout while reference IDs stay LTR and lifecycle history remains chronologically
ordered. Dates and times are formatted in the Facility Resource Profile timezone; when enrichment
is unavailable the explicit safe fallback is UTC, never browser-local scheduling truth.

## 25. Security

Encrypted route identifiers, ambient tenant filters, backend permissions, feature gate, and graceful
permission-aware enrichment are enforced. T06 now checks expiry inside the persistence CAS rather
than trusting a client countdown or a read-then-write check. The known Site/Resource operator-scope
gap remains a carryover.

## 26. Compliance

Only the Party display projection already approved for the booking picker is used. Contact data is absent
because no approved restricted-field contact projection exists for this workflow.

## 27. Observability

Existing request/error telemetry applies. The only write remains the existing observed T06 path.

## 28. Tests

Tests cover Held, Confirmed, terminal and Pending Approval presentation; every lifecycle label;
history ordering; Party/Facility degradation; permission/feature/not-found/network states; server-
anchored hold time; expiry/conflict refresh; T06 double-submit/idempotency; Calendar and Workspace
navigation; EN/AR/RTL; semantic headings/timeline/buttons; focus after load/action; tenant isolation;
live/expired hold projection; and strict hold-CAS expiry boundaries.

## 29. Backfill / import

Not applicable.

## 30. Rollback / forward-fix

The additive endpoint and route can be removed independently. No data rollback is required.

## 31. Acceptance

Met. Both origin surfaces open canonical Booking 360; operators can understand the available customer,
resource/Facility, local schedule, quantity, current lifecycle, ordered history, and active hold; an
authorized live Held reservation can use existing T06; enrichments degrade independently; no fake
money or unsupported action is present.

## 32. Definition of Ready

Met: ownership, available fields, missing fields, composition boundary, and minimal backend gap were
identified from code before edits.

## 33. Definition of Done

Met at automated E3 evidence, subject to the documented browser and Docker environment gaps.

## 34. Evidence

| Gate | Result |
|---|---|
| Booking 360 focused frontend | **20/20 passed** across 6 files |
| Booking 360 + Calendar + Workspace focused | **61/61 passed** across 19 files |
| Complete frontend Vitest inventory | **699/699 passed** across 106 files in bounded one-worker shards |
| TypeScript | **Passed** (`npx tsc --noEmit`) |
| Full ESLint error gate | **Passed, 0 errors** (`npx eslint . --quiet`) |
| Next.js production build | **Passed**, 133 routes including `/venue/bookings/[reservationId]` |
| Booking 360 backend focused | **5/5 passed** |
| T06 confirmation/conversion focused | **38/38 passed** |
| Full RSB Application tests | **328/328 passed** |
| Controller permission/catalog parity | **1/1 passed** |
| API runtime architecture contracts | **41/41 passed** |
| Backend solution build | **Passed: 0 errors, 1 existing NU1903 warning** |
| Persistence/migrations | No model change; migration/model check not applicable |
| Diff hygiene | Backend, frontend, and root `git diff --check` passed |
| Interactive visual evidence | Local app started; no browser provider was exposed to this session |
| Docker-backed API integration | Not run; existing environment gap |

The complete frontend inventory was run as bounded shards: Core 21/111, Admin 14/63, Billing 12/41,
Custom Fields 25/319, Shared 9/82, Plugins 1/8, and Venue 24/75. The requested SDK 10.0.400 was no
longer installed; the only .NET 10 SDK available was 10.0.401, which produced all backend evidence.

## 35. Risks

Site/Resource operator scope is not yet an authoritative server-side scope. Docker and interactive browser
availability remain environment gaps. Party contact values are not available through the approved
picker projection. Actor display names are not composed because no approved identity reader was
available for this surface. Equal-timestamp history order is stabilized by persisted row ID.

## 36. Carryover

Check-in, no-show, completion, cancellation, rescheduling, resource change, Pricing, Finance, payments,
Communication activity, Attention Center, Control Tower, and Site/Resource scoped authorization remain
separate work packages. Unrelated worktree changes were preserved.
