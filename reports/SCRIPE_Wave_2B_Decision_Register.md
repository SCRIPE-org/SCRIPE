# SCRIPE Wave 2B — Decision Register

> **Status:** Active for Wave 2B (Resource Commerce & Facility Operations).
> **Authority:** Subordinate to `AGENTS.md` and the current SCRIPE master blueprint stack.
> **Created:** 2026-07-27 · Branch `Feature/scale-up` · Superproject `c9ad11c`
> **Rule:** A decision here is binding for Wave 2B execution. Changing one requires an explicit
> superseding entry, not a silent edit.

Every decision records: context, the conflict (if any), options considered, the decision, rationale,
consequences, and what must change downstream.

**Decision status vocabulary:** `APPROVED` (user-decided) · `PROPOSED` (awaiting plan approval) ·
`SUPERSEDED`.

---

## Index

| ID | Title | Status | Source |
|---|---|---|---|
| D-01 | Reservation state machine reconciliation | **APPROVED** | Stage 2, amended |
| D-02 | Permission naming convention | APPROVED | User, Stage 1 close |
| D-03 | Feature/quota key naming — no literal `&` | APPROVED | User, Stage 1 close |
| D-04 | Recurrence contract — custom, not RRULE | APPROVED | User, Stage 1 close |
| D-05 | Check-in ownership split | **APPROVED** | User, Stage 1 close; amended |
| D-06 | Docker / provider execution deferral | APPROVED | User, Stage 1 close |
| D-07 | CLI generator template remediation in Slice 0 | **APPROVED** | User, Stage 1 close; amended |
| D-08 | Concurrency strategy for allocation | **APPROVED** | Stage 2, amended |
| D-09 | Idempotency mechanism | **APPROVED** | Stage 2 |
| D-10 | Timezone and interval kernel | **APPROVED** | Stage 2 |
| D-11 | Module folder and namespace names | **APPROVED** | Stage 2 |
| D-12 | Cross-module read contracts | **APPROVED** | Stage 2, amended |
| D-13 | Entitlements fence — no migration in Wave 2B | **APPROVED** | Stage 2 |
| D-14 | Documents and Workflow minimum slices deferred | **APPROVED** | Stage 2 |
| D-15 | Module baseline count — 12 active, 2 deferred | **APPROVED** | Stage 2 |
| D-16 | API route shape | **APPROVED** | Stage 2 |
| D-17 | Integration event naming | **APPROVED** | Stage 2 |
| D-18 | Capacity ledger interval representation | **APPROVED** | Stage 2, superseded by D-08 detail |
| D-19 | Price snapshot storage form | **APPROVED** | Stage 2 |
| D-20 | Frontend workspace and route group | **APPROVED** | Stage 2 |
| D-21 | EC-023 — permission/scope revoked mid-session | **APPROVED** | User, Stage 2 amendment |
| D-22 | EC-027 — quota reservation semantics | **APPROVED** | User, Stage 2 amendment |
| D-23 | Confirmation orchestration — no cross-module transaction | **APPROVED** | User, Stage 2 amendment |
| D-24 | Allocation CAS record and lock protocol | **APPROVED** | User, Stage 2 amendment |
| D-25 | Cross-module readers fail closed | **APPROVED** | User, Stage 2 amendment |
| D-26 | Check-in partial-failure orchestration | **APPROVED** | User, Stage 2 amendment |

---

## D-01 — Reservation state machine reconciliation

**Status:** APPROVED (Stage 2, amended)

### Context

Three different Reservation state machines exist across the current authority stack. They cannot all
be implemented. Wave 2B cannot begin domain work until one is chosen, because the state set drives
the aggregate, the persistence schema, every command, every event, and every test.

### The three-source conflict

**Source A — Release 1 Master Execution Blueprint §10.1** (`SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`, L640-646):

```text
Draft → Requested → Held → PendingApproval? → Confirmed → CheckedIn → Completed
Requested/Held/PendingApproval → Rejected
Held → Expired
Allowed pre-completion states → Cancelled
Confirmed → NoShow | PartiallyFulfilled
```

**Source B — Facility Blueprint Part I §7** (L259-283):

```text
Reservation:
Draft → PendingApproval → PendingPayment → Confirmed
Confirmed → CheckedIn → Completed
Confirmed → Cancelled
Confirmed → NoShow
Confirmed → ReschedulePending → Confirmed
Any non-terminal state → Invalidated (privileged/system reason)
```

Drops `Requested`, `Held`, `Rejected`, `Expired`, `PartiallyFulfilled`.
Adds `PendingPayment`, `ReschedulePending`, `Invalidated`.

**Source C — Facility Blueprint Part II §10.3** (L9734-9766):

```text
Draft → Requested → Held → PendingApproval → PendingPayment → Confirmed
      → CheckedIn → InProgress → Completed
Requested → Rejected
Held → Expired
Any permitted pre-start state → Cancelled
Confirmed → NoShow
Confirmed / InProgress → PartiallyFulfilled
Confirmed → ReschedulePending → Confirmed | Cancelled
```

Adds `PendingPayment`, `InProgress`, `ReschedulePending` to Source A.

Source C is the only source that supplies per-state semantics (capacity effect, financial
expectation, allowed next actions) — it is the highest-signal table even where its state set is
rejected.

### Authority resolution

Per user decision (Stage 1 close) and `AGENTS.md` §1.1 authority order, the **Release 1 Master
Execution Blueprint outranks the Facility blueprint**. Source A is the baseline. States are neither
inherited nor removed merely because they appear in Source B or C — each addition must be justified
by a concrete approved journey and a distinct invariant.

### Options considered

| # | Option | Verdict |
|---|---|---|
| 1 | Adopt Source A verbatim | Rejected — leaves reschedule and deposit-gating unmodelled |
| 2 | Adopt Source C (superset) | Rejected — `InProgress` and `PendingPayment` unjustified (below) |
| 3 | Source A baseline + only journey-justified additions | **Selected** |

### Additions evaluated against concrete journeys

**`PendingPayment` — REJECTED as a state.**

Candidate journey: S11 "Partial payment/deposit — booking confirms under policy after deposit,
balance remains receivable." UC-FIN-001 Record deposit.

Analysis: `Held` already carries the exact semantics. Source C's own table says `Held` =
"Temporary capacity reserved / Blocks according to hold policy / **Payment/approval deadline may
apply** / Confirm, release, expire." A deposit-gated confirmation is a `Held` reservation whose
release condition is a verified payment. Adding `PendingPayment` creates a second state with the
same capacity effect and the same expiry mechanics, and it violates the Release 1 financial
invariant that booking state and payment state are independent (§11.1: "Booking/Academy consume
financial status but Finance owns ledger truth"). Encoding a payment condition into the reservation
state couples the two.

Modelled instead as: `Held` + a `ConfirmationPolicy` on the reservation (`Immediate` |
`DepositRequired` | `FullPaymentRequired`) + a `DepositRequirementRef` projection from Finance. The
confirm command refuses when policy is unmet. Financial truth stays in Finance.

**`InProgress` — REJECTED as a state.**

Candidate journey: UC-BKG-025 Complete usage; §15 Overrun ("flag actual end beyond allocation").

Analysis: for an operator-assisted venue, check-in *is* the start of use. Source C gives `CheckedIn`
and `InProgress` identical capacity effect ("Committed") and no distinct invariant. No journey in
S01–S20, no UC in UC-BKG-001..027, and no JRN in the Release 1 journey set distinguishes "arrived"
from "playing". Overrun is derived from `actualEnd > allocationEnd`, not from a state.

If a later approved journey needs it (e.g. staffed session start/stop for billing by actual use), it
is an additive change — `CheckedIn → InProgress → Completed` inserts without invalidating history.

**`ReschedulePending` — REJECTED as a state.**

Candidate journey: UC-BKG-020 Reschedule reservation; EC-011 cancellation races with check-in.

Analysis: reschedule is an atomic allocation operation, not a waiting state. Per §10.4 the new
interval must be committed atomically or the whole operation rolls back — there is no legitimate
window in which a reservation is durably "pending reschedule" while holding two allocation sets. A
persisted `ReschedulePending` state invites exactly the double-allocation bug the conflict engine
exists to prevent. Where an approval is required before a reschedule takes effect, that is
`PendingApproval` with a typed pending-change payload, not a distinct lifecycle state.

**`Invalidated` — REJECTED as a state.**

Analysis: Source B's "any non-terminal state → Invalidated (privileged/system reason)" is an
administrative correction, not a domain lifecycle state. Modelled as `Cancelled` with a
`CancellationReasonCode` of `SystemInvalidation` plus a mandatory reason and elevated permission.
This keeps one terminal-cancel path and preserves the audit requirement without widening the machine.

**`PartiallyFulfilled` — RETAINED (from Source A).**

Justified by S12/UC-BKG-027 (incident interrupts use) and Release 1 §10.1 which names it explicitly.
Distinct invariant: the allocation was consumed but the service was not fully delivered, which has a
different financial consequence from both `Completed` and `NoShow`.

### Decision — reconciled Reservation state machine

**States (12):** `Draft` · `Requested` · `Held` · `PendingApproval` · `Confirmed` · `CheckedIn` ·
`Completed` · `PartiallyFulfilled` · `Cancelled` · `Rejected` · `Expired` · `NoShow`

> **Amended 2026-07-27:** an earlier draft of this entry said "States (11)" while listing twelve
> identifiers. The correct count is **12**. Corrected in every document.

| # | From | To | Actor / Command | Invariant | Financial implication | Communication | Event | Reversible? |
|---|---|---|---|---|---|---|---|---|
| T01 | — | `Draft` | Operator · `CreateBookingDraftCommand` | Tenant + site scope resolved | None | None | `BookingRequestCreated` | Yes |
| T02 | `Draft` | `Requested` | Operator/Customer · `RequestBookingCommand` | Resource + interval + party resolved | Quote may exist, not binding | None | `BookingRequested` | Yes |
| T03 | `Requested` | `Held` | Operator · `CreateHoldCommand` | **Atomic allocation committed**; expiry set | Deposit requirement may be raised | Optional hold notice | `BookingHoldCreated` | Yes |
| T04 | `Draft`/`Requested` | `Held` | Operator · `CreateHoldCommand` | Same as T03 (walk-in fast path, S02) | As T03 | None | `BookingHoldCreated` | Yes |
| T05 | `Held` | `PendingApproval` | System · policy | Approval policy matched (override/discount/exception) | Quote frozen | Approver notice | `BookingApprovalRequested` | Yes |
| T06 | `Held`/`PendingApproval` | `Confirmed` | Operator · `ConfirmReservationCommand` | Allocation still valid **re-checked in transaction**; `ConfirmationPolicy` satisfied; **immutable PriceSnapshot written** | Invoice issued per policy; may be unpaid | **Confirmation to customer** | `ReservationConfirmed` | No¹ |
| T07 | `Requested`/`Held`/`PendingApproval` | `Rejected` | Operator/Approver · `RejectBookingCommand` | Reason required | Quote voided; no receivable | Rejection notice | `BookingRejected` | **Terminal** |
| T08 | `Held` | `Expired` | System · hold-expiry job | **CAS/status guard** — must not expire a confirmed allocation | Deposit requirement voided | Optional expiry notice | `BookingHoldExpired` | **Terminal** |
| T09 | `Confirmed` | `CheckedIn` | Operator · `CheckInReservationCommand` | Occurrence in check-in window or privileged override | Balance may remain due | None | `ReservationCheckedIn` | No² |
| T10 | `CheckedIn` | `Completed` | Operator · `CompleteReservationCommand` | Actual end recorded | Charges finalised; receipt issuable | Optional receipt | `ReservationCompleted` | **Terminal** |
| T11 | `Confirmed`/`CheckedIn` | `PartiallyFulfilled` | Operator · `CompleteReservationCommand(partial)` | Reason + incident ref required | Partial charge per policy | Notice + follow-up | `ReservationPartiallyFulfilled` | **Terminal** |
| T12 | `Confirmed` | `NoShow` | Operator · `MarkNoShowCommand` | After no-show cut-off; reason code required | No-show fee/deposit forfeit **per Finance policy** | No-show notice | `ReservationMarkedNoShow` | Correctable³ |
| T13 | `Draft` · `Requested` · `Held` · `PendingApproval` · `Confirmed` | `Cancelled` | Operator · `CancelReservationCommand` | Allocation released in same transaction; reason code required. **`CheckedIn` is NOT a valid source** — see T17 | **Cancellation does NOT issue a refund** — Finance evaluates consequence | Cancellation notice | `ReservationCancelled` | **Terminal** |
| T14 | `Confirmed` | `Confirmed` | Operator · `RescheduleReservationCommand` | New allocation committed atomically or full rollback; **no intermediate state** | Price re-quote per policy; snapshot versioned | Change notice | `ReservationRescheduled` | Yes |
| T15 | `Confirmed` | `Confirmed` | Operator · `ChangeReservationResourceCommand` | As T14 | As T14 | Change notice | `ReservationResourceChanged` | Yes |

**Post-check-in transitions (amended 2026-07-27).** There is **no generic `CheckedIn → Cancelled`
transition.** Once a customer has physically arrived, the normal operational outcomes are `Completed`
(T10) or `PartiallyFulfilled` (T11). Anything else is an administrative correction:

| # | From | To | Actor / Command | Invariant | Financial implication | Communication | Event | Reversible? |
|---|---|---|---|---|---|---|---|---|
| T16 | `NoShow` | `CheckedIn` | Operator · `CorrectAttendanceCommand` | EC-030 late arrival. Requires `resource-scheduling-booking.correct-attendance.manage` + mandatory reason. Re-acquires the allocation if it was released | Reverses the no-show fee **through Finance**, never by mutating it here | Correction notice | `ReservationNoShowCorrected` | No |
| T17 | `CheckedIn` | `Cancelled` | Operator · `AdministrativelyCancelCheckedInReservationCommand` | **Separately authorized.** Requires `resource-scheduling-booking.correct-attendance.manage` + mandatory reason + incident reference where applicable. Never reachable from the ordinary cancel path | Finance evaluates; a delivered-then-cancelled service is a distinct commercial case from a pre-arrival cancellation | Correction notice | `ReservationCheckedInAdministrativelyCancelled` | **Terminal** |

Rationale: a physical arrival is evidence. Allowing the routine cancel command to erase it would let
an operator silently delete a service that actually happened, breaking utilization truth and the
financial record. T17 exists so the rare genuine case (booked in error, wrong customer, safety
ejection) is expressible — but only with distinct authorization and an audit trail.

¹ `Confirmed` is reversible only via `Cancelled` (T13) or `Rescheduled` (T14) — never back to `Held`.
² `CheckedIn` proceeds to `Completed`/`PartiallyFulfilled`, or exits via T17 only.
³ `NoShow` is correctable only via T16.

**Terminal states:** `Rejected`, `Expired`, `Cancelled`, `Completed`, `PartiallyFulfilled`.
**Reversible states:** `Draft`, `Requested`, `Held`, `PendingApproval`, `Confirmed`.
**Semi-terminal:** `NoShow` (T16 only), `CheckedIn` (T10/T11 normally, T17 by exception).

### Capacity-allocation invariant (amended 2026-07-27)

The earlier statement "`Held` and `Confirmed` are the only states that consume capacity" was wrong —
it implied capacity was freed at check-in, while the customer is still using the resource.

**Capacity-holding states:** `Held`, `Confirmed`, **`CheckedIn`**. All three retain an active
`ResourceAllocation`.

Release timing is explicit per terminal state:

| State | Allocation release timing | Reason |
|---|---|---|
| `Completed` | At the **end of the allocated interval including cleanup buffer**, or at recorded `actualEnd + cleanup` when later | The resource is not re-bookable until turnaround finishes |
| `PartiallyFulfilled` | Same as `Completed` — buffer still applies | The resource was physically occupied |
| `Cancelled` (T13, pre-arrival) | **Immediately, in the cancelling transaction** | Capacity must return to sale at once |
| `Cancelled` (T17, post-check-in) | At the end of the occurrence window + cleanup buffer | The resource was already occupied; it cannot be resold for that window |
| `Rejected` | Immediately, in the rejecting transaction | No allocation was ever committed beyond the hold |
| `Expired` | Immediately, by the hold-expiry job under CAS guard | The hold lapsed |
| `NoShow` | **At the end of the effective occurrence window** — never later | The slot was reserved and unusable during the window, but must not consume capacity afterwards |

Every entry into and every exit from a capacity-holding state writes a `CapacityLedgerEntry` with the
delta and reason. Release is a ledger append, never a physical row delete.

### Other invariants binding the whole machine

1. Reservation status, invoice status, and payment status are three independent values. No
   transition here may write a Finance aggregate directly — it emits an event Finance consumes.
2. Every transition writes a `BookingStatusHistory` row (old, new, actor, reason, correlation id,
   timestamp). History is append-only.
3. No transition is valid without a re-check inside the allocation transaction when it changes
   capacity (T03, T04, T06, T13, T14, T15, T16, T17).
4. Payment success never creates or advances a reservation. Scheduling commit is the only path to
   `Confirmed`.
5. **Authorization and site/branch scope are re-evaluated from trusted server context at command
   execution, before commit** (D-21).
6. **A quota slot is reserved once, at `CreateHold`, and is honoured by `Confirm`** (D-22).

### Consequences

- `ReservationStatus` enum has explicit integer values (arch rule `BE-026`) and is append-only.
- `ConfirmationPolicy` becomes a first-class value on the reservation, replacing `PendingPayment`.
- `CancellationReasonCode` must include `SystemInvalidation`, replacing `Invalidated`.
- Adding `InProgress` later is additive and non-breaking; this is recorded as a known extension point.

### Documents to correct

- Facility Blueprint Part I §7 and Part II §10.3 are **superseded for Wave 2B** on the Reservation
  machine only. Their per-state semantics table (Part II §10.3) remains useful input.
- Recorded in `SCRIPE_Wave_2B_Risk_Dependency_and_Carryover_Register.md` as a documentation-drift item.

---

## D-02 — Permission naming convention

**Status:** APPROVED (user, Stage 1 close)

### Context

The Facility blueprint carries two disjoint permission catalogues: Part I §21 (61 keys,
`{area}.{entity-plural}.{action}`, ~50 action verbs) and Part II §8.18/§8.22 (46 keys,
`{module-kebab}.{capability}.{view|manage}`). Zero overlap. Release 1 Appendix C adds a third
`.export` action class absent from the module sections.

### Decision

Adopt **`{module-kebab}.{capability}.{view|manage}`** as the default — the Release 1 / Part II
convention. It matches the existing `IModulePermissionProvider` resource/action model already in
code (`PermissionDefinition(Resource, Action, …)`, verified in
`SCRIPE-Backend/src/Core/Core.Application/Abstractions/Seeding/PermissionDefinition.cs` and every
`{Module}PermissionProvider.cs`).

Where a sensitive operation requires **independent** authorization, define a **specific capability**
rather than folding it into a broad `manage`. Wave 2B sensitive capabilities:

| Capability | Why independent |
|---|---|
| `override-conflict` | Bypasses the integrity engine |
| `override-price` | Bypasses priced commercial truth |
| `approve-refund` | Moves money outward |
| `override-closure` | Overrides a safety/maintenance block |
| `correct-attendance` | Rewrites arrival/no-show evidence |
| `view-commercials` | Reads contract rates and margins |

`.export` is added only where a real export exists (UC-ANA-003).

### Consequences

Part I §21's action inventory is **superseded for naming** but retained as input to capability and
command design — its verbs (`publish`, `retire`, `configure-composition`, `override-expiry`,
`resolve-impact`, `allocate-payment`) map to capabilities, not to permission actions.

---

## D-03 — Feature and quota key naming (no literal `&`)

**Status:** APPROVED (user, Stage 1 close)

### Context

Release 1 §8.18/§8.16 and Facility Part II mandate gate keys containing a literal ampersand:
`ResourceScheduling&Booking.CreateHold.Enabled`, `Catalog&Pricing.CalculateQuote.Enabled`. Release 1
§20.3 calls gate keys "stable product contracts". No existing key in the codebase contains
punctuation — verified across all 14 `{Module}FeatureProvider.cs` files (e.g.
`OrganizationCore.Branches.MaxPerTenant`).

### Decision

Use code-safe prefixes: **`ResourceSchedulingBooking.*`** and **`CatalogPricing.*`**.
`FacilityOperations.*` and `Finance.*` are already safe and unchanged.

Applied consistently across: feature providers, seeders, `IRequireFeature.RequiredFeatureName`,
`IFeatureChecker.GetLimitAsync` call sites, frontend constants, tests, configuration, documentation.

### Rationale

An `&` in an entitlement key is a latent defect across configuration binding, URL-encoded admin
surfaces, seeder parity comparison, and query strings. Domain ownership and commercial meaning are
unchanged — only the identifier spelling.

### Consequences

Deliberate, recorded deviation from blueprint wording. The blueprint's `&` spelling is superseded
for implementation. `ProviderSeederParityTests` must see the new keys in every base edition matrix.

---

## D-04 — Recurrence contract: custom, not RRULE

**Status:** APPROVED (user, Stage 1 close)

### Context

RFC 5545 / iCalendar / RRULE appears **once** in 23,660 lines of the Facility blueprint — as the
field name `RRule/RuleJson` (L994), an unresolved either/or. The blueprint instead specifies a
custom model (Part II §10.5): `RecurrenceRule`, `SeriesGenerationPolicy`, `SeriesException`,
`SeriesChangeSet`, `OccurrenceGenerationRun`.

### Decision

Implement the **custom `RecurrenceRule` contract**. No RRULE parser, no iCalendar dependency.

The plan must additionally define (not left to implementation):

- **Serialization** — typed columns for the supported pattern set, not opaque JSON for invariants.
- **Versioning** — `RecurrenceRuleVersion` incremented on edit; occurrences retain generating version.
- **Timezone behaviour** — rule authored in venue-local IANA zone; occurrence stores local + UTC +
  zone id; explicit DST ambiguity and nonexistent-time policy.
- **Validation** — supported patterns only (weekly selected days, interval weekly, finite custom
  dates); horizon bounds; end-date-or-count-or-open-ended.
- **Deterministic occurrence identity** — `OccurrenceKey` derived from (SeriesId, local occurrence
  start, rule version) so regeneration is idempotent.
- **Migration strategy** — additive; no rewriting of materialised past occurrences.

### Consequences

Full control over DST and identity semantics; no third-party parser to audit. Cost: patterns outside
the supported set are explicitly out of scope and must be rejected with a typed error.

---

## D-05 — Check-in ownership split

**Status:** APPROVED (user, Stage 1 close)

### Context

`CheckInRecord` is declared in **both** modules in the same file: Facility Blueprint §18 under
`## Resource Scheduling & Booking` (L1076) and §8.22 under Facility Operations (L9374). §3 assigns
check-in to Facility Operations; §8.18 "Owns … check-in/no-show lifecycle" claims it for Booking.
Release 1 §8.22 also lists `CheckInRecord` under Facility Operations. Unresolved in every source.

### Decision

Split by responsibility:

| Concern | Owner |
|---|---|
| Reservation/occurrence transition to `CheckedIn` (T09) | **Resource Scheduling & Booking** |
| `CheckInRecord` — arrival evidence: method, operator, device, timestamp, party count | **Facility Operations** |

Coordination is a **typed application contract plus an event** — no shared persistence, no
cross-module repository access, no cross-module EF navigation or FK (`AGENTS.md` §6.1).

Flow: Facility Operations `CheckInBookingCommand` → calls Booking's typed application contract to
perform T09 → on success writes `CheckInRecord` → emits `CheckInRecorded`. If T09 fails, no record
is written. If the record write fails, the transition is compensated or the failure surfaces —
partial-failure behaviour is specified explicitly in the Implementation Master Plan.

### Rationale

Matches the blueprint's own §0 split: "scheduling truth" versus "facility operation". Booking owns
when capacity is consumed; Facility Operations owns what physically happened on site.

### Consequences

`ReservationOccurrence.Status` is Booking-owned. `CheckInRecord.OccurrenceId` is an ID reference
only. The `at most one active check-in per occurrence` constraint (Facility §24) is enforced in
Facility Operations, not by a database FK.

---

## D-06 — Docker and provider execution deferral

**Status:** APPROVED (user, Stage 1 close)

### Decision

Continue without Docker. Do not install, start, invoke, or diagnose Docker or Testcontainers.

Write and compile the required integration, concurrency, tenant-isolation, and provider tests. Run
all provider-neutral and non-container suites.

Record live SQL Server, PostgreSQL, Oracle, Docker, and Testcontainers execution as:

```text
DEFERRED ENVIRONMENT VALIDATION
```

### Scope of the deferral (verified)

Only `SCRIPE-Backend/tests/API.IntegrationTests` references Testcontainers
(`Testcontainers.PostgreSql 3.10.0`). The other 18 test projects are Docker-free. `TenantQueryFilterTests`
and `RuntimeArchitectureTests` sit inside the Docker-gated project.

### Consequences

- This does **not** block Wave 2B implementation.
- It **remains a required pilot/production-readiness gate**.
- No PASS may be claimed for any live-provider behaviour.
- Slice 0 therefore builds the conflict engine so its core logic is provable **without** a database
  (see D-08), and provider-neutral concurrency tests carry the verification load.

---

## D-07 — CLI generator template remediation in Slice 0

**Status:** APPROVED (user, Stage 1 close)

### Context — verified defects

Inspected `SCRIPE-Backend`-adjacent tooling at `tools/scripe-cli/templates/backend/module/`:

| Template | Verified state |
|---|---|
| `Entity.cs.hbs` | Emits `: AuditableEntity<Guid>` with **no `TenantId`, no `ITenantAwareEntity`** |
| `CreateEntityCommandHandler.cs.hbs` | **Never stamps `TenantId`** (contrast `CreateSiteCommandHandler.cs:41`) |
| `EntityCommands.cs.hbs` | **No `IRequireFeature`** — generated commands are ungated |
| `DbContext.cs.hbs:43` | Correctly emits `ApplyTenantFilters(modelBuilder)` (Wave 2A hardening) |
| `EntityController.cs.hbs` | Correctly emits `[BelongsToModule]` + `[PermissionRequired]` per action |

**Compound effect:** `BaseDbContext.ApplyTenantFilters` selects entities by the **presence of a
`TenantId` property** (name-based, not `ITenantAwareEntity` — verified at
`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:279`). Generated entities have
no `TenantId`, so the filter silently skips them, and writes are unstamped. Cross-tenant exposure with
no error, no log.

This is Wave 2A carryover **CO-02**, the only carryover left open, and Wave 2B scaffolds four modules.

### Decision

Fix the three templates in Slice 0, **strictly limited** to what Wave 2B scaffolding requires:

1. `Entity.cs.hbs` — implement `ITenantAwareEntity` with `public Guid? TenantId { get; set; }`.
2. `CreateEntityCommandHandler.cs.hbs` — inject `ICurrentUser`; require a non-null
   **`EffectiveTenantId`**, fail closed with the standard tenant-context error when absent, then stamp
   that value. **Never `_currentUser.TenantId`** and never a request-supplied `TenantId`.
3. `EntityCommands.cs.hbs` — implement `IRequireFeature` with the module's `.Enabled` key.

**Amended 2026-07-27:** an earlier draft of this entry said to stamp `_currentUser.TenantId`. That is
wrong. `ICurrentUser.EffectiveTenantId => ContextTenantId ?? TenantId` (VERIFIED,
`ICurrentUser.cs:74`) is the repository's trusted effective-tenant contract; it honours a system
admin's `X-Tenant-Context` override. Stamping raw `TenantId` would write the admin's *home* tenant
while they operate inside another tenant's context — a cross-tenant write. Precedent for the correct
fail-closed shape: `UploadChunkCommand.cs:44-49`.

Add **focused generator tests** proving the corrected output, including **effective-tenant switching**
(with `ContextTenantId` set, the stamped value is `ContextTenantId`, not the actor's home tenant) and
fail-closed behaviour on a null effective tenant. Do not refactor unrelated CLI functionality.

### Out of scope (recorded, not fixed)

Other CO-02 defects remain open and are handled by hand-audit for Wave 2B: `e.Name` search-spec
assumption, first-property search-field selection, missing `RegisterModules` block, manual
`AddScoped<IObjectMappingRule>` colliding with AstraFlow auto-discovery (AFD301), non-nullable
optional dates, frontend locale-spread trailing comma.

---

## D-08 — Concurrency strategy for allocation

**Status:** APPROVED (Stage 2, amended; superseded in detail by D-24)

### Context

Release 1 §10.4.1 is explicit and binding:

> Database-specific exclusion constraints may be used as defense-in-depth but **cannot be the only
> domain strategy** when SCRIPE supports multiple database providers.

The repository has **no concurrency primitive to build on** — verified: `Entity<TId>` and
`AuditableEntity<TId>` declare no concurrency token; only 3 real `IsRowVersion()` mappings exist
repo-wide; ~60 DTOs carry an inert `RowVersion` no handler reads; `ETagMiddleware` is GET-only.

### Decision

Three layers, in this order of authority:

1. **Capacity ledger compare-and-swap** — `CapacityLedgerEntry` is append-only; allocation validity
   is computed from the ledger inside the transaction. This is the **domain strategy** and is
   provider-neutral.
2. **Optimistic concurrency token** on `SchedulableResource` and `ResourceAllocation` only —
   scoped to new Wave 2B aggregates, not added to the shared base entity.
3. **Deterministic lock-key ordering** across all affected allocation buckets before the
   transaction, to avoid deadlocks (Release 1 §10.4 step 4).

Plus: unique index on `(TenantId, IdempotencyKey)` for `BookingHold`; unique named-unit interval
strategy for `ResourceAllocation`; **CAS/status guard on hold expiry** so a late job cannot release a
confirmed allocation (§10.4.1).

Provider-specific exclusion constraints are **defense-in-depth only**, added where a provider
supports them, never load-bearing.

### Rejected

Adding `RowVersion` to `Entity<TId>` — rewrites migrations for all 14 existing modules, far outside
Wave 2B scope, and unnecessary given (1).

### Verification under D-06

Core logic is provable without a database: the ledger evaluation and lock-ordering functions are
pure and unit-testable. The 100-parallel-request acceptance test (Facility §8.2) is **written,
compiled, and recorded as DEFERRED ENVIRONMENT VALIDATION**.

---

## D-09 — Idempotency mechanism

**Status:** APPROVED (Stage 2)

### Context

No generic idempotency exists. Verified: `InboxMessage` is mapped in `BaseDbContext` and
DDL-provisioned by `OutboxTableInitializer`, but **nothing ever writes it**; the only reader is
`OutboxCleanupJob`. `IntegrationEventConsumer` republishes with no dedupe. `AnalyticsRecorder` uses
read-then-write against a deliberately **non-unique** index.

Release 1 requires "zero duplicate business effects from retries/webhooks/mobile sync".

### Decision

Wave 2B introduces a **command-level idempotency record owned by the Booking module**, keyed
`(TenantId, IdempotencyKey)` with a unique index, storing the original result for replay.

Applied to: `CreateHoldCommand`, `ConfirmReservationCommand`, `RescheduleReservationCommand`,
`CancelReservationCommand`, `GenerateOccurrencesCommand`, and the Finance payment-recording command.

Activating the dormant Inbox for cross-module event dedupe is recorded as a **carryover**, not Wave
2B scope — Wave 2B's own commands are protected by the above.

---

## D-10 — Timezone and interval kernel

**Status:** APPROVED (Stage 2)

### Context

Verified: **no timezone layer exists in either repository.** `OrganizationCore.Site.TimeZone` is an
unvalidated `string?`. No `TimeZoneInfo` use in domain code, no `date-fns-tz` in the frontend. The
frontend has UTC helpers only (`parseUtcDate`, `formatUtc`) and no IANA conversion.

All sources agree on the interval rule (the one convention with no conflict): intervals are
**half-open `[start, end)`, compared in UTC after local intent resolution**.

### Decision

Slice 0 builds a shared time kernel:

- Half-open interval value object with overlap semantics.
- IANA timezone id validation at the site/resource boundary.
- Local↔UTC conversion preserving `(localStart, utcStart, timeZoneId)` on every occurrence.
- Explicit DST policy: ambiguous local time and nonexistent local time each resolve by a declared,
  tested rule rather than by framework default.
- Buffer application (setup/cleanup) as part of interval normalisation, before conflict evaluation.

Frontend gains a matching timezone-aware display utility; browser-local time is never business truth.

---

## D-11 — Module folder and namespace names

**Status:** APPROVED (Stage 2)

### Context

Blueprint prose uses `Resource Scheduling & Booking` and `Catalog & Pricing`. C# namespaces and
folder names cannot contain `&` or spaces. `AGENTS.md` §13.1 fixes the shape as
`src/Modules/{Module}/{Module}.Domain|Application|Infrastructure`.

### Decision

| Blueprint name | Module folder / namespace root |
|---|---|
| Facility Operations | `FacilityOperations` |
| Resource Scheduling & Booking | `ResourceSchedulingBooking` |
| Catalog & Pricing | `CatalogPricing` |
| Finance | `Finance` |

Consistent with D-03 so module id, namespace, and gate-key prefix are the same token.

---

## D-12 — Cross-module read contracts

**Status:** APPROVED (Stage 2, amended; tightened by D-25)

### Context

Verified: **no cross-module read contract exists** for the three things Wave 2B must read.
`ISiteRepository`, `IPartyRepository`/`IPartyPersonRepository`/`IPartyOrganizationRepository`, and
`IStaffMemberRepository` are all module-internal. `IAnalyticsRecorder` lives in
`Analytics.Application` and no module references it. `AGENTS.md` §6.1 forbids cross-module
repository access.

### Decision

Add to `Core.Application.Abstractions` (the established pattern — same shape as `IFeatureChecker`,
implemented in the owning module's Infrastructure, resolved by DI):

| Contract | Purpose |
|---|---|
| `ISiteReader` | Validate `SiteId`, read timezone + scope for a site |
| `IPartyReader` | Validate customer/booker/payer party ids and roles |
| `IStaffReader` | Validate staff references for operator attribution |
| `IAnalyticsRecorder` (promoted) | Emit Wave 2B domain events into Analytics |

Each returns `Result<T>` over a minimal neutral DTO — never an owning module's entity.

> **Amended by D-25 (2026-07-27):** the three **validation** readers must **fail closed** — no
> permissive no-op default, because empty success would make a foreign or missing Site/Party/Staff
> reference appear valid. Only `IAnalyticsRecorder` may use an explicitly approved durable no-op.
> See D-25.

---

## D-13 — Entitlements fence: no migration in Wave 2B

**Status:** APPROVED (Stage 2)

### Context

The recovered `SCRIPE_Entitlements_Boundary_And_Decomposition_Map.md` (deleted in `cb5f962`,
recoverable from `cb5f962^`) records the decision **FENCE NOW, EXTRACT LATER** for `TenantPlan*`,
`CommissionInvoice`, `CommissionLedgerEntry`, `PlatformCommission`, `UserSubscription`,
`TenantPaymentGateway`, `TenantStripeAccount`.

The fence is enforced by a live test:
`tests/API.IntegrationTests/Runtime/RuntimeArchitectureTests.cs:200`
`EntitlementsBoundaryComments_FenceKnownTemporaryBusinessConcepts`.

`Entitlements.Domain.Entities.Invoice` carries the boundary comment in code: *"This is not a
tenant-customer business invoice."*

### Decision

Wave 2B builds **clean new aggregates** in `CatalogPricing` and `Finance`. It does **not** migrate,
extend, or reuse any fenced Entitlements entity. `TenantPlan` must not become the product catalog;
`Entitlements.Invoice` must not become the tenant customer invoice.

Extraction remains a future work package with its own data-migration risk assessment.

---

## D-14 — Documents and Workflow minimum slices deferred

**Status:** APPROVED (Stage 2)

### Context

`2B-00A` and `2B-00B` in the Revised Phase 2 plan. `AGENTS.md` §5 omits both modules; the Ultimate
Master Blueprint §8.14/§8.15 defines them fully. The reconciliation doc says minimum slices are
pulled forward **just-in-time before the first dependent journey**.

### Decision

**Defer both.** No Documents module and no Workflow module in Wave 2B.

Journey-by-journey justification:

| Candidate need | Wave 2B handling |
|---|---|
| Agreement contract document | `Media` reference + typed `DocumentRef` value on the agreement |
| Payment receipt metadata | Finance `Receipt` aggregate — no Documents dependency |
| Incident/damage evidence | `Media` reference on `FacilityIncident` |
| Price/discount override approval | `PendingApproval` + reason code + elevated permission + audit |
| Refund approval | `finance.approve-refund` capability + audit |
| Closure override | `override-closure` capability + reason + audit |

If a slice proves a real need, it is raised as a decision then — not pre-built.

### Rationale

Every candidate is satisfied by existing Media + the state machine + permissions + audit. Building
two modules to satisfy a checkbox is exactly the scope creep the kickoff forbids.

---

## D-15 — Module baseline: 12 active, 2 business-deferred

**Status:** APPROVED (Stage 2)

### Context — three-way conflict

| Source | Count |
|---|---|
| `AGENTS.md` §2 | **12 baseline-active**, plus explicit ban: *"Never describe the current platform as having only five or eight active modules."* |
| Release 1 Blueprint §22 / Appendix M.1 | 8 |
| `CODEX.md` §1 | 8 |
| Phase 1 report header | 12; its body says 8 throughout |

The "8" and "12" sets are **different**: the 8-set includes Plugins and Marketplace and excludes
OrganizationCore, PartyKernel, Hrms, CustomFields, WorkManagement, Analytics.

### Repository evidence (authoritative for as-built)

All 14 module folders exist with entities, 3-provider migrations, provider trios, and controllers:

`Entitlements` 67 entities · `Identity` 39 · `Marketplace` 13 · `Compliance` 11 · `Plugins` 8 ·
`PartyKernel` 7 · `Hrms` 7 · `OrganizationCore` 6 · `Integrations` 5 · `Communication` 4 ·
`Media` 4 · `Analytics` 2 · `CustomFields` 1 · `WorkManagement` 1

### Decision

**12 baseline-active + 2 business-deferred (Marketplace, Plugins).** Matches `AGENTS.md` §2 and the
repository. The 8-module statements in the Release 1 Blueprint §22 and `CODEX.md` §1 are recorded as
**stale artifacts**, not followed.

Corollary: Release 1 §8 posture classifying `Organization`, `Party & Relationship Kernel`,
`HRMS Core`, and `Analytics` as "New R1" is read as **audit**, not **build** — they already shipped
in Wave 2A.

---

## D-16 — API route shape

**Status:** APPROVED (Stage 2)

### Context

Two incompatible route schemes in the Facility blueprint: §20 REST noun routes
(`POST /api/v1/booking-holds`) versus §8.18/§8.22 capability-slug routes
(`POST /api/v1/resource-scheduling-and-booking/create-hold`).

Repository convention, verified: `[Route("api/v{version:apiVersion}/[controller]")]` with
`[ApiVersion("1.0")]` — controller-name-based REST nouns
(`SCRIPE-Backend/src/Host/API/Controllers/OrganizationCore/SitesController.cs:20`).

### Decision

Follow the **repository convention and Facility §20 REST noun routes**. Capability-slug routes are
superseded.

Rationale: the codebase has one consistent scheme across 14 modules and ~90 controllers. Introducing
a second scheme for four new modules would fragment the API surface for no domain benefit.

---

## D-17 — Integration event naming

**Status:** APPROVED (Stage 2)

### Context

Event names conflict between Facility §23 (52 events) and Release 1 §8.18 (13 events):
`ReservationMarkedNoShow` vs `ReservationNoShow`; `ReservationSeriesChanged` vs `SeriesChanged`;
`CapacityConflictDetected` vs `ResourceConflictDetected`; `ResourceAllocationCommitted` vs
`CapacityAllocated`. Envelopes differ too (`Version` + `CausationId` vs `schemaVersion`, no
`CausationId`).

### Decision

Use the **Facility §23 catalogue** (the fuller, 52-event set) for names, with the **richer envelope**:
`EventId, Version, TenantId, OccurredAtUtc, CorrelationId, CausationId, Actor/System, Payload`.

Rationale: §23 is the more complete and more specific catalogue, and `CausationId` is required to
trace an event chain across the booking→pricing→finance→communication path. Release 1 §8.18's shorter
list is a subset, not a contradiction of intent.

---

## D-18 — Capacity ledger interval representation

**Status:** APPROVED (Stage 2, superseded in detail by D-08/D-24)

### Context

`CapacityLedgerEntry` carries `IntervalBucket` (Facility §18). The blueprint does not define bucket
granularity. This choice determines conflict-check cost and correctness.

### Decision

Store the **exact half-open UTC interval** (`StartUtc`, `EndUtc`) on the allocation, and use a
**derived time-bucket key** for lock ordering and index selectivity only — never as the correctness
boundary. Overlap is always evaluated on exact intervals.

Rationale: bucket-only comparison silently mis-handles bookings that straddle a bucket edge. The
bucket exists for lock determinism and index performance, not for truth.

---

## D-19 — Price snapshot storage form

**Status:** APPROVED (Stage 2)

### Context

Release 1 §11 and Facility §12 require an **immutable, explainable** price snapshot on the confirmed
reservation, including — per Release 1 §11.3 `PriceCalculationTrace` — the **rejected rules and
reasons**, not only the applied ones.

`AGENTS.md` warns against untyped JSON for core invariants.

### Decision

Hybrid:

- **Typed columns** for the invariant-bearing values: currency, subtotal, discount total, tax total,
  grand total, rounding adjustment, price book id, price book version, quote id, quote expiry.
- **Structured trace** (serialized) for the explanation: candidate books, matched base entry, applied
  rules in priority order, **rejected rules with reasons**, add-ons, tax breakdown.

The snapshot is write-once. Later price-rule edits never mutate it. Historical reservations never
recalculate.

---

## D-20 — Frontend workspace and route group

**Status:** APPROVED (Stage 2)

### Context

Verified frontend conventions: menus and workspaces are **backend-driven** (`IModuleMenuProvider` →
`WorkspaceDefinition` → `GET /v1/Menus/my`). Route groups are `src/app/(modules)/(workspace-*)/`.
Each new module needs a `tsconfig.json` alias pair, an `ENV_MAP` entry in
`src/core/services/api-factory.ts`, a `module-registry.ts` locale entry, and a
`core/common/types/permissions.ts` re-export.

The term `resource` is already taken frontend-wide for RBAC resources.

### Decision

- One workspace: **`venue`**, declared by `FacilityOperationsMenuProvider.Workspace`.
- Route group: `src/app/(modules)/(workspace-venue)/`.
- Frontend module group: `src/modules/venue/` containing `facility-operations`, `booking`,
  `catalog-pricing`, `finance` submodules.
- Domain naming avoids the RBAC collision: **`BookableResource`** in UI code and copy, never bare
  `Resource`.

Rationale: an operator works one venue surface; four separate workspaces would fragment a single job.

---

## D-21 — EC-023: permission or scope revoked mid-session

**Status:** APPROVED (user, Stage-2 amendment)

### Context

An operator opens the booking workspace, creates a hold, and begins confirming. Between page load and
commit, an administrator revokes their `confirm-reservation` permission or removes the site from
their branch scope. Facility §33 EC-023 lists the case with no resolution.

### Decision

**Authorization and site/branch scope are re-evaluated from the trusted current server context when
the mutating command executes, and before the transaction commits.** Never from permissions cached
when the page was opened, and never from a client-supplied claim.

When permission or scope has been revoked:

1. **Fail the confirmation.** Return a typed error — `authorization.permission-changed` or
   `authorization.resource-scope-denied`.
2. **Do not create or advance the reservation.** No transition to `Confirmed`.
3. **Do not consume a permanent allocation.** The transaction rolls back; no `CapacityLedgerEntry`
   is appended for a confirmation that did not happen.
4. **Keep an already valid hold** until its normal expiry or an explicit release. The hold and its
   quota reservation (D-22) were legitimately acquired under prior authorization; they are not
   retroactively voided.
5. **Audit the denied attempt** — actor, operation, tenant, correlation id, denial reason. The audit
   record must not embed resource or customer detail beyond safe ids.
6. The operator sees an accurate message: authorization changed, the hold is still valid until its
   expiry, and another authorized operator can complete it.

### Rationale

Frontend permission state is UX only; the backend is the security boundary (`AGENTS.md` §16.6).
Revocation must take effect at the next write, not at the next page load. Voiding the hold as well
would punish the customer for an internal administrative change and would silently free capacity that
a colleague could still legitimately convert.

### Consequences

- Every Wave 2B mutating handler resolves permission and scope through `ICurrentUser` at execution
  time; no handler trusts a value passed in from the request.
- Applies to every mutating command, not only confirm.
- Test `T-18-05-S`: confirm with a revoked permission → typed denial, reservation not created,
  allocation not consumed, hold still present, audit row written.

---

## D-22 — EC-027: quota reached after quote, before confirm

**Status:** APPROVED (user, Stage-2 amendment)

### Context

A quote is produced while the tenant is under `Venue.MaxReservationsPerMonth`. Before the operator
confirms, other bookings consume the last slot. Facility §33 EC-027 lists the case with no resolution.

### Decision — reservation-based quota semantics

1. **A `PriceQuote` does not reserve a quota slot** and is not a guarantee of entitlement capacity.
   It is a priced calculation with an expiry, nothing more.
2. **`CreateHold` atomically reserves both**, in one transaction:
   a. resource capacity (the allocation), and
   b. **one `Venue.MaxReservationsPerMonth` quota slot** via
   `IQuotaCounterService.TryReserveSlotAsync`.
   If either fails, neither is taken.
3. **Hold expiry or release returns the quota reservation** —
   `IQuotaCounterService.ReleaseReservationAsync`, under the same CAS guard that protects the
   allocation release (D-24), so a late job cannot release a slot belonging to a confirmed booking.
4. **A valid unexpired hold with its quota reservation must be honoured by `Confirm`.** The operator
   is not penalised for the interval between hold and confirm.
5. **`Confirm` must not count or reserve the quota a second time.** It calls
   `IQuotaCounterService.ConfirmReservationAsync`, converting the reservation to a committed count.
6. **If no quota reservation exists, or it expired or was released,** confirmation is blocked with the
   standard `entitlement.quota-exceeded` result.
7. **Idempotent retries never reserve more than one slot.** The idempotency record (D-09) is written
   in the same transaction as the reservation, so a replay returns the original result without a
   second `TryReserveSlotAsync`.

### Rationale

`IQuotaCounterService` already exists with exactly this reserve → confirm → release shape (VERIFIED:
`Core.Application/Abstractions/IQuotaCounterService.cs`, methods `TryReserveSlotAsync`,
`ConfirmReservationAsync`, `ReleaseReservationAsync`). Release 1 §20.3 requires quotas to declare
"reserve/commit/release semantics". Counting at confirm instead would be a count-then-write race —
the exact pattern the recovered gates review warned against.

### Consequences

- The hold is the entitlement boundary, not the quote. This is stated in operator-facing copy: a
  quote is an estimate; a hold secures the slot.
- Quota release is coupled to hold lifecycle, so an abandoned hold cannot permanently consume a slot.
- Journey 2, the state machine (T03/T04 reserve, T06 commit, T08/T13 release), the quota matrix, the
  idempotency list, and the test matrix are all updated accordingly.

---

## D-23 — Confirmation orchestration: no cross-module transaction

**Status:** APPROVED (user, Stage-2 amendment)

### Context

An earlier draft of the plan described confirmation as: *"1. re-check allocation in transaction …
2. write PriceSnapshot [CatalogPricing] … 3. commit reservation [Booking] … steps 1–4 are one
transaction."* That is a contradiction — Booking and CatalogPricing own separate DbContexts, and
`AGENTS.md` §6.1 forbids cross-module persistence coupling. One transaction spanning both is not
implementable without a distributed transaction or a shared context.

### Decision — sequential, idempotent, single-module-transaction orchestration

```text
1. CatalogPricing finalizes an immutable, idempotent PriceSnapshot in ITS OWN transaction.
   Keyed by (TenantId, IdempotencyKey). A replay returns the same SnapshotId — no second snapshot.
2. Booking receives ONLY a typed neutral snapshot result:
   PriceSnapshotResult { SnapshotId, Currency, GrandTotal, PriceBookVersionId, CalculatedAtUtc }
   No CatalogPricing entity, no DbContext, no repository crosses the boundary.
3. Booking opens ITS OWN transaction and, inside it:
      - re-checks allocation and capacity (D-24)
      - re-checks authorization and scope (D-21)
      - converts the quota reservation (D-22)
      - writes Reservation, ResourceAllocation, CapacityLedgerEntry, BookingStatusHistory,
        the snapshot REFERENCE, the minimum immutable commercial summary
        (currency, grand total, snapshot id — enough to render and audit without a cross-module read),
        the idempotency record, and the outbox row
      - commits.
4. If step 3 fails, the snapshot from step 1 is left unbound. This is HARMLESS by design.
5. Finance consumes ReservationConfirmed asynchronously and idempotently.
6. Finance failure creates reconciliation work and NEVER rolls back the booking.
```

### Exact behaviours

| Concern | Rule |
|---|---|
| **Idempotency** | Step 1 and step 3 each key on the same client `IdempotencyKey`. Replaying the whole operation returns the original reservation and the original snapshot id; nothing is duplicated |
| **Timeout** | Step 1 has a bounded timeout. On timeout, Booking does **not** proceed — it returns `system.temporarily-unavailable` and the hold remains valid for retry |
| **Retry** | The operator (or client) retries with the same idempotency key. Step 1 returns the existing snapshot; step 3 proceeds |
| **Orphan snapshot** | An unbound snapshot is inert: no reservation references it, it appears in no financial document, and it consumes no quota. `PriceSnapshot` carries `BoundAtUtc` (null while unbound) and `ExpiresAtUtc`. A scheduled cleanup deletes unbound snapshots past expiry. Bound snapshots are **never** deleted |
| **Traceability** | Both steps share the `CorrelationId`, so an orphan is attributable to a specific attempt |
| **Reconciliation** | Finance failure emits `ReconciliationRequired` and creates a `WorkManagement` work item. The reservation stays `Confirmed` with no invoice; the Payments & Receivables screen shows it as unbilled |
| **Partial visibility** | The operator sees a confirmed booking. A missing invoice is an operational exception surfaced in a queue, never a silent gap |

### Explicitly forbidden

No distributed transaction · no shared repository · no shared DbContext · no cross-module EF
navigation · no cross-module foreign key · no two-phase commit.

### Rationale

A confirmed booking with a briefly missing invoice is recoverable. A lost booking that the customer
believes is confirmed is not. The orchestration therefore makes the scheduling commit authoritative
and everything downstream eventually consistent — matching Release 1 §11.1: *"Booking/Academy consume
financial status but Finance owns ledger truth."*

---

## D-24 — Allocation CAS record and lock protocol

**Status:** APPROVED (user, Stage-2 amendment)

### Context

D-08 named "capacity-ledger compare-and-swap" as the domain strategy. But `CapacityLedgerEntry` is
**append-only** — an append-only table cannot be a CAS target. The mutable row carrying the
concurrency version was left unspecified. This is the single most important unresolved mechanism in
Wave 2B, so it is specified concretely here.

### Decision — `ResourceCapacityBucket` is the CAS record

A new mutable, tenant-scoped, versioned row per `(ResourceId, BucketStartUtc)`:

```text
ResourceCapacityBucket
  TenantId            Guid       required, indexed
  ResourceId          Guid       required
  BucketStartUtc      DateTime   required — bucket floor, UTC
  ConsumedQuantity    int        current committed + held quantity in this bucket
  Version             int        concurrency token, incremented on every successful write
  UpdatedAtUtc        DateTime
  PRIMARY/UNIQUE      (TenantId, ResourceId, BucketStartUtc)
```

| Element | Specification |
|---|---|
| **Lock key** | `(TenantId, ResourceId, BucketStartUtc)` — the natural key of the bucket row |
| **Version carrier** | `ResourceCapacityBucket.Version` (int). **Not** `CapacityLedgerEntry`, which stays append-only as the audit/derivation trail |
| **Version increment** | Every successful capacity mutation performs `UPDATE … SET ConsumedQuantity = @new, Version = Version + 1 WHERE TenantId=@t AND ResourceId=@r AND BucketStartUtc=@b AND Version = @observed`. Affected rows = 0 → stale → retry |
| **Bucket granularity** | **30 minutes.** A request spanning `[09:15, 10:45)` touches buckets 09:00, 09:30, 10:00, 10:30. Buckets exist for locking and index selectivity only — **overlap correctness is always evaluated on exact half-open intervals** (D-18). A bucket is created on first use |
| **Deterministic multi-resource lock order** | All affected `(ResourceId, BucketStartUtc)` pairs are sorted ascending by `ResourceId` then `BucketStartUtc`, then acquired in that order. Every participant in a composite or partition graph uses the same comparison, so two concurrent composite requests can never deadlock |
| **Transaction retry limit** | **3 attempts** with jittered backoff (roughly 20/50/100 ms). On exhaustion, return `conflict.row-version` with a retry-safe indicator. Never retry silently forever |
| **Stale-version error** | `conflict.row-version`, carrying the current version and safe remediation guidance (Release 1 §17.1). Retryable = true |
| **Hold expiry interaction** | The expiry job updates the hold with `WHERE Status = 'Active'` (CAS on status) **and** decrements the bucket with `WHERE Version = @observed`. If either affects 0 rows, the hold advanced concurrently and the job takes no action. A late job can therefore never release a confirmed allocation |
| **Shared-capacity last slot** | Two requests observe `ConsumedQuantity = 4` of capacity 5. Both compute `4 + 1 <= 5`. Both attempt the versioned update; exactly one matches `Version`, the other gets 0 rows, retries, re-reads `5`, and is correctly rejected with `conflict.resource-unavailable` |
| **Whole/partition race** | The whole resource and each partition are separate `SchedulableResource` rows, but the composition graph maps them to a **shared bucket set**: allocating the whole writes buckets for the whole **and** every child; allocating a child writes the child **and** its ancestors. Whichever transaction wins the version on the shared ancestor bucket commits; the other sees a stale version, retries, and is then rejected by the pure conflict function |
| **Provider-neutral fallback** | The protocol uses only `UPDATE … WHERE Version = @observed` and row inserts — available on SQL Server, PostgreSQL, and Oracle identically. No `SELECT … FOR UPDATE`, no advisory locks, no provider-specific isolation level is required for correctness |

**Provider-specific exclusion constraints remain defense-in-depth only** — added where a provider
supports them, never load-bearing, never the sole guarantee (Release 1 §10.4.1).

### Relationship to the pure conflict function

Unchanged and still approved. The pure function decides **whether** an allocation is legal, given
observed state. This protocol guarantees the observed state cannot change beneath the decision before
commit. Logic is unit-testable without a database; atomicity is a persistence concern.

### Consequences

- `ResourceCapacityBucket` is added to the Slice B migration.
- `CapacityLedgerEntry` remains append-only, deriving history and supporting reconciliation.
- Retry-limit and stale-version behaviour become explicit test cases.
- The 30-minute granularity is a recorded, changeable parameter — not an assumption buried in code.

---

## D-25 — Cross-module readers fail closed

**Status:** APPROVED (user, Stage-2 amendment)

### Context

D-12 proposed no-op defaults for `ISiteReader`, `IPartyReader`, `IStaffReader`, and
`IAnalyticsRecorder`, mirroring `NoOpFeatureChecker`. For a **validation** reader that is unsafe: a
no-op returning empty success would make a foreign or non-existent `SiteId` or `PartyId` look valid,
turning a missing module registration into a silent cross-tenant hole.

### Decision

**Validation readers fail closed.** `ISiteReader`, `IPartyReader`, and `IStaffReader` have **no
permissive default.**

1. If the owning module is registered, its real implementation is used.
2. If it is absent and the dependency is **mandatory** for the composed deployment,
   **composition/startup fails** with a clear message naming the missing module. Wave 2B's modules
   declare OrganizationCore, PartyKernel, and Hrms as mandatory dependencies, so a monolith missing
   any of them refuses to start rather than running unsafely.
3. Where a deployment legitimately excludes a module, the registered fallback returns a typed
   **`ModuleDependencyUnavailable`** error — never empty success. Calling code surfaces
   `system.module-dependency-unavailable`; it must not interpret the result as "reference is valid".

**No default may make a foreign or missing Party, Site, or Staff reference appear valid.**

`IAnalyticsRecorder` **may** use an explicitly approved durable no-op, because the product contract
permits telemetry degradation: losing an analytics event degrades reporting, it does not corrupt
operational or financial truth. This exemption is limited to telemetry and is recorded here so it is
not extended by analogy.

### Rationale

`NoOpFeatureChecker` returning "enabled/unlimited" is safe because it fails **open on a commercial
gate**. Failing open on an **identity or tenancy validation** is a security defect. The two cases look
similar and must not be treated the same.

### Consequences

- Each reader interface returns `Result<T>`, never a bare nullable.
- A negative test asserts that an unregistered validation reader produces
  `ModuleDependencyUnavailable`, not success.
- Slice 0's contract work registers real implementations, not stubs.

---

## D-26 — Check-in partial-failure orchestration

**Status:** APPROVED (user, Stage-2 amendment)

### Context

D-05 splits check-in: Booking owns the `CheckedIn` transition (T09); Facility Operations owns
`CheckInRecord`. The earlier draft said a failure after T09 would "raise a compensating correction",
which is not a specification. The two writes are in different modules and therefore different
transactions.

### Decision — one operation key, forward-only reconciliation

```text
Operation: CheckInBooking(OccurrenceId, Method, PartyCount?, IdempotencyKey)
Owner:     FacilityOperations.CheckInBookingCommand

Step 1  Facility validates: occurrence exists (via typed contract), check-in window or override,
        actor permission and site scope re-evaluated from trusted context (D-21).
Step 2  Facility calls Booking's IOccurrenceCheckInService with THE SAME IdempotencyKey.
        Booking performs T09 in its own transaction, writes BookingStatusHistory + outbox,
        stores the idempotency record, and returns CheckInTransitionResult.
Step 3  Facility writes CheckInRecord in its own transaction, keyed by the same IdempotencyKey,
        and emits CheckInRecorded.
```

| Concern | Rule |
|---|---|
| **One operation key** | A single client-supplied `IdempotencyKey` flows through both steps. Both modules key their idempotency records on it |
| **Retry** | If step 3 fails, the operation is retried with the same key. Step 2 recognises the key and returns the original result **without repeating T09**; step 3 then writes the record. Retry is bounded and surfaced to the operator |
| **Duplicate** | A duplicate submission is a no-op returning the original result. `CheckInRecord` enforces at most one active record per occurrence (domain-enforced, no FK) |
| **What the operator sees** | The check-in **succeeds** in the UI — the customer is admitted. The occurrence shows `CheckedIn`. A pending-evidence indicator appears on the reservation and in the Check-In Desk view, saying arrival evidence is still being recorded. The operator is never asked to re-admit an already-admitted customer |
| **Reconciliation of missing evidence** | A `ReservationCheckedIn` event with no matching `CheckInRecord` after a bounded grace period raises `CheckInEvidenceMissing`, creating a `WorkManagement` work item. An operator confirms the arrival details, or the record is completed from event data with `Method = ReconstructedFromEvent` and an audit note |
| **Why a valid physical check-in is never silently reversed** | The customer is on the resource. Rolling back `CheckedIn` because a secondary evidence write failed would make the system contradict physical reality, free capacity that is in use, and risk a double booking. Reconciliation is therefore **forward-only**: the transition stands and the evidence is completed |
| **Final audit/event sequence** | `ReservationCheckedIn` (Booking, on T09 commit) → `CheckInRecorded` (Facility, on record commit). On the degraded path: `ReservationCheckedIn` → `CheckInEvidenceMissing` → (later) `CheckInRecorded` with the reconstruction flag. Every step carries the shared `CorrelationId` |

**Failure before T09** — validation, authorization, or the Booking transition itself — writes nothing
in either module and returns a typed error. There is no partial state to reconcile.

### Consequences

- `IOccurrenceCheckInService` accepts an idempotency key; it is not a fire-and-forget call.
- `CheckInRecord.Method` includes `ReconstructedFromEvent`.
- Slice E carries a test for the degraded path: step 3 fails → occurrence is `CheckedIn`, work item
  exists, retry completes the record, no duplicate transition.

---

## Change log

| Date | Change |
|---|---|
| 2026-07-27 | Register created. D-02..D-07 recorded as APPROVED from user Stage-1 close. D-01, D-08..D-20 proposed for Stage-2 plan approval. |
| 2026-07-27 | **Stage-2 amendment.** D-01 corrected: state count 11→12; capacity invariant corrected (`CheckedIn` holds capacity; per-state release timing documented); generic `CheckedIn → Cancelled` removed; T16/T17 added. D-08 superseded in detail by D-24. D-12 tightened by D-25. D-05 detailed by D-26. Added D-21 (EC-023), D-22 (EC-027), D-23 (orchestration), D-24 (CAS record), D-25 (fail-closed readers), D-26 (check-in partial failure). D-01 and D-08..D-20 promoted to APPROVED. |
| 2026-07-27 | **Plan approved for Slice-by-slice execution.** Documentation hygiene pass: D-01 and D-08..D-20 internal `**Status:**` lines corrected from `PROPOSED` to `APPROVED` to match this index (index was already correct; the per-decision sections were stale). Implementation Master Plan header changed from "Awaiting approval" to "APPROVED FOR SLICE-BY-SLICE EXECUTION". Commit-format rule stripped of the `Co-Authored-By: Claude Opus 5` trailer — normal repository commit conventions only, no AI model trailer. R-14 summary-table status corrected to `RESOLVED` to match its detailed section. R-07/R-08 mitigation wording corrected: fail-closed readers per D-25 (no permissive no-op default outside `IAnalyticsRecorder`); feature-gate coverage corrected to a deterministic discovery mechanism over the test project's own `ProjectReference` set rather than registering four assemblies that do not exist until Slice A/C. |
| 2026-07-27 | **Slice 0 executed and checkpoint approved.** CLI generator remediation (Entity/CreateEntityCommandHandler/EntityCommands templates), Core time/timezone kernel, in-memory idempotency store, three fail-closed cross-module readers (`ISiteReader`/`IPartyReader`/`IStaffReader`) plus `IAnalyticsRecorder` promotion to Core, deterministic feature-gate assembly discovery via `.deps.json`. All non-Docker gates green; `scripe arch-check` unchanged from baseline. **Bounded pre-Slice-A correction:** `AnalyticsRecorder` tenant-mis-attribution defect found during the Slice 0 promotion (deliberately left unfixed at the checkpoint) now fixed — see R-19 (RESOLVED) in the Risk Register. Does not change any approved decision's contract (D-12/D-25 already specified the interface and fail-closed posture this fix correctly implements); no Decision Register entry required beyond this changelog row. Slice A (Venue Foundation) begun immediately after. |
| 2026-07-27 | **Slice A (Venue Foundation) executed.** FacilityOperations (VenueProfile → Facility → FacilityResourceProfile, real same-module FK+navigation, OperatingPolicy/UsageTypes owned types validated via the Slice 0 TimeZoneContext kernel) and ResourceSchedulingBooking (SchedulableResource composition via self-FK with a pure cycle guard, leaf-only CapacityPolicy, a not-fail-fast PublicationChecklistEvaluator shared by a read-only query and the Publish command) built end to end: domain/application/infrastructure, migrations for all three providers, controllers, 98 new backend tests. Both modules gate on the single pre-declared `Venue.Enabled`/`Venue.MaxFacilities`/`Venue.MaxBookableResources` pack keys (Entitlements' `SportsOperationsPacksFeatureProvider`) rather than per-module keys — confirms Risk Register assumption 4. Frontend: single `venue` workspace (Venue & Site Setup, Facility Registry, Resource Builder — the last hand-built, not generic CRUD). New R-20 (mitigated, template unfixed): `scripe new-feature` (a module's 2nd+ entity) never tenant-stamps/gates/searches correctly — the same defect class as R-03/CO-02 in a sibling, never-fixed template set; hand-audited and fixed only the concrete instances this slice generated. |
| 2026-07-28 | **Post-checkpoint live-verification pass, per explicit user challenge.** User pushed back on the Slice A checkpoint's GO-readiness claim and asked for real (not claimed) verification: live `dotnet run` + `scripe db seed` against the real local DB, and a re-check of `.agents/rules/`, `AGENTS.md`, `CLAUDE.md` compliance. Found and fixed three real defects invisible to build/unit tests alone — see R-21 (RESOLVED, app-wide controller route casing never matched the frontend's kebab-case convention — pre-existing, not Slice-A-specific, confirmed against the already-shipped Hrms module too) and R-22 (RESOLVED, `ModuleRegistration.cs` never wired either Slice A module into the host, AFD301 mapper collision, 8 missing `FacilityOperations` permissions) in the Risk Register. Also closed the standing arch-check gap `FE-V002` (missing `src/modules/venue/index.ts` barrel export, matching Hrms's own convention). Re-verified full gates after fixes: `scripe build backend` 0/0, `scripe test backend` all green, `scripe build frontend` clean (including all 4 new venue routes), `scripe arch-check` (FacilityOperations/ResourceSchedulingBooking backend both 0 critical; venue frontend's one remaining Critical, FE-V001 relative `di` import, matches Hrms's and PartyKernel's own established pattern exactly, not a regression). `.agents/rules/*.md` re-confirmed as an aspirational/generic scaffold (mandates Ardalis.Specification, RowVersion-on-every-entity, ETag caching) that the already-shipped 12 modules themselves do not follow — AGENTS.md's own "repository evidence determines as-built state" principle governs, per the existing Authority Rule. Commits `11e5af4b` (`SCRIPE-Backend`), `1a43839c` (`SCRIPE-Frontend`). Did not attempt a full live click-through of the Venue UI as a logged-in tenant user — the local DB had zero seeded tenant users and the pre-existing `/signup` wizard's "Get started" button did not advance past its landing step under browser automation (both ref-based and native-DOM `.click()`); this is pre-existing signup-flow behavior unrelated to Slice A and was not investigated further. Live route/permission/seed verification and full build/test/arch-check gates stand in its place. |
| 2026-08-07 | **System recovery closure reached GO; Slice B (Availability + one-off booking + conflict engine) begun.** A full-system forensic recovery pass (tracked in `reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md`) closed every known P0/P1 across all 16 existing modules — unrelated to Wave 2B's own scope, recorded here only because it's the reason Slice B was gated until now. Before starting Slice B code, a synthesis pass across all 7 Wave 2B planning docs (cross-checked directly against shipped Slice A code, not read at face value) surfaced two real gaps neither the plan nor this register resolves, plus confirmed a third is genuinely deferred. Resolved here rather than left ambiguous into the first migration: **(1) `Reservation` row structure** — D-01's transition table titles itself "Reservation state machine" and shows T01 (`CreateBookingDraftCommand`) already producing state `Draft`, which only makes sense if a `Reservation`-typed row exists from the first command. Decision: **one `Reservation` row is created at T01 and carries the full `ReservationStatus` enum through every state**; `BookingRequest` and `BookingHold` are narrower satellite tables holding stage-specific data (idempotency key, expiry, quote reference), linked to it by id, not competing owners of the lifecycle. This is the only reading consistent with D-01's own title and its single-entity transition table. **(2) Permission naming for Slice B's new rows** — D-02 mandates `{module-kebab}.{capability}.{view|manage}`, but Slice A actually shipped the CLI generator's generic default (`Resource: "schedulable-resources"` etc., four CRUD verbs, no module prefix) in both Slice-A permission providers, and that drift was never recorded here. Decision: **Slice B's new permission rows (`booking-requests`, `booking-holds`, `reservations`, `availability-calendars`, etc.) continue the shipped generic convention**, for consistency within one module rather than splitting `ResourceSchedulingBooking` across two incompatible naming shapes mid-slice; D-02 is not re-applied retroactively to Slice A. **(3) The 7-capacity-model taxonomy** (`Exclusive`/`SharedCapacity`/`Partitioned`/`NamedUnits`/`GroupCapacity`/`Composite`/`AlternativePool`) has real backing entities for only 2 of 7 as shipped (`ResourceAllocationMode.SingleUnit`/`PooledUnits`) — `ResourceDependency`/`NamedResourceUnit` were planned for Slice A (Implementation Master Plan §3.2) but never built. Confirmed genuinely open, not resolved here: it blocks the named-lane/composite/alternative-pool scenarios (S06-S08) but not the first work package (availability model + the exclusive/shared-capacity conflict evaluator + the BookingRequest→Hold vertical slice), which only need the two already-shipped models. Whoever picks up S06-S08 must resolve this first. |
| 2026-08-08 | **Slice B first work package closed (availability model, conflict engine, booking-hold lifecycle through Held, HTTP-exposed, hold-expiry job, GET endpoints — all backend, no frontend). Slice C (CatalogPricing + Finance) begun.** A synthesis pass across all 7 planning docs, cross-checked against actual repository state, confirmed `CatalogPricing`/`Finance` are genuinely greenfield (no module directories exist), confirmed Slice B's `Reservation.PriceSnapshotId` hook is exactly as documented (nullable, unbound, waiting for a not-yet-built `ConfirmReservationCommand`), and confirmed D-13's Entitlements fence holds structurally (Entitlements' Stripe/PayPal/Paymob gateway DTOs are shaped around `EditionId`/`SubscriptionId`/`BillingInterval` — SaaS subscription checkout, not tenant-customer commerce — so Finance builds clean, no reuse). Two small, non-blocking naming calls made explicit rather than left to scaffold-default accident: **(1) permission naming** — `CatalogPricing`/`Finance` use proper D-02 form (`catalog-pricing.{capability}.{view|manage}`), not `ResourceSchedulingBooking`'s drifted generic-CRUD shape, because the Journey Map and Architecture Map already write these modules' permissions in D-02 form by name and there is no existing drift on these modules to stay consistent with; **(2) feature gate** — `CatalogPricing`'s mutating commands reuse `Venue.Enabled`, matching Slice A/B's shipped precedent (`Venue.MaxFacilities`/`.MaxBookableResources`/`.MaxReservationsPerMonth` all hang off the same pack gate), rather than inventing a new `CatalogPricing.Enabled` key. First work package: `CatalogPricing` module scaffold, 12 domain entities (`CatalogItem` through `PriceQuoteLine` — not `PriceSnapshot`/`CancellationPolicy`, which belong to the later Confirm/D-23-orchestration work package alongside `ConfirmReservationCommand` in `ResourceSchedulingBooking`), the pure pricing-precedence pipeline, and `CalculateQuoteCommand`. Flagged, not yet mitigated: R-20's generator defect (only a module's *first* entity gets the fixed template) will hit all 12 of this work package's entities — each needs the same hand-audit Slice A applied to `Facility`/`FacilityResourceProfile`. |
| 2026-08-25 | **Correction — the 2026-08-08 row overstated Slice C's first work package. `CalculateQuoteCommand` was never delivered and does not exist.** Recorded as a superseding entry rather than a silent edit, per this register's own Rule. Verified against `SCRIPE-Backend` @ `319bd10` (branch `Venue`): a repository-wide search for `CalculateQuoteCommand` returns **2 hits, both XML doc comments that describe it as future work** — `CatalogPricing.Domain/Entities/PriceQuote.cs:10` and `PriceQuoteLine.cs:8`, each reading *"explicitly out of this work package's scope"*. Those comments were written **during** the work package the 2026-08-08 row describes, so the deferral was deliberate and documented in code at the time; only this changelog states otherwise. **What that row got right, re-verified:** the 12 domain entities exist (`CatalogItem`, `CustomerAgreementRate`, `DiscountRule`, `Offering`, `PriceBook`, `PriceBookVersion`, `PriceEntry`, `PriceQuote`, `PriceQuoteLine`, `PricingRule`, `ResourceRentalOffering`, `TaxCategory`, plus 11 supporting enums), and the pure pricing-precedence pipeline exists and is tested (`CatalogPricing.Domain/PricingEngine/PricingEvaluator.cs`, 24,794 bytes; `CatalogPricing.Domain.Tests/PricingEngine/` holds 9 test files). **What is false:** the trailing *"and `CalculateQuoteCommand`"* clause. **Consequence — the module is unreachable, not merely incomplete:** `CatalogPricing.Application` contains exactly 5 tracked files (`.csproj`, `DependencyInjection.cs`, `Abstractions/ICatalogPricingUnitOfWork.cs`, and two resource JSONs) with **no `Commands/`, `Queries/`, or `DTOs/` directory**; `AddCatalogPricingApplication` has an **empty body**; and there is no `CatalogPricing` controller directory — yet `CatalogPricing.Infrastructure/DependencyInjection.cs:93` still registers the route `/api/v1/catalog-pricing`. A 24.8 KB tested pricing engine therefore has **zero production call sites**. **Downstream:** Slice C is **not** closed; the Application layer over the existing evaluator is scheduled as **VEN-08 in milestone M3** of `reports/SCRIPE_Venue_Execution_Baseline_2026-08-22.md` §7.2. No approved decision changes — D-13's Entitlements/Finance fence and the D-02 permission-naming call for `CatalogPricing` both stand as written; this row corrects a delivery claim only. Raised as **VEN-26** by `reports/SCRIPE_Venue_Module_Audit_2026-08-18.md` and re-verified in the 2026-08-22 execution baseline. |
