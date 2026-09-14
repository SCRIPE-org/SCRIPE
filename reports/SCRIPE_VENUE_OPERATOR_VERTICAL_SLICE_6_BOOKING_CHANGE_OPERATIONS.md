# SCRIPE Venue Operator Vertical Slice 6 — Booking Change Operations

**Status:** Implemented and verified at available E3 gates; provider/runtime validation remains outstanding  
**Date:** 2026-09-12

## 1. Product outcome

An authorized operator can cancel an eligible reservation, reschedule a Confirmed reservation, or
move a Confirmed reservation to another resource without ever leaving capacity or the reservation
row in different committed states.

## 2. Current code reality and discovery findings

- `ReservationLifecycle` is the legal state authority. T13 reaches `Cancelled` from Draft,
  Requested, Held, PendingApproval, and Confirmed. CheckedIn -> Cancelled is T17, separately
  authorized and out of scope.
- T14/T15 are expressly **not** lifecycle self-transitions. They retain `Confirmed` and mutate the
  interval or resource; the existing repository has no guarded mutation for either.
- No cancellation, reschedule, or resource-change command/API/UI exists. There is no existing
  Finance/refund/event hook to reuse.
- Existing capacity is an exact active-reservation decision plus 30-minute, version-CAS buckets.
  `CapacityBucketAllocator` locks target buckets in sorted `(ResourceId, BucketStartUtc)` order,
  but cannot exclude the reservation being moved or transfer source capacity.
- Existing terminal release reads original `HoldCreated` ledger rows. That cannot safely release a
  later moved reservation, so terminal release must derive the current leaf allocation from the
  reservation's authoritative resource/interval/quantity and append ledger evidence.
- `BookingHold` supports Active -> Converted/Expired only; Held cancellation needs a new Active ->
  Released CAS. The reservation, hold, capacity, history, and idempotency records share the RSB
  transaction. Reserved quota release remains post-commit/reconciliation-safe, as with hold expiry.
- `BookingStatusHistory` supports only state/code/reason/correlation, not structured before/after
  payloads. T14/T15 timeline rows therefore identify the action but do not claim to display old/new
  schedule data; the append-only capacity ledger is the supported bucket-level evidence.

## 3. Ownership and scope

RSB owns the reservation, capacity, availability decision, hold, history, and ledger. Venue web
composes RSB plus existing Facility/Party reads only. Entitlements is reached through its neutral
quota contract; no DbContext crosses a module boundary. Finance, Catalog/Pricing, refunds,
Partial Fulfillment, T16, Facility CheckInRecord, timing policy, outbox, public booking, Attention
Center, and Control Tower are excluded.

## 4. Design

### Cancellation

Implement one ordinary T13 command with `reservations.cancel`, `Venue.Enabled`, idempotency, and
bounded required operator reason text (the approved register requires a reason but no canonical
reason-code taxonomy exists). It permits exactly the ordinary matrix sources above. Held cancellation
wins the owning Active-hold CAS before its reservation T13 CAS; Confirmed cancellation uses the
reservation status CAS. Both occupancy cases release current capacity and append negative ledger
entries in the same RSB transaction. A held quota slot is released only after commit; a failure is
logged for the existing reconciliation loop. T17 is not reachable.

### Reschedule and Change Resource

Implement separate T14 and T15 commands, both legal only from Confirmed:

- T14 changes interval on the same resource.
- T15 changes resource for the same interval.
- No combined generic move and no replacement reservation/hold are introduced.

The target is revalidated with the existing `AvailabilityProjectionResolver` and conflict evaluator.
The allocation transfer coordinator excludes the moving reservation from the target conflict read,
locks the union of source and target bucket keys in globally sorted `(ResourceId, BucketStartUtc)`
order, applies the net bucket delta under CAS, and then the reservation repository performs a
guarded `Confirmed + expected old resource/interval -> target` SQL update. That update is the
reservation-operation linearization point. A losing row CAS rolls back target acquisition and
source release together. A bucket CAS loser retries boundedly; a target business rejection leaves
no write. A committed transfer writes matching negative source and positive target ledger entries,
one T14/T15 history row, and one idempotency record.

The original reservation fields (`ResourceId`, start/end, quantity) are retained until the guarded
write and are sufficient to restore the original state by transaction rollback. Existing ledger rows
remain immutable evidence; no fake JSON is placed in status history.

## 5. APIs, permissions, UI, and localization

The three named reservation actions are `/cancel`, `/reschedule`, and `/change-resource`, with
explicit `reservations.cancel`, `reservations.reschedule`, and
`reservations.change-resource` permissions. The frontend Booking service maps those named API
actions and Venue permission constants exactly. Booking 360 now provides an intentional cancellation
reason dialog, same-resource advisory availability search and review for T14, same-facility
alternative-resource advisory search and review for T15, EN/AR/RTL copy, idempotent action dispatch,
and an authoritative reload after success or conflict. These are not generic edit controls.

## 6. Persistence, migrations, and observability

No schema field is required. Additive explicit capacity-ledger enum values, repository CAS methods,
and application services do not change the EF model; no migration is planned. Per-action structured
logs include tenant, actor, reservation, source/target, transition, and correlation identifiers.
The known authoritative Site/Resource operator-scope gap remains documented; UI filtering is not
authorization.

## 7. Tests and acceptance

Unit and real relational coverage covers all legal/illegal cancellation sources, hold release,
capacity release, T14/T15 target revalidation, atomic transfer/rollback, exact-once history/ledger,
idempotent replay, tenant isolation, two moves, move-vs-cancel/check-in, contended target capacity,
and opposing A->B/B->A moves. Add Booking 360 action/dialog/candidate/reload/locale/a11y tests and
Operations Calendar move/removal regressions. Run focused/full RSB Domain/Application, permission
and architecture contracts, solution build, focused/full Vitest, TypeScript, ESLint, production
build, and Docker integration if available.

## 8. Implemented backend changes and verification

- Added T13 cancellation command/API with the lifecycle matrix, Active-hold release CAS, current
  allocation release, T13 history, idempotency, structured action logging, and post-commit reserved
  quota release/reconciliation warning.
- Added T14/T15 named command/API paths and a capacity transfer coordinator. It locks the sorted
  union of source/target buckets, evaluates the target while excluding the moving reservation,
  performs bucket CAS accounting, and finalizes through the guarded expected-allocation update.
- Added explicit repository CAS methods for hold release and Confirmed allocation mutation.
- Updated terminal capacity release to derive allocation from the reservation's current resource and
  interval. This prevents a later T10/T12/T13 release from using stale pre-move `HoldCreated` rows.
- Added the three permissions with English/Arabic metadata and frontend API/permission contract
  wiring, covered by focused service tests.
- Completed the Booking 360 operation dialogs, advisory availability searches, review steps, and
  authoritative reload flow. Audit review corrected the resource-change dialog to use the actual
  Facility identity (rather than the reservation Resource id) and aligned visible T13 cancellation
  actions with every backend-legal ordinary source state: Draft, Requested, Held,
  PendingApproval, and Confirmed.
- Added relational SQLite proof that twelve competing allocation updates have exactly one winner and
  that the guarded update cannot cross tenant scope.

| Gate | Result |
|---|---|
| RSB Application tests | **379 passed / 0 failed** |
| Frontend Booking service tests | **10 passed / 0 failed** |
| Focused Booking 360 and Venue Overview frontend | **44 passed / 0 failed** across 10 files |
| Frontend TypeScript | **Passed** |
| Venue-scoped ESLint | **Passed: 0 warnings / 0 errors** |
| RSB Application build | **Passed: 0 errors** |
| Full backend solution build | **Passed: 0 errors; one pre-existing NU1903 SSH.NET warning** |
| Migration / pending model change | Not required: no EF model/schema change |

## 9. Risks and carryover

No executable cancellation/reschedule cutoff or timing policy exists, so this slice enforces only
status legality. No canonical cancellation reason catalog, structured T14/T15 history metadata,
Facility arrival record, Finance consequence, lifecycle outbox, or Site/Resource scoped server
authorization exists. Docker is unavailable on this machine, so provider-backed integration and
interactive browser/RTL visual QA remain explicit environment gaps.
