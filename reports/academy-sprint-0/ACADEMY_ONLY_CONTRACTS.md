# SCRIPE Academy — Academy-Only Architecture, Contracts & Integration Patterns

**Date:** 2026-10-24  
**Status:** Sprint 0 Contract Specification  

---

## 1. Product Topology: Standalone Academy-Only Product

SCRIPE Academy is an independent, sovereign subscription. A tenant with **Academy enabled, Venue disabled, and Football Intelligence disabled** possesses complete functional autonomy to:
1. Configure sports, seasons, programs, and delivery offerings.
2. Define external training facilities (`ExternalLocation`).
3. Intake families, reuse existing `PartyKernel` records, and link athletes.
4. Schedule trials, record coach evaluations, and accept enrollments.
5. Create training groups, establish term calendars, and assign coaches.
6. Generate commercial fee obligations in tenant `Finance` and track status.
7. Record coach session attendance and manage operational exceptions.

---

## 2. External Training Location Topology

### 2.1 The Reality of External Facilities
Most growing academies rent pitches, municipal sports centers, or school swimming pools. The academy has no direct access to the facility's internal booking system, and cancellations frequently occur via phone call or WhatsApp.

### 2.2 Operational Contract: `ExternalLocation`
```csharp
namespace Academy.Domain.Entities;

public sealed class ExternalLocation : AuditableEntity
{
    public string Name { get; private set; }
    public string? Address { get; private set; }
    public string? GoogleMapsUrl { get; private set; }
    public string? SiteContactName { get; private set; }
    public string? SiteContactPhone { get; private set; }
    public string? PitchOrPoolIdentifier { get; private set; }
    public bool IsExternallyManaged => true;
    public bool IsLiveVerified => false; // Honest UI indicator
    public string? OperationalNotes { get; private set; }
}
```

### 2.3 UI Labeling Invariant
The frontend must explicitly badge sessions using external locations as:
> `Externally Managed — Live facility conflict verification not available`

The system must never pretend to guarantee pitch availability against third parties.

---

## 3. Cross-Module Integration Contracts

### 3.1 PartyKernel Integration (Athletes, Guardians, Payers)
- **Search-Before-Create:** The intake flow calls `PartyKernel.SearchPartiesQuery` using normalized phone number and Arabic/English name tokens.
- **Identity Reuse:** If a parent phone matches an existing guardian with an enrolled sibling, the existing `GuardianPartyId` is reused, and the new child is registered as a separate `Person` with a `Relationship` of type `Guardian` and `Sibling`.
- **Separate Payer Semantics:**
  - `AthletePartyId`: Child athlete.
  - `GuardianPartyId`: Legal guardian authorized for pickups and consent.
  - `PayerPartyId`: Financially liable party (may be the guardian, a corporate sponsor, or an adult athlete paying for themselves).

### 3.2 HRMS Integration (Staff & Coaching Roster)
- **Employment Truth:** HRMS owns `StaffMemberId` and `HomeBranchId`.
- **Academy Assignment Truth:** Academy `TrainingGroup` and `TrainingSession` reference `CoachStaffMemberId` and optional `SubstituteCoachStaffMemberId`.
- **Cross-Branch Coach Allocation:** A coach whose home branch is Branch East can be assigned to a training group at Branch West via explicit Academy assignment, without modifying HRMS payroll or home employment records.

### 3.3 Sports Core Integration (Multi-Sport Identity)
- An athlete has exactly ONE canonical `AthleteProfile` in Sports Core.
- Joining a new sport creates a new `AthleteSportParticipation` record:
  - `AthleteId` = `Guid`
  - `SportId` = `Guid` (e.g. Football, Swimming, Padel)
  - `DisciplineId` = `Guid`
  - `SkillLevel` = e.g. "Beginner", "Intermediate", "Advanced"
- Academy programs require that the candidate athlete possesses an active `AthleteSportParticipation` matching the program's sport.

### 3.4 CatalogPricing Integration (Quotes & Terms)
- Program offerings link to a `CatalogPriceDefinitionId`.
- When an enrollment is initiated, Academy requests an immutable `PriceSnapshotId` capturing:
  - Currency code (e.g. EGP, SAR, AED, USD).
  - Term fee or monthly installment cadence.
  - Sibling discount or scholarship adjustments.
  - Exact breakdown of registration, kit, and training fees.

### 3.5 Finance Integration (Invoices & Collections)
- **Contract Boundary:** Academy never manipulates financial ledgers directly.
- **Handoff Sequence:**
  1. Operator submits `AcceptEnrollmentCommand`.
  2. Academy updates `EnrollmentStatus` to `PendingFinance`.
  3. AstraFlow publishes `EnrollmentAcceptedDomainEvent` to Outbox.
  4. Finance consumer executes `IssueCustomerInvoiceCommand` with `Source = "Academy"`, `SourceReference = EnrollmentId`, and `PriceSnapshotId`.
  5. Upon invoice creation, Finance emits `CustomerInvoiceIssuedDomainEvent`.
  6. Academy updates enrollment state to `Active`.
- **Partial Failure & Idempotent Recovery:** If Finance is temporarily offline or the network drops, the enrollment remains in `PendingFinance` state. The operator sees an honest "Pending invoice issuance" queue with a "Retry Finance Issuance" button. Duplicate submissions pass the same `IdempotencyKey`, preventing double billing.

### 3.6 Communication Integration (Purpose-Bound Notifications)
- Sessions and attendance publish domain events:
  - `SessionRescheduledDomainEvent`: Triggers automated SMS/WhatsApp update to guardians of athletes in that group.
  - `AttendanceMarkedDomainEvent`: If an athlete is marked `AbsentUnexcused`, triggers an authorized notice to the verified guardian contact.
  - Delivery failure does not abort or roll back attendance truth.
