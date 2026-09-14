# SCRIPE Venue Operator Vertical Slice 5 — Live Reservation Operations

**Status:** Implemented and verified  
**Date:** 2026-09-12

## 1. Product outcome

Turn the verified `Draft -> Held -> Confirmed` journey into a narrow live-operations journey:
`Confirmed -> CheckedIn -> Completed` and `Confirmed -> NoShow`, operated from Booking 360 and
reflected by authoritative Resource Scheduling & Booking (RSB) reads.

## 2. Current code reality

Discovery found no T09, T10, T11, T12, or T16 application command or API. The canonical
`ReservationLifecycle` matrix and tenant-filtered repository compare-and-swap (CAS) already exist.
Booking 360 can read and localize every status/history code but can mutate only T06 Confirm.
Operations Calendar already treats exactly `Held`, `Confirmed`, and `CheckedIn` as occupying.

`BookingStatusHistory` can persist an optional reason, but there is no canonical no-show reason-code
catalog. `PartiallyFulfilled` requires a reason and incident reference in the approved lifecycle
decision, while no incident contract exists. T16 recovery requires separate correction authority and
atomic allocation reacquisition, neither of which exists. The approved Facility Operations
`CheckInRecord` orchestration and typed RSB check-in service are also not implemented as built.

## 3. Owning module

RSB owns reservation status, lifecycle legality, allocation truth, capacity ledger, and booking-status
history. This slice does not move operational profile or arrival-evidence ownership out of Facility
Operations.

## 4. Participating modules

The Venue frontend composes the RSB workflow already exposed by Booking 360 and Operations Calendar.
Entitlements supplies the existing `Venue.Enabled` feature decision through the application pipeline;
RSB does not access an Entitlements DbContext.

## 5. Scope

- Explicit T09 Check-in, T10 Complete, and T12 No-show commands and endpoints.
- Action-specific permissions, CAS, idempotency, exact-once history, and transactional capacity release
  for terminal actions.
- Booking 360 actions, deliberate no-show confirmation/reason, authoritative reload, conflict UX,
  EN/AR/RTL, and accessible focus/status announcement.
- Calendar occupancy regressions against the existing RSB predicate.

## 6. Out of scope

T11 Partial Fulfillment, T16 attendance correction, Facility `CheckInRecord`, cancellation, refunds,
rescheduling, resource changes, Pricing, Finance, payments, invoices, deposits, Communication activity,
Attention Center, Control Tower, public booking, realtime transport, and availability authoring.

## 7. Dependencies

Verified Venue Vertical Slices 1–4; the canonical lifecycle matrix; tenant-scoped RSB repositories;
the existing D-24 capacity buckets; booking idempotency records; and the existing feature pipeline.

## 8. Architecture decisions

Each action remains an explicit command/API. The domain lifecycle matrix remains the only legality
authority. The loaded entity is an explanatory/read model; the tenant-filtered expected-state CAS is
the mutation linearization point. Status, terminal capacity release, history, and success idempotency
record commit in one RSB transaction. No generic status PATCH, cross-module DbContext access, new
lifecycle authority, or frontend-only authorization is introduced.

## 9. Domain model

No new aggregate or persisted field. Existing statuses and transitions are reused. Capacity-ledger
reason enum values may be extended additively for T10/T12 release evidence; this does not alter the EF
model.

## 10. Aggregate invariants

- T09 is only `Confirmed -> CheckedIn`.
- T10 is only `CheckedIn -> Completed`.
- T12 is only `Confirmed -> NoShow`.
- `Completed` remains terminal.
- T11/T16 remain unavailable until their missing contracts are implemented.
- A losing CAS writes no history, idempotency, capacity ledger, or audit-visible tracked mutation.

## 11. Commands

Add explicit `CheckInReservationCommand`, `CompleteReservationCommand`, and
`MarkReservationNoShowCommand`. T12 carries a required bounded operator reason because the existing
history model and approved D-01 decision require operational evidence; it is free text, not a claimed
canonical reason-code taxonomy.

## 12. Queries

No new query. Existing Booking 360 operational detail is reloaded after success and conflict.

## 13. APIs

Add named POST actions beneath `/api/v1/reservations/{id}`: `/check-in`, `/complete`, and `/no-show`.
No arbitrary status mutation endpoint is added.

## 14. Permissions

Add and enforce independent `reservations.check-in`, `reservations.complete`, and
`reservations.no-show` permissions. Booking 360 itself continues to require only `reservations.view`.

## 15. Feature gates

All three commands implement the established `Venue.Enabled` command feature contract. Enforcement
remains server-side; the UI maps feature denial separately.

## 16. Quotas

No quota change. Operational completion/no-show does not implement cancellation or decrement monthly
T06 usage.

## 17. Events

No new outbox event is invented. Existing RSB lifecycle writes use status history and centralized
audit; the aggregate currently has no reservation event convention. The missing approved Facility
arrival-evidence orchestration remains explicit carryover.

## 18. Projections

Reuse Booking 360 and Operations Calendar projections. Calendar occupancy remains derived from
authoritative RSB states, not client styling or capacity-bucket totals.

## 19. Persistence

Use existing reservation CAS, booking idempotency, history, capacity bucket, and append-only capacity
ledger tables. T10/T12 reverse the original hold-created bucket deltas within the winning lifecycle
transaction so mutable buckets and their ledger do not drift when the status ceases to occupy.

## 20. Migrations

None planned: commands, permissions, repository reads, and additive explicit enum values do not change
the persisted schema. Provider model checks will verify this.

## 21. Backend

Implemented in Resource Scheduling & Booking. `CheckInReservationCommand` (T09),
`CompleteReservationCommand` (T10), and `MarkReservationNoShowCommand` (T12) use the existing
tenant-filtered expected-status CAS as their linearization point. The CAS winner writes canonical
status history and its idempotency result in the same transaction; T10/T12 additionally release
the original held capacity bucket and append a compensating capacity-ledger entry before commit.

The API exposes only named operations: `POST /reservations/{id}/check-in`, `/complete`, and
`/no-show`. They are protected by `reservations.check-in`, `reservations.complete`, and
`reservations.no-show` respectively, plus the existing server-side `Venue.Enabled` gate. A CAS
loser reloads/replays a completed idempotent winner where possible, otherwise returns the existing
deterministic concurrency conflict. No Entitlements DbContext, cross-module read, generic status
PATCH, or new lifecycle authority was added.

## 22. Frontend

Implemented in Booking 360. Confirmed reservations show only Check in and No-show when the
corresponding action permission is present; Checked-in reservations show only Complete. No-show
uses a controlled confirmation dialog with required, bounded operator reason text. Every mutation
uses a stable per-reservation/action idempotency key, disables duplicate submission, and reloads the
authoritative reservation/history after success, conflict, or invalid-state feedback.

The action surface has native English/Arabic parity, logical RTL layout, explicit textual state and
error feedback, keyboard-operable dialog controls, and an announced/focused operation result. The
Operations Calendar retains its existing server-aligned occupancy predicate: Held, Confirmed, and
CheckedIn occupy; Completed and NoShow disappear.

## 23. Flutter

Not involved.

## 24. Localization / RTL

English and native Arabic cover action labels, no-show confirmation/reason, success, illegal
transition, concurrency/current-status, permission, feature, and retry-safe network outcomes. Existing
logical layout and dialog primitives preserve RTL; references remain LTR.

## 25. Security

Trusted tenant context, ambient tenant filters, action-specific server permissions, `Venue.Enabled`,
encrypted route IDs, and deterministic cross-tenant not-found behavior remain mandatory. The known
Site/Resource operator-scope gap is not disguised with frontend filtering and remains a hardening gap.

## 26. Compliance

No additional person/contact data is introduced. The no-show reason is operational history within RSB;
the UI must not solicit unrelated sensitive information.

## 27. Observability

Structured action-denied, CAS-conflict, success, and capacity-integrity logging include tenant,
actor, reservation, transition, and correlation identifiers without cross-module display-name joins.

## 28. Tests

Added handler and relational coverage for legal/illegal transitions, permission, feature metadata,
tenant isolation, retry replay, exact-once history, two same-action contenders, Check-in versus No-show,
stale Complete, rollback after post-CAS failure, terminal behavior, capacity/occupancy consequences,
Booking 360 permissions/actions/dialog/errors/reload/double-click/accessibility/locales, and Calendar
regressions.

## 29. Backfill / import

Not applicable. Confirmed bookings created by the current T03/T04/T06 path already carry the
hold-created ledger evidence needed for terminal release. Missing evidence is treated as a logged data
integrity failure, not fabricated.

## 30. Rollback / forward-fix

The additive endpoints, permissions, client actions, and enum values can be disabled/removed without a
data migration. Already appended lifecycle or capacity history is immutable evidence and must not be
deleted; a forward correction would be required for any operationally wrong action.

## 31. Acceptance

Met for the narrow T09/T10/T12 slice. Legal transitions, action-specific permission/feature
contracts, tenant isolation, CAS competition, replay, exact-once history, terminal capacity release,
rollback, operational UI, no-show UX, conflict reload, localization, and calendar occupancy have
automated evidence. T11/T16 and Facility arrival evidence are intentionally not acceptance claims.

## 32. Definition of Ready

Met. Repository-grounded discovery resolved ownership, exact lifecycle edges/codes, CAS transaction
shape, idempotency, occupancy, permission gaps, timing-policy absence, and unsafe T11/T16 boundaries.

## 33. Definition of Done

Met for this scoped slice. The implementation follows the existing lifecycle/CAS/idempotency
architecture, has no persistence-model change, passes its targeted and full available automated
gates, and records explicit follow-on work rather than inventing missing operational contracts.

## 34. Evidence

| Gate | Result |
|---|---|
| Focused Slice 5 frontend | **44 passed / 0 failed** across 10 files |
| Full frontend Vitest | **714 passed / 0 failed** across 107 files |
| TypeScript and ESLint error gate | **Passed** |
| Next.js production build | **Passed**, including `/venue/bookings/[reservationId]` and `/venue/calendar` |
| RSB Domain tests | **108 passed / 0 failed** |
| Full RSB Application tests | **376 passed / 0 failed** |
| Controller permission/catalog parity | **1 passed / 0 failed** |
| API runtime architecture contracts | **41 passed / 0 failed** |
| Backend solution build | **Passed: 0 errors; 1 existing NU1903 SSH.NET warning** |
| Persistence/migrations | No EF model/schema change; migration and pending-model checks not required |
| Interactive visual evidence | Computer Use exposed no usable browser provider; automated EN/AR/RTL/a11y tests passed |
| Docker-backed integration | Not run; Docker daemon/configuration is unavailable on this machine |

`git diff --check` passed (with existing line-ending notices only). The test runner's default C: temporary location
was full; frontend gates were run using workspace-local temporary/cache directories. Only the exact
ephemeral directory created by the failed test process was removed from C:.

## 35. Risks

There is no executable early check-in window, no-show cutoff, actual-end field, or cleanup-buffer
projection, so this slice intentionally enforces status legality only and releases occupancy when the
terminal status commits. This differs from the future target timing described by D-01 and must be
revisited with an explicit timing policy. Facility arrival evidence and actor display names also remain
unavailable. Same operation/key reuse across different reservation IDs is a pre-existing idempotency
fingerprint limitation; the client namespaces stable keys by reservation and action.

## 36. Carryover

T11 needs an incident reference/operational payload. T16 needs correction permission, reason, and atomic
capacity reacquisition. Facility check-in evidence/reconciliation, explicit time policies, Site/Resource
operator authorization scope, and lifecycle outbox event design remain separate work packages.
