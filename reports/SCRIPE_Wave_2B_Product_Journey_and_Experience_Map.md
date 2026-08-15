# SCRIPE Wave 2B — Product Journey and Experience Map

> **Status:** Stage-2 planning artifact.
> **Created:** 2026-07-27
> **Scope:** SCRIPE Venue operator experience. Operator-assisted only — no public/consumer channel.
> **Sources:** Facility blueprint §2.2 (S01–S20), §19 (50 UC specs), §25 (15 screens);
> Release 1 §6 (JRN-01..20), Appendix F (WF-001..020).

---

## 1. The business problem

Not "CRUD pages for facilities". The operator today runs on phone/WhatsApp/walk-in requests, a
spreadsheet calendar, and manual price maths. The failure modes are: double booking, unclear
capacity, inconsistent customer identity, unclear recurring agreements, weak deposit/payment
visibility, poor no-show handling, and disconnected finance.

Wave 2B delivers one coherent chain:

```text
configure venue → availability → identify customer/booker/payer → hold → price → reserve
→ invoice/deposit/payment → confirm → check in → complete | no-show | cancel
→ utilization and receivable insight
```

## 2. Personas

| Persona | Primary outcome | Principal screens |
|---|---|---|
| Facility Owner | Utilization, revenue, agreements, outstanding | Command Center, Reports |
| Venue Manager | Daily calendar, closures, approvals, exceptions | Operations Calendar, Maintenance & Closures |
| Booking Agent / Receptionist | Create customers, quotes, holds, bookings, payments, check-ins | New Booking Workspace, Check-In Desk |
| Finance / Admin Staff | Invoices, deposits, receipts, balances, credits | Payments & Receivables |
| Operations Staff | Resource readiness, maintenance, check-in, incidents | Check-In Desk, Maintenance & Closures |
| Academy / Club Booker | Recurring or one-off organization capacity | (served by agent) |
| Casual Individual Booker | One-time booking, **may have no login** | (served by agent) |
| Tenant Administrator | Capabilities, permissions, sites, policies | Venue & Site Setup |

**Rule:** a customer is a `Party`, never forced to be an Identity user.

---

## 3. Mandatory launch scenarios → slice mapping

Facility §2.2 S01–S20 are the acceptance backbone.

| ID | Scenario | Slice | Acceptance summary |
|---|---|---|---|
| S01 | Casual phone booking | C | Party + quote + hold + reservation + payment + receipt |
| S02 | Walk-in immediate use | B | Find now-available resource, book, check in |
| S03 | Academy weekly block | D | Organization agreement reserves recurring slots at contracted rate |
| S04 | 11-a-side pitch divided into halves | B | Two half-pitch bookings coexist; whole-pitch request conflicts |
| S05 | Pool shared capacity | B | Multiple groups within effective limit |
| S06 | Named pool lane | B | Specific lane reserved; others remain available |
| S07 | Composite dependency | B | Pitch + lights + changing room commit atomically |
| S08 | Alternative court | B | Deterministic assignment of any suitable padel court |
| S09 | Holiday exception | D | Occurrence skipped/moved without corrupting the series |
| S10 | Resource closure | E | Impact set identified; resolution workflow drives outcome |
| S11 | Partial payment / deposit | C | Confirms after deposit; balance remains receivable |
| S12 | Cancellation with fee | E | Policy computes consequence; booking and finance states stay separate |
| S13 | No-show | E | Marked no-show; financial outcome follows policy |
| S14 | Same-tenant academy session | — | **Out of Wave 2B** (Slice H / Wave 2C) |
| S15 | External organization booker | C | Organization customer with booker and payer contacts, no user accounts |
| S16 | Concurrency race | B | Two agents attempt the last slot; exactly one commits |
| S17 | Idempotent retry | B | Same idempotency key never duplicates booking or payment |
| S18 | Permission-scoped branch | A | Agent books only in assigned sites/branches |
| S19 | Series change from date | D | Future occurrences regenerate under controlled versioning |
| S20 | Agreement expiration | D | New occurrences stop outside term; renewal explicit |

---

## 4. Journeys

Each journey states actors, preconditions, states, commands, failures, permissions, gates, analytics,
audit, acceptance, and EN/AR + RTL behaviour.

### JOURNEY 1 — Configure a venue (Slice A)

**Actor:** Tenant Administrator, Venue Manager.
**Precondition:** `OrganizationCore.Site` exists; `Venue.Enabled` is true for the tenant.

```text
Site (existing) → VenueProfile → Facility → FacilityResourceProfile
→ publish → SchedulableResource created (1:1)
→ composition (whole/partitions/named units/dependencies)
→ capacity policy → usage types → operating policy (buffers)
→ availability calendar → exceptions/blackouts
```

**Commands:** `CreateVenueProfileCommand` · `CreateFacilityCommand` ·
`ConfigureOperationalResourceCommand` · `PublishFacilityResourceCommand` ·
`DefineUsageTypeCommand` · `ConfigureResourceCompositionCommand` · `SetCapacityPolicyCommand` ·
`SetPreparationTurnaroundCommand` · `DefineAvailabilityCommand` · `CreateAvailabilityExceptionCommand`

**UC coverage:** UC-FAC-001..010.

**Publication checklist enforced on publish** (Release 1 §9.1): site timezone valid, active, in
scope · code unique in scope · composition graph acyclic · usage/duration/buffer/eligibility rules
valid · availability calendar has an effective version · catalog offering + price context exist when
commercial booking is enabled · no impossible capacity, orphan unit, or foreign-tenant reference ·
permission + audit + publication event.

**Failures:** invalid timezone id · duplicate code · composition cycle · capacity exceeds physical ·
foreign-tenant `SiteId` (denied as not-found) · quota `Venue.MaxFacilities` / `MaxBookableResources`
reached.

**Permissions:** `facility-operations.create-venue-facility.manage` ·
`.configure-operational-resource.manage` · `.define-usage-type-rules.manage` ·
`.set-safety-capacity-policy.manage` · `.set-preparation-turnaround.manage` ·
`resource-scheduling-booking.register-schedulable-resource.manage` · `.define-availability.manage`

**Screens:** Venue & Site Setup · Facility Registry · Resource Builder · Availability Calendar Setup.

**Acceptance:** operator configures a multi-resource venue end to end; a partitioned pitch and a
named-unit pool are both expressible; `S18` branch scoping denies out-of-scope sites.

---

### JOURNEY 2 — Casual one-off booking (Slices B + C)

**Actor:** Booking Agent. **Trigger:** phone call or walk-in.

```text
search/create Party customer → choose booker + payer (may differ)
→ select resource + interval → availability (ADVISORY)
→ calculate quote → create hold (ATOMIC, expiry set)
→ confirm (RE-CHECK in transaction, price snapshot written)
→ invoice / deposit / manual payment → receipt → confirmation message
```

**States:** `Draft → Requested → Held → Confirmed` (D-01 T02, T03, T06).
Walk-in fast path: `Draft → Held → Confirmed` (T04), then immediate `CheckedIn` (T09).

**Commands:** `RequestBookingCommand` · `CalculateQuoteCommand` · `CreateHoldCommand` ·
`ConfirmReservationCommand` · `RecordManualPaymentCommand` · `IssueReceiptCommand`

**UC coverage:** UC-BKG-001..010, UC-FIN-001..003, UC-COM-001.

**Failures and operator recovery:**

| Failure | Response | Recovery shown |
|---|---|---|
| Interval unavailable | `conflict.resource-unavailable` + reason code | Alternatives and next free slots |
| Hold expired before confirm | `state.hold-expired` | Re-hold with one action |
| Unpriceable configuration | `validation.unpriceable` | Never silently zero — show why |
| Deposit required, unpaid | `state.confirmation-policy-unmet` | Record deposit inline |
| Duplicate submit | Idempotent replay of original result | No duplicate booking |
| Quota reached after quote | Hold already reserved the slot (**D-22**) — confirm proceeds | Nothing to recover; the hold is the entitlement boundary |
| No/expired quota reservation at confirm | `entitlement.quota-exceeded` | Explain the limit and the plan option |
| Permission or site scope revoked mid-session | `authorization.permission-changed` / `.resource-scope-denied` (**D-21**) | Hold stays valid to expiry; another authorized operator can complete it |

**Permissions:** `resource-scheduling-booking.request-booking.manage` · `.create-hold.manage` ·
`.confirm-reservation.manage` · `catalog-pricing.calculate-quote.view` ·
`finance.record-payment.manage` · `finance.issue-receipt.manage`

**Analytics:** `BookingQuoteCalculated`, `BookingHoldCreated`, `ReservationConfirmed`,
`PaymentRecorded` → hold-conversion rate, average booking value.

**Acceptance:** S01, S02, S15, S17. Release 1 target: a trained operator completes a standard one-off
booking in **≤ 90 seconds** excluding customer conversation.

---

### JOURNEY 3 — Shared, partitioned, named-unit and composite booking (Slice B)

**Actor:** Booking Agent.

Covers the integrity core: choose whole resource or a partition; consume shared capacity; allocate a
named unit; commit a composite set atomically; select from an alternative pool deterministically.

**Conflict explanation is a first-class UX requirement** — a rejection must state *which* dimension
failed (of the 11 in Facility §8.1) in operator language, and must never leak another customer's
booking details.

**Acceptance:** S04, S05, S06, S07, S08, S16.
**Hard bar (Facility §8.2):** 100 parallel requests for one exclusive slot produce **exactly one**
confirmed allocation. Written and compiled; live execution `DEFERRED ENVIRONMENT VALIDATION`.

---

### JOURNEY 4 — Recurring booking (Slice D)

```text
create series (rule + timezone + horizon)
→ preview occurrences AND conflicts before commit
→ resolve exceptions (skip / move / review / conflict case)
→ confirm rolling series
→ edit one occurrence | edit this-and-future | whole series
```

**Rules:** occurrences materialise only to a rolling horizon (8–16 weeks configurable) · occurrence
identity is immutable; changes create exception records · generation is **idempotent and resumable** ·
past occurrences are never rewritten · conflicts during generation produce visible exception records,
never silent skips · agreement expiry caps generation.

**Commands:** `CreateReservationSeriesCommand` · `GenerateOccurrencesCommand` ·
`ChangeOccurrenceCommand(scope: Single | ThisAndFuture | EntireSeries)` ·
`SuspendSeriesCommand` / `ResumeSeriesCommand`

**UC coverage:** UC-BKG-011..015, UC-BKG-019.
**Acceptance:** S03, S09, S19.

---

### JOURNEY 5 — Block-booking agreement (Slice D/E)

```text
choose organization customer → agreement terms + entitlement + rate
→ submit → approve (PendingApproval) → activate
→ generate/link reservation series → monitor utilization
→ amend (versioned, effective-dated) → renew | terminate
```

**Rule (Facility §11):** an agreement is a commercial contract, **not** a recurrence rule. It may
pre-exist a series and govern several series and resources.
**Rule:** an amendment never rewrites historical booking price or financial truth.

**States:** `Draft → UnderReview → Active → Suspended → Expired | Terminated | Renewed`.
**UC coverage:** UC-BKG-016..019. **Acceptance:** S03, S20.

---

### JOURNEY 6 — Day of operation (Slice E)

```text
Today / Check-In Desk → customer arrives → check in
→ complete | no-show | partially fulfilled
→ incident / damage recorded with evidence
→ financial balance visible (read-only projection)
→ notices sent · audit written
```

**Ownership (D-05):** Booking performs the occurrence transition to `CheckedIn`; Facility Operations
writes `CheckInRecord` (method, operator, device, timestamp, party count). One shared idempotency key
spans both steps (**D-26**).

**If evidence persistence lags** (Booking succeeded, record write failed): the operator sees the
check-in **succeed** — the customer is admitted — plus a pending-evidence indicator. They are never
asked to re-admit an admitted customer. Retry with the same key completes the record without
repeating the transition. If it stays missing past a grace period, `CheckInEvidenceMissing` raises a
work item, and the record can be completed from event data marked `ReconstructedFromEvent`.
**A valid physical check-in is never silently reversed** — reconciliation is forward-only.

**Rules:** early/late access applies a configured tolerance or a privileged override · overrun is
derived (`actualEnd > allocationEnd`), not a state · no-show requires a reason code and follows
Finance policy · **cancellation never issues a refund by itself** · check-in and completion cannot be
silently reversed — `NoShow → CheckedIn` correction requires
`resource-scheduling-booking.correct-attendance.manage`, a reason, and an event (**T16**).

**After check-in there is no ordinary cancel.** Normal outcomes are `Completed` or
`PartiallyFulfilled`. A genuine post-arrival cancellation (booked in error, wrong customer, safety
ejection) is **T17**, separately authorized with a mandatory reason — never the routine cancel path,
because that would let an operator erase a service that physically happened.

**UC coverage:** UC-BKG-024..027. **Acceptance:** S12, S13.

---

### JOURNEY 7 — Closure impact (Slice E)

Facility §16, ten steps:

```text
1 propose blackout/maintenance   2 compute impacted holds + occurrences
3 reject | warn | route to approval per policy
4 create impact case per affected customer/series/agreement
5 operator chooses: alternative resource | reschedule | skip | cancel | credit/refund | manual exception
6 scheduling changes commit atomically
7 finance consequences requested via events/contracts
8 communication sends notices
9 analytics updates lost capacity/revenue
10 closure and every resolution audited
```

**Invariant:** closing a resource creates or requests scheduling blackouts — it **never directly
rewrites reservations**.
**Permission:** `facility-operations.open-close-resource-operationally.manage`, plus
`override-closure` for a hard-block override.
**Acceptance:** S10.

---

### JOURNEY 8 — Operational reporting (Slice F)

Filter by site/resource/date → utilization · occupancy · revenue/receivable · cancellation/no-show ·
agreement performance → permission-aware export.

**Metrics (Facility §27, formulas verbatim):**

| Metric | Definition |
|---|---|
| Resource utilization % | Allocated usable time / available sellable time |
| Capacity utilization | Consumed shared capacity / effective capacity |
| Revenue by site/facility/resource | Finance-recognized or received projection, **clearly labelled** |
| Average booking value | Confirmed booking commercial snapshot average |
| Peak/off-peak demand | Reservations and capacity by local time band |
| Cancellation rate | Cancelled / eligible reservations by reason |
| No-show rate | No-show / confirmed eligible occurrences |
| Agreement utilization | Consumed entitlement / contracted entitlement |
| Outstanding receivables | Finance projection by aging bucket |
| Closure impact | Hours/bookings/revenue at risk and resolved |
| Hold conversion rate | Converted holds / created holds |
| Conflict rate | Failed conflict checks / booking attempts by class |

**Rules:** "bookable hours" uses effective availability, never `24 × days`. Projection lag is visible;
data is never presented as real-time without evidence. Export is permission-gated and audited.
**UC coverage:** UC-ANA-001..003.

---

## 5. Screens

15 screens (Facility §25). Scope for all: tenant + authorized site/branch/resource.

| # | Screen | Primary user | Slice |
|---|---|---|---|
| 1 | Facility Command Center | Owner/Manager | F |
| 2 | Venue & Site Setup | Admin/Manager | A |
| 3 | Facility Registry | Manager | A |
| 4 | Resource Builder | Manager | A |
| 5 | Availability Calendar Setup | Booking Manager | B |
| 6 | Operations Calendar | Booking Agent | B |
| 7 | New Booking Workspace | Booking Agent | B→C |
| 8 | Reservation Detail | Agent/Manager | C |
| 9 | Series Manager | Booking Manager | D |
| 10 | Agreements Center | Commercial Manager | D |
| 11 | Check-In Desk | Reception | E |
| 12 | Maintenance & Closures | Operations | E |
| 13 | Pricing & Price Books | Commercial/Finance | C |
| 14 | Payments & Receivables | Finance | C |
| 15 | Reports & Exports | Owner/Admin | F |

**Every screen must implement all eight states:** loading · empty · partial permissions ·
validation error · **conflict** · stale data · provider degraded · success.

### 5.1 Screens that are not CRUD

| Screen | Why it needs a bespoke experience |
|---|---|
| Resource Builder | Composition tree, capacity model switching, dependency graph |
| Operations Calendar | Resource-lane timeline, day/week, drag interactions, closure overlays |
| New Booking Workspace | Guided multi-step: customer → availability → quote → hold → payment → confirm, with a live hold countdown |
| Reservation Detail | Timeline + allocations + price breakdown + financial projection + messages + history |
| Series Manager | Occurrence grid with conflict preview and three edit scopes |
| Check-In Desk | High-density today view optimised for speed |
| Maintenance & Closures | Impact preview and a resolution queue |

**No scheduler primitive exists in the codebase** — the resource/time grid is a Wave 2B build on
`@core/ui` and `--nx-*` tokens.

---

## 6. Design constraints

Operational UI is **neutral-first, brand-supported**: neutral canvas and surfaces, clear elevation
and border hierarchy, violet accent reserved for primary action / selection / focus, blue-cyan for
controlled informational meaning, semantic status colours only for real meaning, deliberate
operator-grade density.

**Banned:** purple tint on every surface · lavender-washed light mode · gradients or glow on routine
operational cards · rainbow icon tiles · decorative heroes inside daily operations · neon treatment ·
generic admin-template look · dashboards that are just disconnected cards · hard-coded colours
bypassing tokens.

Enforced mechanically by the existing ESLint design bar: raw Tailwind palette colours, `shadow-{sm..2xl}`,
`rounded-[`, `z-[`, `duration-(300|500|700|1000)`, `transition-all`, and physical-direction utilities
are all flagged. Hover is colour + hairline only — nothing lifts.

**Status must never be carried by colour alone** — always colour + icon or text.

---

## 7. Accessibility, EN/AR, and RTL

Mandatory **from the first slice**, never deferred to a cleanup pass.

Every slice ships: EN + AR locale keys with parity · LTR and RTL layouts · semantic HTML · keyboard
operation · visible focus · screen-reader naming · error association · form labels · reduced motion ·
contrast · responsive behaviour · zoom/reflow · table and calendar accessibility · non-colour status
indicators · logical CSS properties · mixed Arabic/English/numeric review.

**RTL review must cover:** resource tree · calendar controls · timeline direction · date pickers ·
drawers · breadcrumbs · filters · tables · history · price breakdown · phone/email/code display ·
directional icons · charts.

**Deliberate directional decisions to record:**

| Element | Decision |
|---|---|
| Calendar time axis | Time flows **left→right in LTR and right→left in RTL**; day columns mirror |
| Resource lanes (vertical list) | Mirror normally |
| Booking timeline (chronological history) | **Does not mirror** — chronological comprehension is preserved; documented and consistent |
| Switch controls | **LTR-pinned** — ON is physically right in Arabic too, per existing project convention |
| Numerals | Locale-appropriate; currency always with explicit ISO code |

Locale parity is **not** RTL proof — visual RTL verification is a separate gate.

---

## 8. Open product decisions blocking journey completeness

20 of the 35 edge cases in Facility §33 have **no resolution in any source**. Two have since been
decided; the rest block truthful closure of the slices named and are carried in the Risk Register.

### Resolved (2026-07-27)

| Edge case | Decision |
|---|---|
| **EC-023** operator loses permission mid-session | **D-21** — re-evaluate authorization and site scope from trusted server context at command execution, before commit. Fail the confirmation, create nothing, consume no permanent allocation, keep the hold to its normal expiry, audit the denial without leaking resource or customer data |
| **EC-027** quota reached after quote, before confirm | **D-22** — reservation-based quota. A quote reserves nothing; `CreateHold` atomically reserves capacity **and** one quota slot; expiry/release returns it; a valid hold is honoured by confirm; confirm converts rather than re-counts; idempotent retries reserve at most one slot |

### Still open — blocking

| Edge case | Blocks | Question |
|---|---|---|
| EC-003 leap-day recurrence | D | Feb-29 rule in non-leap years: skip, or move to Feb-28? |
| EC-015 customer merge with open invoices | C/E | Merge behaviour for open receivables |
| EC-021 wrong-currency manual payment | C | Reject, or record with explicit conversion? |
| EC-022 refund exceeds captured amount | E | Hard reject, or approved-exception path? |
| EC-033 deposit applied across several reservations | C | Allocation policy |
| EC-034 credit used then booking cancelled | E | Credit restoration policy |
| EC-035 maintenance shortened after rebooking | E | Auto-restore, or leave rebooked? |

**Recommendation:** answer the remaining seven before Slices C and E close. Each becomes a Decision
Register entry. **A slice must not be declared complete while an edge case it owns is unresolved.**
