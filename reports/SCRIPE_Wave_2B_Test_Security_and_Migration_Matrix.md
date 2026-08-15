# SCRIPE Wave 2B — Test, Security, and Migration Matrix

> **Status:** Stage-2 planning artifact.
> **Created:** 2026-07-27
> **Environment:** Docker unavailable by approved decision **D-06**. Live SQL Server, PostgreSQL,
> Oracle, Docker, and Testcontainers execution is recorded as `DEFERRED ENVIRONMENT VALIDATION`,
> never as PASS.

---

## 1. Runnable vs deferred — the honest split

VERIFIED this session: only `SCRIPE-Backend/tests/API.IntegrationTests` references Testcontainers
(`Testcontainers.PostgreSql 3.10.0`). The other 18 test projects are Docker-free.
`TestWebApplicationFactory.cs:21` builds a `PostgreSqlBuilder` container, and
`Persistence/TenantQueryFilterTests.cs:240` uses `.UseNpgsql(Factory.ConnectionString)`.

| Lane | Location | Status |
|---|---|---|
| **Runnable now** | `{Module}.Application.Tests`, `Core.Application.Tests`, `Core.Domain.Tests`, frontend vitest, CLI vitest | Executes every slice |
| **Written, compiled, not executed** | `API.IntegrationTests` — all persistence, tenant-isolation, race, and provider tests | `DEFERRED ENVIRONMENT VALIDATION` |

**Design consequence (D-08):** the conflict engine's decision logic is a **pure function** so the
integrity core is provable in the runnable lane. Persistence supplies inputs and enforces atomicity;
it does not hold the logic. Without this, Wave 2B's central guarantee would be entirely unverifiable
in this environment.

---

## 2. Test categories per slice

Test id convention follows the blueprint: `T-{module}-{capability}-{U|I|S|C|E}` where
U = unit · I = integration · S = security · C = concurrency/idempotency · E = experience (EN/AR, RTL,
a11y, states).

| Category | Slice 0 | A | B | C | D | E | F |
|---|---|---|---|---|---|---|---|
| Domain invariants (U) | ● | ● | ● | ● | ● | ● | ● |
| State transitions (U) | | ● | ● | ● | ● | ● | |
| Validation (U) | ● | ● | ● | ● | ● | ● | |
| Permissions (S) | | ● | ● | ● | ● | ● | ● |
| Feature gates (S) | ● | ● | ● | ● | ● | ● | ● |
| Quotas (S) | | ● | ● | ● | | | |
| Tenant isolation (S) | | ● | ● | ● | ● | ● | ● |
| Object-level authorization (S) | | ● | ● | ● | ● | ● | ● |
| Idempotency (C) | ● | | ● | ● | ● | ● | |
| Concurrency (C) | ● | | ● | ● | ● | | |
| Capacity conflict (U + C) | | | ● | | ● | | |
| Recurrence (U) | | | | | ● | | |
| Pricing + snapshot immutability (U) | | | | ● | ● | | |
| Finance separation (U + I) | | | | ● | | ● | |
| Events / outbox (I) | | ● | ● | ● | ● | ● | ● |
| Analytics projections (I) | | | | | | | ● |
| API contracts (I) | | ● | ● | ● | ● | ● | ● |
| Frontend ViewModel + component | | ● | ● | ● | ● | ● | ● |
| Routes / menus / permissions parity | | ● | ● | ● | ● | ● | ● |
| Locale parity (E) | | ● | ● | ● | ● | ● | ● |
| RTL (E) | | ● | ● | ● | ● | ● | ● |
| Accessibility (E) | | ● | ● | ● | ● | ● | ● |
| Migration compilation | | ● | ● | ● | ● | ● | |
| Architecture boundaries | ● | ● | ● | ● | ● | ● | ● |
| Generator output (CLI) | ● | | | | | | |

**Prohibited:** tests asserting `true`; mocking the behaviour under test; fakes anywhere except real
provider or module boundaries.

---

## 3. Conflict-engine test matrix (the integrity core)

| # | Scenario | Class | Lane |
|---|---|---|---|
| 1 | Exclusive overlap rejected | U | Runnable |
| 2 | Touching intervals `[09:00,10:00)` + `[10:00,11:00)` do **not** conflict | U | Runnable |
| 3 | Shared capacity: `sum + requested <= effective` boundary, at and over | U | Runnable |
| 4 | Whole blocks all partitions | U | Runnable |
| 5 | Partition blocks the whole | U | Runnable |
| 6 | Two compatible partitions coexist | U | Runnable |
| 7 | Named unit double-allocation rejected; sibling unit allowed | U | Runnable |
| 8 | Composite dependency: all-or-none rollback | U | Runnable |
| 9 | Alternative pool: deterministic, auditable selection | U | Runnable |
| 10 | Buffer expansion creates a conflict that raw intervals would miss | U | Runnable |
| 11 | Blackout with `HardBlock` cannot be overridden by an opening exception | U | Runnable |
| 12 | Availability precedence order (calendar → exception → blackout → maintenance) | U | Runnable |
| 13 | Effective capacity returns the **limiting factor**, not just a number | U | Runnable |
| 14 | Conflict result names the failing dimension (1 of 11) | U | Runnable |
| 15 | Idempotent retry returns the original result, writes nothing | I | Runnable |
| 16 | Deterministic lock order stable across input permutations | U | Runnable |
| 17 | Bucket decomposition: `[09:15,10:45)` → 09:00/09:30/10:00/10:30 | U | Runnable |
| 18 | Overlap correctness uses exact intervals, not bucket equality | U | Runnable |
| 19 | Retry limit: 3 attempts then `conflict.row-version`, retry-safe flag set | U | Runnable |
| 20 | Stale version returns current version + remediation guidance | U | Runnable |
| 21 | **100 parallel requests → exactly one confirmed** | C | **DEFERRED** |
| 22 | Parallel shared-capacity requests never exceed capacity | C | **DEFERRED** |
| 23 | Shared-capacity last slot: version race, loser correctly rejected | C | **DEFERRED** |
| 24 | Whole vs half-pitch race via shared ancestor bucket | C | **DEFERRED** |
| 25 | Hold expiry vs confirm race: CAS guard prevents releasing a confirmed allocation | C | **DEFERRED** |
| 26 | Cancel vs check-in race preserves one canonical allocation set | C | **DEFERRED** |
| 27 | Reschedule races another booking for the target slot | C | **DEFERRED** |
| 28 | Multiple app instances behave identically | C | **DEFERRED** |

Tests 21–28 are **written and compiled** in `API.IntegrationTests` and reported as
`DEFERRED ENVIRONMENT VALIDATION`. They remain a required pilot gate.

### 3.1 Quota reservation tests (D-22)

| # | Scenario | Class | Lane |
|---|---|---|---|
| Q1 | A quote reserves **no** quota slot | U | Runnable |
| Q2 | `CreateHold` reserves capacity **and** one quota slot atomically; either both or neither | I | Runnable |
| Q3 | Hold expiry releases the quota slot | I | Runnable |
| Q4 | Hold release returns the quota slot | I | Runnable |
| Q5 | A valid unexpired hold is honoured by `Confirm` even when the tenant is now at cap | I | Runnable |
| Q6 | `Confirm` converts, never re-counts (quota consumed exactly once) | I | Runnable |
| Q7 | Confirm with no/expired/released reservation → `entitlement.quota-exceeded` | I | Runnable |
| Q8 | Idempotent retry of `CreateHold` reserves at most one slot | I | Runnable |

### 3.2 Mid-session authorization tests (D-21)

| # | Scenario | Class | Lane |
|---|---|---|---|
| A1 | Permission revoked between hold and confirm → confirm fails, typed error | S | Runnable |
| A2 | Site scope removed between hold and confirm → confirm fails, typed error | S | Runnable |
| A3 | After A1/A2: reservation **not** created, allocation **not** consumed | S | Runnable |
| A4 | After A1/A2: the hold survives to its normal expiry | S | Runnable |
| A5 | Denied attempt audited without resource/customer detail | S | Runnable |
| A6 | Cached page-load permissions are never used at the write boundary | S | Runnable |

---

## 4. Security matrix

### 4.1 Trust rules

Never trust: request-supplied `TenantId` · route-supplied `TenantId` without authorization ·
entity-loaded `TenantId` as sole authorization · UI-hidden actions · client-calculated price ·
client-calculated availability · client-calculated permission · client-calculated conflict ·
client-asserted payment success.

Tenant context comes from `ICurrentUser.EffectiveTenantId` at the trusted write boundary.

### 4.2 Required negative tests per slice

| Test | Slices | Lane |
|---|---|---|
| Cross-tenant read denied | A–F | DEFERRED (persistence) |
| Cross-tenant update denied | A–F | DEFERRED |
| Cross-tenant delete denied | A–F | DEFERRED |
| Cross-tenant resource allocation denied | B | DEFERRED |
| Foreign-tenant `SiteId` / `PartyId` / price book / invoice reference denied | A–C | Runnable (contract-level) |
| Missing tenant context rejected | A–F | Runnable |
| Insufficient site/branch scope rejected | A–F | Runnable |
| Disabled feature rejected | A–F | Runnable |
| Exceeded quota rejected | A–C | Runnable |
| Duplicate idempotency key returns original | B–E | Runnable |
| Stale concurrency token rejected | B | Runnable + DEFERRED |
| Sensitive capability without permission rejected | B–E | Runnable |

**Enumeration safety:** absent and foreign resources return the **same** response. Precedent already
in code — `UploadChunkCommand.cs:70-74` returns an identical `SessionNotFound()` for both, with the
reason stated in a comment.

### 4.3 Sensitive capabilities

Independent authorization, reason code, and enhanced audit required for: `override-conflict` ·
`override-price` · `approve-refund` · `override-closure` · `correct-attendance` · `view-commercials`.

An override may never violate a **hard physical safety constraint** (Facility §10.8).

### 4.4 Data protection

Customer contact data is field-masked by permission · exports are permission-gated and audited ·
payment secrets never touch booking records · logs redact financial detail, credentials, and
contact data · error messages never reveal out-of-scope resources or another customer's booking ·
retention distinguishes customer profile, booking history, financial records, communication logs,
and incidents.

### 4.5 Background-job tenant hazard — mandatory guard

Wave 2A found (RECOVERED): background jobs run in a bare `IServiceProvider.CreateScope()` with no
`HttpContext`, so `CurrentTenantId` resolves to `null` and the global filter degrades to
`TenantId == null` — silently, no exception, no log. This caused real data loss in Plugins and a
payout defect in Marketplace.

Wave 2B's hold-expiry job and occurrence-generation job run in exactly this context.

**Rule:** every Wave 2B background job uses explicit `IgnoreQueryFilters()` with an explicit tenant
loop, plus compare-and-swap on status so a stale job cannot mutate a state that has since advanced.
A test asserts the expiry job cannot release a `Confirmed` allocation.

---

## 5. Migration matrix

### 5.1 Per-slice migrations

| Slice | Module | Migration | Tables |
|---|---|---|---|
| 0 | — | **none** | Core abstractions only |
| A | FacilityOperations | `AddFacilityOperationsFoundation` | VenueProfile, Facility, FacilityResourceProfile, UsageType, ResourceOperatingPolicy, Amenity |
| A | ResourceSchedulingBooking | `AddSchedulableResourceFoundation` | SchedulableResource, ResourceDependency, NamedResourceUnit, CapacityPolicy |
| B | ResourceSchedulingBooking | `AddAvailabilityAndBookingCore` | AvailabilityCalendar, AvailabilityWindow, AvailabilityException, Blackout, MaintenanceBlock, BookingRequest, BookingHold, Reservation, ReservationOccurrence, ResourceAllocation, **ResourceCapacityBucket**, CapacityLedgerEntry, BookingStatusHistory, ConflictCase, BookingIdempotencyRecord |
| C | CatalogPricing | `AddCatalogPricingSlice` | CatalogItem, Offering, PriceBook, PriceBookVersion, PriceEntry, PricingRule, CustomerAgreementRate, DiscountRule, TaxCategory, PriceQuote, PriceQuoteLine, PriceSnapshot, CancellationPolicy |
| C | Finance | `AddFinanceCustomerSlice` | CustomerInvoice, InvoiceLine, Receivable, Payment, PaymentAllocation, Receipt, Deposit, Refund, CreditNote, ReconciliationItem |
| D | ResourceSchedulingBooking | `AddRecurrenceAndSeries` | ReservationSeries, SeriesException, OccurrenceGenerationRun |
| D | FacilityOperations | `AddBookingAgreements` | BookingAgreement, AgreementResourceEntitlement, AgreementAmendment |
| E | FacilityOperations | `AddCheckInAndIncidents` | CheckInRecord, FacilityIncident, ExternalFacilityReference |
| F | Analytics | `AddFacilityProjections` | projection tables |

All generated for **SqlServer, PostgreSql, Oracle** via
`scripe db add-migration <Name> -m <Module>` (defaults to all three providers).

### 5.2 Migration rules

Per `AGENTS.md` §23 and Release 1 §16:

- Every tenant-owned table carries `TenantId` and includes it in unique indexes.
- `HasIndex(e => e.TenantId)` on every tenant-owned table (Wave 2A carryover CO-01's defect class).
- **No cross-module foreign keys.** Cross-module ids are indexed, never FK-constrained.
- No provider-specific domain behaviour; exclusion constraints are defense-in-depth only.
- Generated SQL is **inspected**, not trusted.
- Rollback or forward-fix documented per migration.
- **A clean reset is not proof of upgrade safety.**

### 5.3 Provider verification status

| Check | Status |
|---|---|
| Migration compiles for all three providers | Runnable — required every slice |
| Model configuration validity (no live DB) | Runnable |
| Static parity across the three provider folders | Runnable |
| Clean database creation | **DEFERRED ENVIRONMENT VALIDATION** |
| Upgrade from the Wave-2A baseline | **DEFERRED ENVIRONMENT VALIDATION** |
| Representative-volume behaviour | **DEFERRED ENVIRONMENT VALIDATION** |
| Rollback execution | **DEFERRED ENVIRONMENT VALIDATION** |

### 5.4 Key index design

| Table | Index / constraint |
|---|---|
| `SchedulableResource` | Unique `(TenantId, OwnerModule, OwnerEntityId)`; `(TenantId, Status)` |
| `NamedResourceUnit` | Unique `(TenantId, ResourceId, Code)` |
| `BookingHold` | **Unique `(TenantId, IdempotencyKey)`**; `(ExpiresAtUtc, Status)` |
| `BookingIdempotencyRecord` | **Unique `(TenantId, IdempotencyKey)`** |
| `Reservation` | Unique `(TenantId, ReservationNumber)`; party ids; `(TenantId, Status)` |
| `ResourceAllocation` | `(ResourceId, StartUtc, EndUtc, State)`; named-unit interval uniqueness |
| `ResourceCapacityBucket` | **Unique `(TenantId, ResourceId, BucketStartUtc)`** — the CAS target (D-24); `Version` int concurrency column |
| `CapacityLedgerEntry` | Append-only; `(ResourceId, IntervalBucket, CreatedAtUtc)` |
| `PriceSnapshot` | Write-once; `(TenantId, IdempotencyKey)` unique; `BoundAtUtc` nullable + `ExpiresAtUtc` for orphan cleanup (D-23) |
| `ReservationOccurrence` | Unique occurrence key; interval index |
| `ReservationSeries` | `(NextGenerationAtUtc, Status)` |
| `BookingAgreement` | Unique `(TenantId, AgreementNumber)` |
| `PriceQuote` | Unique `(TenantId, QuoteNumber)`; `(ExpiresAtUtc, Status)` |
| `CustomerInvoice` | Unique `(TenantId, InvoiceNumber)`; `(TenantId, Status, DueDate)` |

---

## 6. Architecture verification

| Rule | Check | Lane |
|---|---|---|
| `BE-021` no cross-module reference | `scripe arch-check --target backend` | Runnable |
| No module→module `ProjectReference` | csproj inspection + arch-check | Runnable |
| `BE-002/003` entity base + Guid id | arch-check | Runnable |
| `BE-026` explicit enum values | arch-check | Runnable |
| `BE-027` pagination guard | arch-check | Runnable |
| `BE-028/029` no exceptions, sealed handlers | arch-check | Runnable |
| Feature-gate coverage | `FeatureGatePolicyTests` — **new assemblies must be registered** | Runnable |
| Seeder parity | `ProviderSeederParityTests` — new keys in all base matrices | Runnable |
| `[BelongsToModule]` on controllers | `RuntimeArchitectureTests` | DEFERRED (in gated project) |
| Tenant query filters per context | `TenantQueryFilterTests` | DEFERRED |
| Frontend layering `FE-011/012/017/023` | `scripe arch-check` | Runnable |

**Known enforcement gap:** `BE-021` exists only in the Node CLI scanner; backend CI runs
`dotnet test` only. Cross-module cleanliness is therefore convention-enforced in CI. Recorded in the
Risk Register.

---

## 7. Frontend verification

| Check | Command |
|---|---|
| Type + build | `scripe build frontend` (no `typecheck` script exists — build is the type gate) |
| Lint incl. design bar | `scripe lint` |
| Unit / component / ViewModel | `scripe test frontend` |
| Locale parity | `scripe validate-locales` |

**Note:** the frontend has **no automated EN/AR parity test** beyond `validate-locales`, and **no
automated RTL check**. A production build proves type and bundle compatibility, **not** visual
correctness. RTL and accessibility are manual verification gates per slice, recorded with evidence.

---

## 8. Observability

Every critical flow carries: correlation id · protected tenant context · actor reference · operation
name · outcome · latency · idempotency key where applicable · safe business ids only.

Metrics to expose: booking conflicts by dimension · hold expiry rate · hold conversion rate ·
allocation retry count · payment allocation failures · projection lag · communication failures ·
recurrence generation failures · unexpected authorization denials.

Alarms (Release 1 §26.1): possible double allocation · hold/payment race unresolved · unallocated
payment · cross-tenant denial spike · resource graph integrity failure.

No uncontrolled verbose logging. No payment secrets, credentials, or contact data in logs.

---

## 9. Performance targets

From Release 1 §2.1 — the only numeric targets that exist in the authority stack:

| Measure | Target |
|---|---|
| Confirmed incompatible overlaps caused by SCRIPE | **Zero** |
| Duplicate business effects from retries | **Zero** |
| Invoice/payment/credit/refund reconciliation | **100%** on acceptance fixtures |
| Cross-tenant or unauthorized sensitive access | **Zero** critical/high |
| Booking commit latency | **P95 ≤ 2s** under agreed pilot load |
| Trained operator standard one-off booking | **≤ 90 seconds** excluding conversation |
| EN/AR key and RTL defects | **Zero** release-blocking |
| Parallel requests for one exclusive slot | **Exactly one** confirmed (Facility §8.2) |

Facility §29 contains **no numeric NFR targets** — "p95 target defined" is a placeholder. The
concurrency and latency figures above are the binding ones. Load execution is DEFERRED.

---

## 10. Definition of done per slice

- [ ] Domain model and migrations accepted; SQL inspected
- [ ] Commands, queries, APIs implemented with `Result`/`Error` contracts
- [ ] Permissions, features, quotas seeded and enforced server-side
- [ ] Web screens complete with all eight required states
- [ ] EN/AR parity; RTL verified visually
- [ ] Unit, integration, and security tests pass in the runnable lane
- [ ] Concurrency and provider tests written, compiled, recorded DEFERRED
- [ ] `scripe arch-check` passes
- [ ] Observability and runbook entries added
- [ ] Demo scenario and acceptance evidence recorded
- [ ] Ledger and handoff updated
- [ ] No blocking P0/P1 remains for the slice
