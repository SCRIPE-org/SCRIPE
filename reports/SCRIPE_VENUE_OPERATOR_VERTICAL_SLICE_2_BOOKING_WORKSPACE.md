# SCRIPE Venue Operator Vertical Slice 2 — Booking Workspace

**Status:** Verified complete at E3 for all available non-container gates  
**Date:** 2026-09-02  
**Owning contexts:** Resource Scheduling & Booking (RSB), composed with Party Kernel and Facility Operations reads

## 1. Product outcome

An authorized Venue operator can select an existing customer, capture local request criteria, find
published resources with available capacity, secure one with an authoritative booking hold, and
confirm that held reservation.

## 2. Current code reality

RSB already exposes T01 Draft creation, T02 formal request, T03/T04 Hold, T06 Confirm, reservation
reads, and resource-scoped availability search. Party Kernel exposes tenant-scoped Party search/read.
The missing capability is a coherent operator workflow composing those existing contracts.

## 3. Owning module

RSB owns reservation lifecycle, availability, holds, capacity, status history, and confirmation.
Party Kernel continues to own customer/Party identity. Facility Operations continues to own
facility resource profiles and their operational timezone/usage metadata.

## 4. Participating modules

The Venue frontend composes APIs through narrow module-owned clients. No cross-module DbContext,
repository, EF relationship, or duplicated Party table is introduced.

## 5. Scope

Existing-customer selection, facility/resource filters, local request criteria, multi-resource
availability orchestration over the existing resource-scoped search API, candidate selection,
T01 Draft, T04 Hold, hold expiry presentation, T06 Confirm, permissions, EN/AR/RTL, and evidence.

## 6. Out of scope

T02 formal-request intake, quick-create customer, pricing, quotes, price snapshots, finance,
payments, deposits, invoices, cancellation, reschedule, resource change, check-in, no-show,
completion, Control Tower, Operations Calendar, public booking, and blackout/maintenance authoring.

## 7. Dependencies

Published leaf resources, Facility Resource Profiles with authoritative IANA timezones, current
availability search, Party search, T01/T04/T06 endpoints, effective permissions, Venue.Enabled, and
the shared frontend API/i18n/UI infrastructure.

## 8. Architecture decisions

The lifecycle is `Draft → Held → Confirmed` (T01 → T04 → T06). CreateHold explicitly defines T04 as
the immediate walk-in/operator fast path, while T02 writes only a formal-request satellite and adds
no request data. The workspace is for an operator securing an available slot immediately, so adding
T02 would add an unrelated permission and persistence stage without adding product truth.

Search remains advisory. The server-returned UTC interval becomes T01 input; T04 re-resolves
availability and capacity and is the integrity boundary. Hold and Confirm use stable per-attempt
idempotency keys and synchronous double-submit guards.

## 9. Domain model

No backend domain entity changes. Frontend domain contracts model an existing Party summary,
operator criteria, enriched availability candidate, reservation detail, hold result, and workspace
state without treating them as new backend authorities.

## 10. Aggregate invariants

Customer is required at Draft. Booker and payer default to customer. Reservation resource/time/
quantity come only from the selected server search result. Only an available candidate may be held.
Only a non-expired Held reservation may be presented for confirmation. Server state remains final.

## 11. Commands

- `CreateBookingDraft` (T01)
- `CreateHold` directly from Draft (T04)
- `ConfirmReservation` from Held (T06)

## 12. Queries

- Party search/read
- Facility, Facility Resource Profile, and Schedulable Resource lists
- Resource-scoped availability search
- Reservation read for reference/status hydration

## 13. APIs

- `GET /api/v1/Parties`
- `GET /api/v1/Parties/{id}`
- Existing Facility Operations and Schedulable Resource list APIs
- `GET /api/v1/availability/search`
- `POST /api/v1/Reservations`
- `GET /api/v1/Reservations/{id}`
- `POST /api/v1/booking-holds`
- `POST /api/v1/Reservations/{id}/confirm`

## 14. Permissions

The workspace consumes `parties.view`, `facilities.view`, `facility-resource-profiles.view`,
`schedulable-resources.view`, `availability-search.view`, `reservations.view`,
`reservations.create`, and `booking-holds.create`. `reservations.confirm` is deliberately separate,
allowing one operator to hold while another confirms. No role names are hardcoded.

## 15. Feature gates

All booking commands and availability search retain server-side `Venue.Enabled` enforcement. The
workspace menu remains under the Venue feature-gated workspace. Frontend visibility is UX only.

## 16. Quotas

No quota semantics change. T04 continues to reserve the existing reservation quota and T06 moves it
from Reserved to Used through the verified backend kernel.

## 17. Events

No new event.

## 18. Projections

The frontend enriches each resource-scoped availability response with existing resource/profile/
facility labels. It does not calculate availability or persist a new source of truth.

## 19. Persistence

No persistence change.

## 20. Migrations

None. No model-change check was required because neither the EF model nor persistence configuration
changed.

## 21. Backend

Registered the localized, Venue-gated `New booking` menu item at `/venue/bookings/new` through the
existing RSB menu provider. Existing booking handlers, persistence, and lifecycle rules are
unchanged.

## 22. Frontend

Added `/venue/bookings/new` and a layered Venue booking submodule with domain interfaces, module API
services, repositories, a reducer/view model, customer/request/availability/summary-action
components, and the composed page view. The shared API service now preserves structured 403 details
so the workspace can distinguish `Venue.Enabled` denial from a generic permission failure without
weakening server enforcement.

## 23. Flutter

Not applicable.

## 24. Localization/RTL

English and native Arabic ship together with key parity, logical layout, locale-aware dates/times,
localized lifecycle/error copy, and an RTL-focused component assertion.

## 25. Security

Trusted server tenant context and endpoint permissions remain authoritative. Party/customer IDs are
encrypted API IDs. Frontend filters are not claimed as site/resource authorization.

## 26. Compliance

The workspace reads only existing Party display name/type. It does not introduce contact, youth,
financial, or protected-media data.

## 27. Observability

Existing API request/error telemetry remains in force. Operational conflicts receive explicit UI
states rather than generic failures.

## 28. Tests

Focused tests cover API mapping and endpoint casing, Party lookup/hydration, loading/results/no-result
and network-failure availability states, candidate selection, request/customer invalidation,
lifecycle ordering, successful hold, hold conflict recovery, expiry, confirmation and its completed
summary, permission delegation, double-submit protection, backend/domain-error mapping, EN/AR parity,
and RTL behavior.

## 29. Backfill/import

None.

## 30. Rollback/forward-fix

The frontend route/menu item can be removed without data migration. Drafts created before a hold
race remain valid Draft rows because no draft-delete/cancel command exists; this is documented rather
than hidden with an invented cleanup mutation.

## 31. Acceptance

Met. An authorized operator can select an existing Party, enter local request criteria, search the
existing availability truth, select a candidate, create T01 then T04, review the server expiry and
reservation reference, and execute T06 when separately authorized. A Search-to-Hold loser returns
to an explicit recoverable re-search state.

## 32. Definition of Ready

Met through repository discovery of lifecycle, API, Party, availability, facility, permission,
feature, navigation, localization, and frontend architecture contracts.

## 33. Definition of Done

Met for all available non-container gates: focused/full frontend tests, TypeScript, ESLint error
gate, production build, focused/full relevant backend tests, solution build, documentation, scope
fences, and unrelated-worktree preservation are evidenced below.

## 34. Evidence

| Gate | Result |
|---|---|
| Runtime SDK | **.NET SDK 10.0.400** |
| Focused booking frontend | **28 passed / 0 failed** across 8 files |
| Full frontend Vitest | **661 passed / 0 failed** across 94 files |
| TypeScript (`npx tsc --noEmit`) | **Passed** |
| Full ESLint error gate (`npx eslint . --quiet`) | **Passed, 0 errors** |
| Next.js production build | **Passed**, 132 routes including `/venue/bookings/new` |
| Focused RSB menu tests | **2 passed / 0 failed** |
| Full RSB Application tests | **312 passed / 0 failed** |
| Backend solution build | **Passed: 0 errors, 54 warnings** (`NU1900` offline advisory lookups plus existing `NU1903` for `SSH.NET 2023.0.0`) |
| Persistence/migrations | **No model change; no migration or pending-model-change check required** |
| Container-backed API integration | **Not run:** Docker remains unavailable; the pre-existing environment gap is preserved |

The first full frontend run caught the incorrect multi-word `/BookingHolds` controller casing. The
endpoint was corrected to the backend's slugified `/booking-holds` route, its contract test passed,
and the entire suite was rerun green. This is evidence that the workspace uses the deployable route,
not merely a mocked service shape.

## 35. Risks

Party list/search exposes name/type but not a customer-focused contact projection. Search fans out
across the bounded published resource set because the backend search API is resource-scoped. The
broader site/resource data-scope model is still absent. A T04 conflict can leave a Draft because the
backend intentionally has no delete/cancel operation in this slice.

## 36. Carryover

A customer/contact projection, formal request queue, Operations Calendar, and post-confirmation
operations remain separate slices. Docker-backed API integration remains an environment gap. No
Pricing, Finance, cancellation, reschedule, check-in/no-show/completion, Control Tower, public
self-booking, or blackout/maintenance authoring was started.
