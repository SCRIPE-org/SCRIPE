# SCRIPE Product Stories and Use Cases — Current Reference

> **Document role:** Human-centered product-story, jobs-to-be-done, journey, and acceptance reference.  
> **Purpose:** Translate the architecture and release blueprints into real operational stories.

---

# 1. Cross-Product Story

A sports club owns two football pitches, a swimming pool, and a multi-sport academy.

The club uses:

- SCRIPE Venue to operate resources and bookings;
- SCRIPE Academy to run athletes, guardians, programs, groups, sessions, attendance, and fees;
- SCRIPE Football Intelligence for football evaluations and position development.

The same tenant activates multiple capability packs. The platform does not duplicate customers, staff, athletes, sites, invoices, or reservations.

---

# 2. SCRIPE Venue Stories

## V01 — Casual phone booking

**Actor:** Receptionist  
**Situation:** A customer calls to reserve a football pitch.

**Journey:**

1. Search for the customer by phone.
2. Reuse the Party or create a new individual Party.
3. Select site, usage, date, time, duration, and participant count.
4. See compatible resources and availability.
5. Generate an explainable quote.
6. Create a temporary hold.
7. Record cash, transfer, deposit, or unpaid receivable.
8. Confirm the reservation.
9. Send confirmation.
10. View the reservation on the operations calendar.

**Critical acceptance:**

- no login required for the customer;
- no conflicting allocation can commit;
- repeated submission does not duplicate booking or payment;
- quote snapshot remains explainable;
- communication failure does not roll back the confirmed booking.

---

## V02 — Walk-in immediate use

**Actor:** Front desk  
**Goal:** Book and check in a customer for an available resource now.

**Acceptance:**

- availability is revalidated at commit;
- payment and check-in remain separate states;
- resource scope and permission are enforced;
- actual use and completion are recorded.

---

## V03 — Partitioned football pitch

**Actor:** Booking operator  
**Situation:** One 11-a-side pitch can be sold as two halves.

**Acceptance:**

- two compatible half-pitch bookings may coexist;
- a whole-pitch booking conflicts with either half;
- whole/half race is resolved atomically;
- composition changes do not corrupt future allocations.

---

## V04 — Shared-capacity pool

**Actor:** Venue manager  
**Situation:** Multiple groups use a pool without exceeding effective capacity.

**Acceptance:**

- allocation quantity is tracked;
- safety and usage policies constrain capacity;
- parallel bookings never exceed capacity;
- closures and maintenance override ordinary availability.

---

## V05 — Weekly academy agreement

**Actor:** Venue manager  
**Situation:** An external academy books a weekly slot for a season.

**Journey:**

1. Create/reuse organization Party.
2. Identify representatives, booker, and payer.
3. Create agreement term, resource eligibility, cadence, cancellation rules, and rate.
4. Approve the agreement where required.
5. Generate reservation series through a rolling horizon.
6. Invoice according to billing cadence.
7. Handle exceptions without rewriting history.

---

## V06 — Resource closure

**Actor:** Operations manager  
**Situation:** A pitch requires maintenance.

**Acceptance:**

- affected holds and occurrences are listed;
- operator chooses reschedule, alternative resource, skip, cancel, or credit/refund;
- scheduling and finance consequences remain separate;
- every resolution is auditable.

---

## V07 — Cancellation with financial consequence

**Actor:** Booking operator / finance operator

**Acceptance:**

- allocation is released according to policy;
- cancellation fee, credit, or refund is requested through Finance;
- refund failure does not silently restore the reservation;
- communication reflects the final state.

---

# 3. SCRIPE Academy Stories

## A01 — Child athlete with guardian and payer

**Actor:** Academy administrator

**Journey:**

1. Create/reuse child Party.
2. Create AthleteProfile.
3. Create/reuse guardian Party.
4. Add guardian relationship.
5. Assign payer responsibility.
6. Enroll athlete in a ProgramOffering.
7. Generate invoice through Finance.
8. Place athlete into a TrainingGroup.

**Critical acceptance:**

- child, guardian, payer, and login are not conflated;
- siblings can share one guardian;
- payer may differ from guardian;
- no duplicate person is created for another sport.

---

## A02 — Adult self-paying athlete

The same Party may act as athlete, customer, booker, and payer through explicit roles.

No guardian is required.

---

## A03 — One athlete, multiple sports

An athlete enrolls in football and swimming.

**Acceptance:**

- one Party;
- one AthleteProfile;
- separate sport participations;
- separate enrollments and groups;
- football fields remain outside generic athlete records.

---

## A04 — Capacity-limited enrollment

**Acceptance:**

- offering and group capacities are both checked;
- authorized override requires reason and audit;
- payment success alone does not activate enrollment;
- eligibility and policy remain explicit.

---

## A05 — Transfer between groups

The enrollment remains the same while dated group membership changes.

History is preserved.

---

## A06 — Session at owned resource

1. Academy creates or references an internal ReservationOccurrence.
2. TrainingSession references the occurrence.
3. Session content, roster, attendance, and notes remain Academy/Sports truth.
4. Reservation remains Booking truth.

Cancellation orchestration is explicit and failure-aware.

---

## A07 — Session at external venue

The Academy stores:

- external venue;
- external resource;
- reservation reference;
- verification/freshness;
- guarantee level.

SCRIPE does not claim live conflict prevention for a non-SCRIPE venue.

---

## A08 — Bulk attendance

**Actor:** Coach

**Experience:**

- open assigned session;
- default roster to Present or Unmarked according to policy;
- mark exceptions quickly;
- add reason;
- save idempotently;
- expose conflicts rather than silently overwriting.

---

## A09 — Overdue installment

Finance owns the debt. Academy owns enrollment policy.

The system may:

- show receivable status;
- send a notice;
- create a task;
- request pause or restriction under configured policy.

It must not mark an invoice paid by changing enrollment state.

---

# 4. Football Intelligence Stories

## F01 — Quick session observation

**Actor:** Coach

1. Open today’s session in Flutter.
2. View assigned roster.
3. Place players in pitch context.
4. Capture quick observations.
5. Work offline.
6. Sync idempotently.
7. Resolve rejected or conflicted items.

---

## F02 — Detailed evaluation

**Acceptance:**

- published template version is immutable;
- metrics record scale, evaluator, time, and context;
- submitted evidence changes only through audited correction;
- sensitive notes are permission-aware.

---

## F03 — Position Trial

**Actor:** Coach and head coach

**Journey:**

1. Start a trial for a candidate position.
2. Define evidence requirements.
3. Gather evidence across sessions and contexts.
4. Produce immutable fit snapshot.
5. Display score, completeness, confidence, reasons, and caveats.
6. Head coach approves, extends, rejects, or selects an alternative.
7. Save rationale and audit.

The score supports human judgment; it does not replace it.

---

## F04 — Fixed-position development

After an approved position:

- create immutable baseline;
- create goals and actions;
- assign development work;
- schedule reviews;
- compare trends to the correct baseline version;
- preserve alternative-position evidence.

---

## F05 — Permission revoked before sync

A coach captures offline data, then loses permission before reconnecting.

**Acceptance:**

- server rechecks current authorization;
- unauthorized items are rejected;
- local queue shows recoverable explanation;
- no silent data loss;
- security event is auditable.

---

# 5. Cross-Module Stories

## X01 — Booking confirmation, invoice, and communication

```text
Booking confirms reservation
→ requests Finance invoice/payment behavior
→ emits outbox event
→ Communication sends confirmation
→ Analytics updates projection
```

No module writes directly into another module’s tables.

---

## X02 — Party merge

A duplicate Party is reviewed and merged.

The process preserves:

- relationships;
- bookings;
- invoices;
- athlete profile;
- guardian role;
- historical IDs;
- audit and reversal policy.

---

## X03 — Capability pack disabled

When a pack is disabled:

- new privileged actions stop;
- existing business data remains safe;
- export/renewal/grace policy is explicit;
- data is not silently deleted;
- menus and routes reflect entitlement state.

---

# 6. Experience Stories

## Operator workspace

The user sees work organized by job:

- today;
- calendars;
- queues;
- alerts;
- customers/athletes;
- money;
- reports;
- configuration.

The user does not navigate a database-table catalog.

## Arabic experience

- RTL composition;
- correct icon direction;
- localized date/time and money;
- semantic translation;
- stable numeric and sports notation;
- no clipped labels;
- no mirrored pitch semantics unless explicitly correct.

## Failure experience

Every critical operation must explain:

- what failed;
- whether anything was committed;
- whether retry is safe;
- what the user can do next;
- who can approve or resolve the issue.

---

# 7. Story Acceptance Template

Every product story should define:

```text
Actor
Business outcome
Preconditions
Permissions and scope
Feature/quota policy
Happy path
Validation failures
Concurrency/retry behavior
Cross-tenant behavior
Audit/events
EN/AR/RTL experience
Recovery
Automated tests
Manual acceptance
```
