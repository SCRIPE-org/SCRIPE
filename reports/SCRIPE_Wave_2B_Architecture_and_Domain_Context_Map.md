# SCRIPE Wave 2B — Architecture and Domain Context Map

> **Status:** Stage-2 planning artifact.
> **Created:** 2026-07-27
> **Authority:** `AGENTS.md` §5 (ownership), §6 (cross-module — inviolable), §13 (module shape),
> §23 (migrations). Domain detail from the Release 1 Master Execution Blueprint §8.16–§8.22 and the
> Facility Operations & Booking MVP Execution Blueprint.
> **Binding decisions:** see `SCRIPE_Wave_2B_Decision_Register.md`.

---

## 1. Modules created by Wave 2B

Four new backend modules. Names per decision **D-11** (code-safe; blueprint prose uses `&`).

| # | Module folder / namespace | Blueprint name | Layer | Owns |
|---|---|---|---|---|
| 1 | `FacilityOperations` | Facility Operations | Sports Operations Product | What the venue **is** and how it is operated |
| 2 | `ResourceSchedulingBooking` | Resource Scheduling & Booking | Horizontal Foundation | **When and how** capacity is reserved |
| 3 | `CatalogPricing` | Catalog & Pricing | Horizontal Foundation | **What is sold** and how price is calculated |
| 4 | `Finance` | Finance | Horizontal Foundation | **Money**: invoices, receivables, payments, receipts, credits, refunds |

No other module is created. Documents and Workflow are deferred (**D-14**).

---

## 2. Ownership map — source of truth per concern

| Concern | Owner | Status | Must not own |
|---|---|---|---|
| Tenant, login, roles, permissions, sessions, actor context | **Identity** | exists | Customers, staff profiles, bookings, invoices |
| Editions, capability packs, feature gates, quotas, platform subscription billing | **Entitlements** | exists | Tenant rental price books, tenant-customer invoices |
| Legal entity, business unit, branch, **Site**, department, team | **OrganizationCore** | exists | Reservable capacity, customer organizations |
| Canonical person/organization, contact points, **Customer/Booker/Payer roles**, merge | **PartyKernel** | exists | Authentication, sales pipeline, employment, reservations |
| StaffMember, employment, assignments, staff availability | **Hrms** | exists | Login identity, bookable resources |
| Consent, classification, retention, audit policy | **Compliance** | exists | Domain state |
| Human delivery: confirmations, reminders, notices | **Communication** | exists | Booking state, payment state |
| API keys, webhooks, provider credentials | **Integrations** | exists | Human messaging |
| Raw bytes and storage | **Media** | exists | Business document lifecycle |
| Events, projections, dashboards, read models | **Analytics** | exists | Mutating operational aggregates |
| Generic tasks (closure resolution, collections follow-up) | **WorkManagement** | exists | Booking or finance truth |
| Venue/facility/resource **description**, policies, amenities, check-in evidence, incidents | **FacilityOperations** | **NEW** | Allocation truth, price calculation, ledgers, org hierarchy |
| Availability, holds, reservations, series, allocations, capacity, conflicts, blackouts | **ResourceSchedulingBooking** | **NEW** | Facility description, price rules, invoices/payments |
| Offerings, price books, rules, agreement rates, tax/discount, **immutable price snapshot** | **CatalogPricing** | **NEW** | Platform editions, money settlement, allocation |
| Customer invoice, receivable, deposit, payment, receipt, credit, refund | **Finance** | **NEW** | Platform subscription truth, price authorship, allocation |

### Non-negotiable separations

```text
Identity User          = login/security actor
Party Person/Org       = real-world business party
PartyRole              = Customer | Booker | Payer | Partner | Vendor | AcademyOrganization
StaffMember            = employment profile
FacilityResourceProfile = what the thing IS (description)
SchedulableResource     = what the thing DOES (allocatable identity)
Reservation status ≠ Invoice status ≠ Payment status
```

`PartyRoleType` already exists in code with exactly the needed members — VERIFIED at
`SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Enums/PartyRoleType.cs`:
`Customer = 0, Booker = 1, Payer = 2, Partner = 3, Vendor = 4, AcademyOrganization = 5`.
Wave 2B references `PartyId` + role; it does not create customer records.

---

## 3. Aggregate layering

```text
OrganizationCore.Site                       (exists — referenced by ID only)
  └─ FacilityOperations.VenueProfile
      └─ FacilityOperations.Facility
          └─ FacilityOperations.FacilityResourceProfile
              └─ ResourceSchedulingBooking.SchedulableResource     ← 1:1, ID link
                  ├─ ResourceDependency        (parent/child/composite/alternative)
                  ├─ NamedResourceUnit         (lane, court, room)
                  ├─ CapacityPolicy
                  ├─ AvailabilityCalendar → AvailabilityWindow
                  ├─ AvailabilityException / Blackout / MaintenanceBlock
                  └─ ResourceAllocation → CapacityLedgerEntry

PartyKernel.Party (+PartyRole)               (exists — referenced by ID only)
  └─ ResourceSchedulingBooking.BookingRequest
      └─ BookingHold
          └─ Reservation
              ├─ ReservationOccurrence  ←─ ReservationSeries → SeriesException
              ├─ BookingStatusHistory
              ├─ CatalogPricing.PriceSnapshot        (reference)
              ├─ Finance.InvoiceRef / PaymentRef     (projection)
              └─ FacilityOperations.CheckInRecord    (reference — D-05)

FacilityOperations.BookingAgreement
  ├─ Party organization/customer reference
  ├─ AgreementResourceEntitlement
  ├─ CatalogPricing.CustomerAgreementRate (reference)
  └─ ResourceSchedulingBooking.ReservationSeries (reference)
```

**Invariant:** every internal bookable resource links to exactly one `SchedulableResource`
(Release 1 §8.22). Facility describes; Scheduling allocates.

---

## 4. Aggregate catalogue per module

### 4.1 FacilityOperations

| Aggregate / entity | Responsibility |
|---|---|
| `VenueProfile` | Venue operational identity. `SiteId` (OrganizationCore ref), `Name`, `Code`, `TimeZoneId`, `Status`, `PrimaryContactPartyId`, `OperationalPolicyId` |
| `Facility` | Operational area within a venue. `FacilityType`, `Status`, `IndoorOutdoor`, `DefaultUsagePolicyId` |
| `FacilityResourceProfile` | Operational metadata for a schedulable resource. `SchedulableResourceId`, `ResourceType`, `AllowedUsageTypeIds`, `AmenityIds`, `OperationalStatus`, `SetupBuffer`, `CleanupBuffer` |
| `UsageType` | Allowed purpose. `Code`, `SportId?`, capacity/safety overrides, required dependencies |
| `ResourceOperatingPolicy` | Versioned, effective-dated: lead/cleanup time, supervision, age/safety, access |
| `Amenity` | Feature at venue/facility/resource level |
| `BookingAgreement` | Commercial contract. `AgreementNumber`, customer/booker/payer party refs, term, `Status`, rate/billing refs |
| `AgreementResourceEntitlement` | Resource/usage/day/time/quantity entitlement under an agreement |
| `AgreementAmendment` | Versioned, effective-dated change with approver and reason |
| `CheckInRecord` | **Arrival evidence** (D-05): `OccurrenceId`, `CheckedInAtUtc`, `Method`, `ActorId`, `PartyCount?` |
| `FacilityIncident` | Damage/safety/operational incident. Severity, status, `WorkItemId`, media refs |
| `ExternalFacilityReference` | Venue/resource not managed in SCRIPE |

**Resource states:** `Draft → Active ↔ Restricted`; `Active/Restricted → TemporarilyClosed → Active/Restricted`;
`→ Retired`; `Draft → Archived` (Release 1 §9.2).

### 4.2 ResourceSchedulingBooking

| Aggregate / entity | Responsibility |
|---|---|
| `SchedulableResource` | Canonical scheduling identity. `OwnerModule`, `OwnerEntityId`, `TimeZoneId`, `CapacityModel`, `Status`, **concurrency token** |
| `ResourceDependency` | Parent/child/composite/alternative graph. `RelationType`, `Quantity`, `CompatibilityGroup`, effective dates |
| `NamedResourceUnit` | Named lane/court/room. `Code`, `Status` |
| `CapacityPolicy` | `Capacity`, `Unit`, `UsageTypeId?`, effective dates, `Priority` |
| `AvailabilityCalendar` / `AvailabilityWindow` | Base availability; `DayOfWeek`, `StartLocal`, `EndLocal`, `CapacityOverride?` |
| `AvailabilityException` | Dated override. `Mode`, `Reason`, `Priority`, `Source` |
| `Blackout` / `MaintenanceBlock` | Blocking intervals. `HardBlock` flag |
| `BookingRequest` | Pre-allocation intent |
| `BookingHold` | Temporary allocation. `IdempotencyKey`, `ExpiresAtUtc`, `Status`, quote ref |
| `Reservation` | Confirmed booking. `ReservationNumber`, customer/booker/payer refs, `UsageTypeId`, `Status`, `ConfirmationPolicy`, `AgreementId?`, snapshot + financial refs |
| `ReservationOccurrence` | Materialised occurrence. `StartUtc`, `EndUtc`, `LocalStart`, `TimeZoneId`, `Status`, `Version` |
| `ReservationSeries` | Recurrence definition. `RecurrenceRule`, `TimeZoneId`, `Horizon`, `GenerationVersion`, `Status` |
| `SeriesException` | `OccurrenceKey`, `ExceptionType`, original/new interval, reason |
| `ResourceAllocation` | Capacity consumption. `ResourceId`, `NamedUnitId?`, `Quantity`, `StartUtc`, `EndUtc`, `State`, `Version` |
| `CapacityLedgerEntry` | **Append-only** ledger. `IntervalBucket`, `Delta`, `Reason`, `CorrelationId` |
| `BookingStatusHistory` | Immutable lifecycle log |
| `ConflictCase` | Detected conflict + resolution |
| `ExternalReservationReference` | Reservation managed outside SCRIPE |
| `BookingIdempotencyRecord` | `(TenantId, IdempotencyKey)` → original result (**D-09**) |

### 4.3 CatalogPricing

`CatalogItem` · `Offering` · `ResourceRentalOffering` · `PriceBook` · `PriceBookVersion` (immutable,
effective-dated) · `PriceEntry` · `PricingRule` (`Priority`, `ConditionJson`, `CalculationType`,
`StackingPolicy`) · `CustomerAgreementRate` · `DiscountRule` · `TaxCategory` · `PriceQuote`
(`QuoteNumber`, currency, subtotal/discount/tax/total, `ExpiresAtUtc`, `Status`) · `PriceQuoteLine` ·
`PriceSnapshot` (write-once, **D-19**) · `CancellationPolicy`.

Out of Wave 2B scope: `AcademyProgramOffering`, `MembershipOffering`, `PackageOffering` (Wave 2C).

### 4.4 Finance

`CustomerInvoice` · `InvoiceLine` · `Receivable` · `Payment` · `PaymentAllocation` · `Receipt` ·
`Deposit` · `Refund` · `CreditNote` · `ReconciliationItem`.

Out of Wave 2B scope: `Payable`, `ExpenseRecord`, `GatewayTransaction` (online gateway is
ARCHITECTURE_READY, not activated — manual payment is sufficient for Release 1).

---

## 5. Cross-module collaboration

`AGENTS.md` §6.1 — **prohibited across module boundaries**: EF navigation properties · database
foreign keys · direct DbContext access · direct repository access · SQL joins · `Include()` across
contexts · shared aggregate roots · shared mutable entities · duplicate source-of-truth tables.

§6.2 — **allowed**: stable IDs · neutral contracts · application interfaces · integration events ·
outbox/inbox · APIs · module gateways/adapters · read models · projections · external-reference objects.

### 5.1 New Core contracts (D-12)

Added to `Core.Application/Abstractions/`, implemented in the owning module's Infrastructure,
resolved by DI — the established pattern (identical in shape to `IFeatureChecker`).

| Contract | Implemented by | Purpose | Missing-module behaviour |
|---|---|---|---|
| `ISiteReader` | OrganizationCore | Validate `SiteId`; read name, timezone, branch scope | **FAIL CLOSED** |
| `IPartyReader` | PartyKernel | Validate party id + role (Customer/Booker/Payer); read display name and contact-point ids | **FAIL CLOSED** |
| `IStaffReader` | Hrms | Validate staff reference for operator attribution | **FAIL CLOSED** |
| `IAnalyticsRecorder` (**promoted** from `Analytics.Application`) | Analytics | Emit Wave 2B domain events into Analytics | Durable no-op permitted |

Each returns `Result<T>` over a minimal neutral DTO. **No owning-module entity crosses a boundary.**

### Fail-closed rule (D-25)

Validation readers have **no permissive default.** A no-op returning empty success would make a
foreign or non-existent `SiteId`/`PartyId`/`StaffId` appear valid — turning a missing module
registration into a silent cross-tenant hole.

1. Owning module registered → real implementation used.
2. Owning module absent and the dependency is **mandatory** → **composition/startup fails**, naming
   the missing module. Wave 2B declares OrganizationCore, PartyKernel, and Hrms mandatory.
3. Deployment legitimately excludes the module → the fallback returns a typed
   **`ModuleDependencyUnavailable`**, surfaced as `system.module-dependency-unavailable`. Never
   interpreted as "reference is valid".

`IAnalyticsRecorder` **may** use an explicitly approved durable no-op: losing telemetry degrades
reporting but does not corrupt operational or financial truth. The exemption is limited to telemetry.

> Contrast with `NoOpFeatureChecker`, which safely fails **open** on a commercial gate. Failing open
> on an identity or tenancy validation is a security defect. The two cases must not be conflated.

### 5.2 Existing contracts consumed

`ICurrentUser` (tenant + actor + permission + scope) · `IFeatureChecker` (`IsEnabledAsync`,
`GetLimitAsync`) · `IQuotaCounterService` (`TryReserveSlotAsync`/`Confirm`/`Release`) ·
`IRequireFeature` + `FeatureCheckBehavior` · `IAuditService` · `IEmailSender`/`INotificationService` ·
`IBlobStorage`/`IUploadService` · `IEntityTypeRegistry` · `IEventBus`/`IIntegrationEvent` ·
`IUnitOfWork.ExecuteInTransactionAsync` · `IIdEncryptionService` · `ILocalizer` ·
`IDateTimeProvider`.

### 5.3 Wave 2B internal collaboration

| Interaction | Mechanism |
|---|---|
| FacilityOperations → Booking: activate resource | `ISchedulableResourceRegistrar` application contract; returns `SchedulableResourceId` |
| FacilityOperations → Booking: close resource | `IResourceClosureRequester` → creates blackout + returns impact set. **Never rewrites reservations** |
| Booking → CatalogPricing: quote | `IPriceQuoteCalculator` returns `PriceQuote` + trace |
| Booking → CatalogPricing: snapshot on confirm | `IPriceSnapshotFinalizer` returns typed neutral `PriceSnapshotResult { SnapshotId, Currency, GrandTotal, PriceBookVersionId, CalculatedAtUtc }`. **Separate transaction** (D-23) |
| Booking → Finance: invoice on confirm | `ReservationConfirmed` event → Finance issues invoice per policy, **asynchronously and idempotently** |
| Booking ← Finance: financial status | `IFinancialSummaryReader` projection — read-only, never authoritative for booking state |
| FacilityOperations → Booking: check-in | `IOccurrenceCheckInService` performs T09, then Facility writes `CheckInRecord` (**D-05**) |
| Any → Communication | Integration event consumed by Communication; **delivery failure never rolls back a reservation** |
| Any → Analytics | `IAnalyticsRecorder` + integration events → projections |

---

## 6. The conflict and capacity engine

The central integrity boundary. Release 1 §10.4.1 is binding:

> Database-specific exclusion constraints may be used as defense-in-depth but **cannot be the only
> domain strategy** when SCRIPE supports multiple database providers.

### 6.1 Capacity models (Release 1 §9, Facility §5.2)

| Model | Conflict rule |
|---|---|
| `Exclusive` | Any overlapping active allocation rejects |
| `SharedCapacity` | `Sum(active quantities) + requested <= effective capacity` |
| `Partitioned` | Whole blocks all children; child blocks itself and incompatible parents |
| `NamedUnits` | Same named unit cannot overlap; alternatives may be selected |
| `GroupCapacity` | Activity/group capacity plus resource constraints |
| `Composite` | All required resources commit atomically or none |
| `AlternativePool` | Deterministic, auditable candidate selection |

### 6.2 Effective capacity

```text
EffectiveCapacity(resource, usage, interval, context)
  = min(ResourcePhysicalCapacity, CapacityPolicyLimit, AvailabilityWindowLimit,
        UsageTypeLimit, SafetyPolicyLimit, OperationalOverrideLimit,
        DependentResourceCapacity when applicable)

AvailableCapacity
  = EffectiveCapacity
  − Sum(ActiveHoldAllocations)
  − Sum(ConfirmedReservationAllocations)
  − Sum(BlockingOperationalAllocations)
```

**Requirement:** the calculation returns the limiting factor and reason, never only a number.

### 6.3 Atomic commit algorithm

Adapted from Release 1 §10.4 (13 steps) and Facility §8 (11 steps); both agree.

```text
CreateHoldOrReservation(request):
 1. Validate tenant, actor scope, feature gate, quota, idempotency key.
    → On idempotency hit: return the original stored result. No writes.
 2. Resolve resource graph: direct, parent, children, dependencies, alternatives.
 3. Normalize requested local interval → UTC (half-open [start,end)); apply setup/cleanup buffers.
 4. Sort affected allocation lock keys deterministically (deadlock avoidance).
 5. Begin transaction with the provider-supported isolation strategy.
 6. Lock or compare-and-swap capacity-ledger rows and resource concurrency tokens.
 7. Re-read availability windows, exceptions, blackouts, active holds, allocations INSIDE the txn.
 8. Recalculate effective capacity INSIDE the txn.
 9. On any invariant failure: rollback, return structured conflict reasons. NO partial commit.
10. Insert hold/reservation/occurrence and ALL resource allocations.
11. Append capacity-ledger entries and status history.
12. Write outbox events; commit atomically.
13. Return allocation snapshot, expiry/status, and versions.
```

### 6.4 Concurrency persistence protocol (D-08 as amended by D-24)

`CapacityLedgerEntry` is **append-only** and therefore cannot be a compare-and-swap target. The
mutable, versioned CAS record is:

```text
ResourceCapacityBucket
  TenantId          Guid      required, indexed
  ResourceId        Guid      required
  BucketStartUtc    DateTime  required — bucket floor, UTC
  ConsumedQuantity  int       committed + held quantity in this bucket
  Version           int       concurrency token
  UpdatedAtUtc      DateTime
  UNIQUE (TenantId, ResourceId, BucketStartUtc)
```

| Element | Specification |
|---|---|
| Lock key | `(TenantId, ResourceId, BucketStartUtc)` |
| Version carrier | `ResourceCapacityBucket.Version` — **not** the append-only ledger |
| Increment rule | `UPDATE … SET ConsumedQuantity=@new, Version=Version+1 WHERE … AND Version=@observed`; 0 rows affected → stale → retry |
| Bucket granularity | **30 minutes.** `[09:15,10:45)` touches 09:00/09:30/10:00/10:30. Buckets serve locking and index selectivity only — **overlap correctness is always evaluated on exact half-open intervals** |
| Multi-resource lock order | All `(ResourceId, BucketStartUtc)` pairs sorted ascending by `ResourceId` then `BucketStartUtc`, acquired in that order by every participant → no deadlock between concurrent composite requests |
| Retry limit | **3 attempts**, jittered backoff (~20/50/100 ms), then `conflict.row-version` marked retry-safe. Never silent infinite retry |
| Stale-version error | `conflict.row-version` with current version + safe remediation guidance |
| Hold expiry | Job updates the hold `WHERE Status='Active'` **and** decrements the bucket `WHERE Version=@observed`. Either affecting 0 rows → the hold advanced → job takes no action. A late job can never release a confirmed allocation |
| Shared-capacity last slot | Both requests observe `Consumed=4` of 5 and compute `4+1<=5`. Exactly one matches `Version`; the loser gets 0 rows, retries, re-reads `5`, and is correctly rejected |
| Whole/partition race | Composition graph maps whole and partitions to a **shared bucket set** — allocating the whole writes whole + all children; allocating a child writes child + ancestors. The winner of the shared ancestor bucket commits; the loser retries and is then rejected by the pure conflict function |
| Provider-neutral fallback | Only `UPDATE … WHERE Version=@observed` plus inserts — identical on SQL Server, PostgreSQL, Oracle. No `SELECT … FOR UPDATE`, no advisory locks, no special isolation level required for correctness |

Retained from D-08: optimistic tokens on `SchedulableResource` and `ResourceAllocation` (scoped to new
aggregates, never on the shared `Entity<TId>` base); unique `(TenantId, IdempotencyKey)` on
`BookingHold`; named-unit interval uniqueness on `ResourceAllocation`.

**Provider-specific exclusion constraints remain defense-in-depth only** — never load-bearing, never
the sole guarantee (Release 1 §10.4.1).

**Division of responsibility:** the pure conflict function decides *whether* an allocation is legal
given observed state; this protocol guarantees the observed state cannot change beneath the decision
before commit. Logic is unit-testable without a database; atomicity is a persistence concern.

### 6.5 Conflict dimensions (11, Facility §8.1)

Exclusive overlap · Shared capacity · Parent/child composition · Named unit · Composite dependency ·
Alternative pool · Availability/blackout · Maintenance/safety · Agreement entitlement ·
Staff/resource dependency · Quota/policy.

Each returns a **machine-readable reason code**, never a generic failure.

---

## 7. Time, timezone, and interval kernel (D-10)

Universal agreement across all sources: intervals are **half-open `[start, end)`**, compared in UTC
after local intent resolution.

| Rule | Requirement |
|---|---|
| Persistence | UTC instant **plus** original local value **plus** IANA zone id, wherever recurrence or explanation depends on it |
| Timezone source | Explicit at site/resource calendar boundary; validated IANA id — not the current free-text `Site.TimeZone` string |
| DST | Named timezone rules, never fixed offsets. Explicit declared policy for ambiguous and nonexistent local times |
| Cross-midnight | Normalized into intervals |
| Buffers | Setup/cleanup applied during normalization, **before** conflict evaluation |
| Client time | Browser-local time is never business truth |

Availability precedence (Facility §6): `AvailabilityCalendar/Window` (base) → `AvailabilityException`
(override) → `Blackout` (blocking) → `MaintenanceBlock` (blocking) → private/internal block →
agreement reserved window. An opening exception **cannot** override a hard safety closure without an
explicit privileged override.

**Availability search results are advisory until an atomic hold or reservation commits.**

---

## 8. Pricing pipeline

```text
QuotedAmount = BaseRate(resource/offering, duration)
             + TimeBandAdjustment + UsageAdjustment + AddOnAmounts
             + Capacity/ParticipantAdjustment + ContractAdjustment
             − Discounts + Taxes + RoundingAdjustment

Precedence (highest first):
 1. Explicit active agreement rate
 2. Customer-specific contracted price
 3. Applicable promotional/discount rule under permission
 4. Site/resource price book rule
 5. Default offering price
 6. Reject as unpriceable — NEVER silently use zero
```

Rules: `PriceQuote` is versioned and expires. A confirmed reservation stores an **immutable
explainable snapshot** including **rejected rules and reasons** (Release 1 §11.3
`PriceCalculationTrace`). Price override requires permission + reason + audit. Agreement rate changes
are effective-dated. **Historical reservations never recalculate.** Currency minor-unit rules and
deterministic rounding are mandatory. Storage form per **D-19** (typed columns + structured trace).

---

## 9. Finance boundary

| Concept | Owner | Booking interaction |
|---|---|---|
| Invoice / receivable | Finance | Reservation holds a reference; booking status does not own ledger truth |
| Payment | Finance | Manual first; allocated to invoice/booking refs |
| Deposit | Finance | May gate confirmation **under policy** (`ConfirmationPolicy`, per D-01) |
| Receipt | Finance | Issued after accepted payment; delivered by Communication |
| Refund / credit note | Finance | Separate lifecycle from cancellation |
| Reconciliation | Finance + Integrations | Matches provider/manual transactions |

Financial invariants (Release 1 §11.1): posted invoice immutable except via credit note ·
allocations never exceed the payment or the target balance · deposit applied + refunded ≤ deposit ·
refund ≤ eligible refundable · decimal with explicit ISO currency · **platform subscription billing
stays in Entitlements**.

Behavioural rules: a reservation may be confirmed unpaid, partially paid, deposit-paid, or fully
paid. **Cancellation does not itself issue a refund.** **Payment success does not create a
reservation.** Payment callback retries are idempotent. Refund failure does not restore a cancelled
reservation.

---

## 10. Permissions, features, quotas

### 10.1 Permission keys (D-02) — `{module-kebab}.{capability}.{view|manage}`

`facility-operations.*` — `create-venue-facility` · `configure-operational-resource` ·
`define-usage-type-rules` · `set-safety-capacity-policy` · `set-preparation-turnaround` ·
`open-close-resource-operationally` · `check-in-booking` · `record-no-show-damage-incident` ·
`link-maintenance` · `view-calendar-utilization`

`resource-scheduling-booking.*` — `register-schedulable-resource` · `define-availability` ·
`create-hold` · `request-booking` · `confirm-reservation` · `create-recurring-series` ·
`generate-occurrences` · `allocate-capacity` · `reschedule-cancel-occurrence-or-series` ·
`check-in-complete-no-show` · `create-blackout` · `import-external-reservation` · `reconcile-conflict`

`catalog-pricing.*` — `create-catalog-item` · `publish-offering` · `create-price-book-version` ·
`set-price-rule` · `calculate-quote` · `apply-contract-rate` · `validate-eligibility` ·
`apply-discount-tax` · `snapshot-price` · `retire-offering`

`finance.*` — `create-invoice` · `issue-cancel-invoice` · `record-payment` · `allocate-payment` ·
`record-deposit` · `capture-void-refund-payment` · `issue-receipt` · `create-credit-note` ·
`reconcile-gateway-manual-transaction` · `mark-overdue-write-off-under-policy`

**Sensitive capabilities requiring independent authorization** (D-02): `override-conflict` ·
`override-price` · `approve-refund` · `override-closure` · `correct-attendance` · `view-commercials`.
Each is its own capability, never folded into a broad `manage`.

> Module prefix note: the blueprint writes `resource-scheduling-and-booking` and
> `catalog-and-pricing`. Per **D-11**/**D-03** the module token is `ResourceSchedulingBooking` /
> `CatalogPricing`, so the kebab prefix is `resource-scheduling-booking` / `catalog-pricing` — one
> token, consistently derived, no `-and-` infix. Recorded as part of the D-03 deviation.

### 10.2 Feature and quota keys (D-03) — no literal `&`

Boolean gates `{Module}.{Capability}.Enabled`, one per capability listed above, plus the
already-declared pack gate `Venue.Enabled`.

Numeric quotas — only where business packaging justifies one:

| Key | Meter |
|---|---|
| `Venue.MaxFacilities` | already declared; **wire enforcement in Slice A** |
| `Venue.MaxBookableResources` | already declared; wire in Slice A |
| `Venue.MaxReservationsPerMonth` | already declared; wire in Slice B via `IQuotaCounterService` |
| `CatalogPricing.MaxPublishOffering` | offering count |
| `CatalogPricing.MaxCreatePriceBookVersion` | price book version count |

Semantics: `-1` unlimited · `0` unavailable · positive enforced. **Numeric keys never implement
`IRequireFeature`** — `FeatureCheckBehavior` tests `IsEnabledAsync == true`; numeric limits use
`GetLimitAsync` at the trusted write boundary, or `IQuotaCounterService` reserve/commit/release for
the monthly counter.

No arbitrary per-entity quota is created. The blueprint's mechanical
`Max{first four capabilities}` pattern is **not** followed — it produces quotas with no commercial
meaning.

### 10.3 Gate policy classification

| Class | Applies to | Treatment |
|---|---|---|
| A. Tenant-accessible packaged mutation | All Wave 2B commands | Boolean gate via `IRequireFeature` |
| B. Numeric-capacity mutation | Facility/resource/reservation creation | `GetLimitAsync` or quota reservation at the write boundary |
| C. Public/auth/bootstrap | none in Wave 2B | — |
| D. Provider webhook/internal | payment callback (deferred) | Internal classification + separate security |
| E. Platform-only administration | none in Wave 2B | — |

---

## 11. API surface

Per **D-16**, follow the repository REST convention and the Facility §20 noun routes.

```text
/api/v1/venues                          GET POST · /{id} GET PUT · /{id}/activate · /{id}/suspend
/api/v1/facilities                      GET POST · /{id} GET PUT DELETE(archive)
/api/v1/bookable-resources              GET POST · /{id} GET PUT
                                        /{id}/publish · /{id}/retire
                                        /{id}/composition PUT · /{id}/capacity-policies PUT
                                        /{id}/availability GET
/api/v1/availability-calendars          GET POST · /{id} PUT
/api/v1/availability-exceptions         POST
/api/v1/blackouts                       POST · /impact GET
/api/v1/maintenance-blocks              POST
/api/v1/booking-requests                POST · /{id}/quote POST
/api/v1/booking-holds                   POST · /{id} GET · /{id}/extend · /{id}/release
/api/v1/reservations                    GET POST · /{id} GET
                                        /{id}/confirm · /{id}/reschedule · /{id}/cancel
                                        /{id}/change-resource · /{id}/check-in · /{id}/complete
                                        /{id}/no-show · /{id}/history GET
/api/v1/reservation-series              POST · /{id} GET PUT
                                        /{id}/generate · /{id}/suspend · /{id}/resume · /{id}/cancel
                                        /{id}/occurrences/{key}/change
/api/v1/booking-agreements              GET POST · /{id} GET PUT
                                        /{id}/submit · /{id}/activate · /{id}/amend
                                        /{id}/renew · /{id}/terminate
/api/v1/facility-offerings              GET POST
/api/v1/price-books                     GET POST
/api/v1/price-quotes                    POST · /{id} GET
/api/v1/customer-invoices/{id}          GET
/api/v1/customer-payments/manual        POST · /{id}/allocate POST
/api/v1/customer-refunds                POST
/api/v1/customer-receipts/{id}          GET
/api/v1/facility-calendar               GET
/api/v1/facility-dashboard/utilization  GET · /revenue GET · /outstanding GET
/api/v1/facility-exports/bookings       POST
```

Every mutating route: `[Authorize]`, feature gate, `[PermissionRequired]`, scope check, validation,
audit, idempotency key where retries are plausible. Collections cap `pageSize` at 100.

### 11.1 Error taxonomy

`validation.*` · `authorization.resource-scope-denied` · `entitlement.feature-disabled` ·
`entitlement.quota-exceeded` · `conflict.resource-unavailable` · `conflict.row-version` ·
`state.booking-cannot-check-in` · `integration.*` · `finance.refund-exceeds-balance` ·
`compliance.*` · `system.projection-stale`.

Conflict responses must help the operator recover **without leaking another tenant's or customer's
data** — no other booking's details, no stack traces, no table names.

---

## 12. Integration events (D-17)

Envelope: `EventId, Version, TenantId, OccurredAtUtc, CorrelationId, CausationId, Actor/System,
SourceModule, SourceEntityType, SourceEntityId, SourceEntityVersion, Classification, Payload`.

**FacilityOperations:** `VenueCreated` · `FacilityCreated` · `FacilityResourcePublished` ·
`FacilityResourceStatusChanged` · `ResourceCompositionChanged` · `CapacityPolicyChanged` ·
`OperatingPolicyChanged` · `MaintenanceBlockCreated` · `MaintenanceImpactDetected` ·
`CheckInRecorded` · `FacilityIncidentCreated` · `BookingAgreementCreated/Activated/Amended/Renewed/Terminated`

**ResourceSchedulingBooking:** `BookingRequestCreated` · `BookingQuoteCalculated` ·
`BookingHoldCreated/Extended/Released/Expired` · `ReservationCreated` · `ReservationConfirmed` ·
`ReservationRescheduled` · `ReservationResourceChanged` · `ReservationCancelled` ·
`ReservationCheckedIn` · `ReservationCompleted` · `ReservationMarkedNoShow` ·
`ReservationPartiallyFulfilled` · `ReservationNoShowCorrected` · `ReservationSeriesCreated/Changed/Suspended/Cancelled` ·
`ReservationOccurrenceGenerated/Changed` · `ResourceAllocationCommitted/Released` ·
`CapacityConflictDetected` · `ConflictOverrideApplied` · `BlackoutCreated` ·
`ExternalReservationImported/SyncFailed`

**CatalogPricing:** `OfferingPublished` · `PriceBookPublished` · `PriceCalculated` ·
`PriceQuoteExpired` · `AgreementRateActivated` · `DiscountApplied` · `OfferingRetired`

**Finance:** `InvoiceIssued` · `InvoiceOverdue` · `PaymentRecorded` · `PaymentAllocated` ·
`ReceiptIssued` · `DepositChanged` · `RefundRequested/Completed` · `ReconciliationRequired`

Events describe **facts**, never commands. Consumers are idempotent and tolerant of duplicates and
out-of-order delivery. Events carry minimum data; sensitive detail is resolved through authorized
query contracts.

---

## 13. Persistence and migrations

Per module: own DbContext, own schema boundary, `Migrations/{SqlServer,Oracle,PostgreSql}/` in the
single Infrastructure assembly, three design-time factories, `ApplyTenantFilters(modelBuilder)` in
`OnModelCreating`.

### 13.1 Constraints and indexes (Facility §24)

| Table | Constraint / index |
|---|---|
| `SchedulableResource` | Unique `(TenantId, OwnerModule, OwnerEntityId)`; index `TenantId+Status` |
| `ResourceDependency` | Unique active edge; **cycles prevented at domain layer** |
| `NamedResourceUnit` | Unique `(TenantId, ResourceId, Code)` |
| `AvailabilityCalendar` | Index `ResourceId+EffectiveFrom+EffectiveTo+Status` |
| `AvailabilityException` / `Blackout` | Index `TenantId+ResourceId+StartUtc+EndUtc` |
| `BookingHold` | **Unique `(TenantId, IdempotencyKey)`**; index `ExpiresAtUtc+Status` |
| `Reservation` | Unique `(TenantId, ReservationNumber)`; index party ids, `AgreementId`, `Status` |
| `ReservationOccurrence` | Unique series occurrence key; interval indexes |
| `ResourceAllocation` | Index `ResourceId+StartUtc+EndUtc+State`; named-unit interval uniqueness |
| `ResourceCapacityBucket` | **Unique `(TenantId, ResourceId, BucketStartUtc)`** — the CAS record (D-24); `Version` concurrency token |
| `CapacityLedgerEntry` | **Append-only**; index `ResourceId+IntervalBucket+CreatedAtUtc` |
| `PriceSnapshot` | Write-once; `BoundAtUtc` nullable, `ExpiresAtUtc` for orphan cleanup (D-23) |
| `ReservationSeries` | Index `NextGenerationAtUtc+Status` |
| `BookingAgreement` | Unique `(TenantId, AgreementNumber)` |
| `PriceQuote` | Unique `QuoteNumber`; index `ExpiresAtUtc+Status` |
| `CheckInRecord` | At most one active check-in per occurrence (**domain-enforced**, D-05) |
| `ExternalReservationReference` | Unique provider + external id per tenant |
| `BookingIdempotencyRecord` | Unique `(TenantId, IdempotencyKey)` |

Rules: every tenant-owned table carries `TenantId` and includes it in unique keys. **No cross-module
foreign keys.** Cross-module ids are indexed but never FK-constrained. Outbox rows commit with the
aggregate mutation.

### 13.2 Migration governance (`AGENTS.md` §23)

Confirm ownership → review tenant scope → review indexes/uniqueness → generate via `scripe db
add-migration` for all three providers → **inspect generated SQL** → validate clean creation →
validate upgrade from the Wave-2A baseline → document rollback/forward-fix → record evidence.

**A clean reset is not proof of upgrade safety.** Live provider execution is
`DEFERRED ENVIRONMENT VALIDATION` (D-06).

---

## 14. Frontend architecture

Workspace `venue`, route group `src/app/(modules)/(workspace-venue)/`, module group
`src/modules/venue/{facility-operations,booking,catalog-pricing,finance}` (**D-20**).

Layering is fixed by CLI architecture rules: `View → ViewModel → Repository → Service → IApiService`.
Views never call HTTP (`FE-011`, `FE-012`, `FE-017`, `FE-023`); endpoint constants are module-local;
`@core/ui` primitives are reused, never re-created (`FE-019`).

Required wiring per module: `tsconfig.json` alias pair · `ENV_MAP` entry in `api-factory.ts` ·
`module-registry.ts` locale import + spread · `permissions.ts` re-export · `(workspace-venue)` pages
+ `loading.tsx` · `pageRegistry.ts` rows · `di.ts` lazy container · `permission-constants.ts` matching
backend strings exactly.

The workspace, its menu items, and their permission/feature bindings are emitted by
`FacilityOperationsMenuProvider` — nothing else makes navigation appear.

### 14.1 New shared primitives required

| Primitive | Why |
|---|---|
| Resource/time grid (calendar + timeline lanes) | **No scheduler primitive exists.** Must be built on `@core/ui` + `--nx-*` tokens |
| Timezone-aware datetime utility | No IANA layer exists in the frontend |
| Conflict explanation panel | Machine-readable reason codes → operator-readable recovery |
| Price breakdown panel | Renders the snapshot trace including rejected rules |

---

## 15. Architecture rules Wave 2B must satisfy

| Rule | Requirement |
|---|---|
| `BE-021` Cross-module reference | No `using {OtherModule}…` in a module project |
| `BE-002/003` Entity inheritance / id type | `AuditableEntity<Guid>` + `ITenantAwareEntity` |
| `BE-026` Explicit enum values | All status enums carry explicit integers |
| `BE-027` Controller pagination guard | `pageSize = Math.Min(pageSize, 100)` |
| `BE-028` No exceptions in handlers | `Result`/`Error` contract |
| `BE-029` Sealed handlers | All handlers `sealed` |
| `FeatureGatePolicyTests` | **New `*.Application` assemblies must be added to `AssembliesToScan`** or the gate rule silently skips Wave 2B |
| `ProviderSeederParityTests` | New feature keys must appear exactly once in every base edition matrix |
| `TenantQueryFilterTests` | Add a case per new DbContext (Docker-gated — DEFERRED) |
| `RuntimeArchitectureTests` | Every new controller carries `[BelongsToModule]` |

---

## 16. Explicitly out of scope

Public/anonymous booking · consumer marketplace · online card gateway activation · dynamic or AI
pricing · academy enrollment · athlete/guardian portals · coach app · football intelligence · full
CRM · full Documents foundation · visual Workflow builder · inventory/equipment ERP · cross-tenant
settlement · microservice extraction · redesign of existing foundation modules · migration of fenced
Entitlements entities.

Architecture is preserved for these (channel-neutral commands, party guest model, gateway
abstraction, external references) without implementing them.
