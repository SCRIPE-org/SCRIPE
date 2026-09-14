# Venue — Decision Record: Quota Counter Semantics and Integrity (VEN-01 / VEN-11)

> **Type:** Decision record. Recorded before implementation, per the user's instruction of
> 2026-08-27.
> **Scope:** `QuotaCounter` and every path that reads or mutates it —
> `src/Modules/Entitlements`, `src/Core/Core.Application/Abstractions/IQuotaCounterService.cs`,
> `src/Core/Core.Infrastructure/Features/NoOpQuotaCounterService.cs`, and the two consumer
> modules (`ResourceSchedulingBooking`, `Identity`).
> **Verified against:** `SCRIPE-Backend`, branch `Venue`, at the VEN-05 close. Every claim below
> carries a file:line citation confirmed by direct read.
> **Status:** Semantics APPROVED. VEN-01A APPROVED for implementation. Everything else DEFERRED.

---

## 1. Business semantics (APPROVED)

`Venue.MaxReservationsPerMonth` is a **monthly confirmed-reservation quota**. The three counter
columns carry these meanings and no others:

| Column | Meaning |
|---|---|
| `Used` | Confirmed reservations in the current billing period |
| `Reserved` | Temporary active holds (in-flight, not yet confirmed) |
| `Max` | Monthly entitlement limit for the tenant. `-1` = unlimited |

This resolves the ambiguity raised by the VEN-01/VEN-11 discovery pass: the feature *name* implies
a monthly count, while the wiring as shipped implements concurrent-hold counting. The name governs.
The seeded values corroborate it — `EditionSeeder.cs:1349` sets `500` for a paid edition, which is
a monthly allowance, not a concurrency ceiling.

**Consequence, recorded now so it is not rediscovered later:** a monthly quota requires a period
reset of `Used`, and none exists. That job is **VEN-11B**, not VEN-01A. Until it ships, `Used`
accumulates without bound. This is a known, accepted gap for the duration of VEN-01A, not an
oversight.

---

## 2. Findings this record is a response to

Established by direct read during the VEN-01/VEN-11 discovery pass. Severities are this record's
assessment.

| # | Finding | Evidence | Severity |
|---|---|---|---|
| F1 | Booking quota is **entirely unenforced**. `Venue.MaxReservationsPerMonth` is seeded as a feature but is absent from `QuotaFeatureMap`, so no counter row is ever created for it; `TryReserveSlotAsync` finds `null` and returns `true` | `QuotaCounterProvisioner.cs:25-31` vs `EditionSeeder.cs:1125,1349,1637`; `QuotaCounterRepository.cs:84-88` | P0 |
| F2 | Provisioning never runs on subscription assignment — the only `ProvisionAsync` call site is the expired→fallback downgrade branch | `SubscriptionReconciliationJob.cs:334` (sole caller) | P0 |
| F3 | `UpsertAsync` overwrites `Used`/`Reserved` with the provisioner's zeros, wiping live usage exactly when a limit is being reduced | `QuotaCounterRepository.cs:187-199`; `QuotaCounterProvisioner.cs:85-86,95` | P0 |
| F4 | **No concurrency control on any mutation.** All five are read → mutate in memory → `SaveChanges` writing an *absolute* value. No concurrency token, no atomic SQL. The class comment claiming "atomic SQL updates … to prevent race conditions" is false | `QuotaCounterRepository.cs:10-12,79-124`; `QuotaCounterConfiguration.cs` (no `IsRowVersion`/`IsConcurrencyToken`) | P0 |
| F5 | `TryReserveSlotAsync` **fails open** — returns `true` from its catch, so any transient fault silently disables enforcement | `QuotaCounterService.cs:58-62` | P1 |
| F6 | `ReconcileFromSourceAsync` has zero callers; there is no drift correction anywhere | `QuotaCounterRepository.cs:206` | P1 |
| F7 | `ConfirmReservationAsync` has zero callers; the reserve/confirm loop is open | `QuotaCounterRepository.cs:126` | P1 |
| F8 | No period reset for `Used` despite "PerMonth" semantics (`ApiKeyQuotaResetJob` is an unrelated Redis/`ApiKey` mechanism) | absence; `ApiKeyQuotaResetJob.cs:11,30-32` | P1 |
| F9 | Pooled quota is display-only — `GetPoolStatusAsync` feeds a status DTO and is never a gate | `TenantQuotaService.cs:363-378` | P2 |
| F10 | No idempotency on quota operations; a retried `CreateHold` reserves a second slot | `IQuotaCounterService.cs` (no key parameter) | P2 |

**Why F4 is P0 rather than theoretical.** Two concurrent reserves at `Used + Reserved = Max - 1`
both read the row, both observe room, both compute the same `Reserved + 1`, and both write it. The
result is a quota overrun *and* a lost update. This is the same defect class VEN-05 closed for
reservation status, and the same fix applies — the module already has the pattern in
`ReservationRepository.TryTransitionStatusAsync`.

**Why Identity is not currently breached by F1-F4.** `TenantQuotaService` enforces per-tenant
Identity limits with live `COUNT(*)` against `IFeatureChecker`, not against `QuotaCounter`
(`TenantQuotaService.cs:12-25`). The counter table is a denormalized cache for pool *display*.
Counter drift therefore corrupts reporting and pooled figures, not Identity's own enforcement.
Booking (F1) has no such second line of defence.

---

## 3. Decisions

### D-Q1 — Counter semantics (APPROVED)
As stated in §1. `Used` = confirmed-in-period, `Reserved` = active holds, `Max` = monthly limit.

### D-Q2 — All counter mutations become atomic (APPROVED, VEN-01A)
Every mutation moves from read-modify-save to a single guarded `ExecuteUpdateAsync` that expresses
the change as a **delta with a predicate**, never an absolute value computed in application memory.
Reserve succeeds only when `Used + Reserved < Max`, evaluated **inside the WHERE clause**; the
rows-affected count is the accept/reject signal.

Rejected alternative: adding an `IsConcurrencyToken` and retrying on
`DbUpdateConcurrencyException`. It converts a lost update into a retry storm under exactly the
contention it is meant to handle, and this module has already chosen guarded-`ExecuteUpdate` as its
concurrency idiom (D-24, `ResourceCapacityBucket`). One idiom per codebase.

### D-Q3 — Fail closed (APPROVED, VEN-01A)
`TryReserveSlotAsync` returns `false` when the counter subsystem errors. A quota fence that opens
under load is not a fence. This aligns with D-25's fail-closed reader posture.

**Accepted consequence:** an Entitlements outage blocks booking creation rather than silently
granting unlimited bookings. That is the correct trade for a commercial limit, and it is a
deliberate behavior change from the shipped fail-open code.

`GetPoolStatusAsync` keeps returning `null` on error — it is display-only (F9) and has no fence
to hold.

### D-Q4 — Provisioning is separated from usage (APPROVED, VEN-01A)
Provisioning updates **limits only** (`Max`, `PoolRootTenantId`, `PoolMax`). It must be incapable
of writing `Used` or `Reserved`. The single `UpsertAsync` that conflates the two is split so the
conflation cannot be reintroduced by a caller passing a zeroed entity.

### D-Q5 — Database invariants (APPROVED, VEN-01A)
`CHECK (Used >= 0 AND Reserved >= 0)` on `QuotaCounter`, across all three providers. The
application-level `Math.Max(0, …)` floors stay as defence in depth, but they mask underflow rather
than preventing it; the constraint is what makes a negative counter unrepresentable.

### D-Q6 — Scope fence for VEN-01A (APPROVED)
VEN-01A makes the counter **correct under concurrency**. It does not make quota **enforced** —
that needs provisioning wiring (F1/F2), which is VEN-01B. Shipping VEN-01A alone changes no
observable booking behavior, because no counter row exists for the booking resource type. This is
understood and intended: correctness of the primitive precedes turning the fence on.

Explicitly **out of scope**, deferred with their finding numbers:
subscription provisioning wiring (F1, F2 → VEN-01B) · confirm flow (F7 → VEN-11A) ·
monthly reset (F8 → VEN-11B) · reconciliation job (F6 → VEN-11B) · pooled enforcement (F9) ·
idempotency (F10).

---

## 4. Consequences

- `IQuotaCounterRepository.UpsertAsync` is replaced by a limits-only operation; `QuotaCounter`
  gains no new columns.
- `NoOpQuotaCounterService` keeps returning `true` from `TryReserveSlotAsync` — "Entitlements not
  deployed" means no quota regime, which is distinct from "quota subsystem failed" (D-Q3). The two
  must not be collapsed.
- A migration adds the D-Q5 constraints for PostgreSql, SqlServer, and Oracle.
- The false "atomic SQL updates" class comment (F4) is corrected to describe what the code does.

---

## 5. Change log

| Date | Change |
|---|---|
| 2026-08-27 | Record created. D-Q1..D-Q6 recorded as APPROVED from the user's 2026-08-27 instruction. Findings F1-F10 established by direct read at the VEN-05 close. VEN-01A opened for implementation; VEN-01B, VEN-11A, VEN-11B deferred with explicit finding traceability. |
