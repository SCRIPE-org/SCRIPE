# SCRIPE Academy — Sprint 1–3 Full-Stack Backlog

**Cut-off Date:** 2026-10-24  
**Milestone:** MVP Alpha Readiness  

Every story in this backlog is structured as a **complete vertical business outcome** delivering Domain/CQRS persistence, Frontend screens with Nexus tokens, authoritative PBAC security, EN/AR/RTL parity, automated test fixtures, and acceptance criteria.

---

## Sprint 1: Academy-Only Setup & Program Offerings

### Story ACAD-S1-01: Multi-Sport Academy Program Definition
- **Business Outcome:** Academy Director can configure a sport program with curriculum levels, gender/age eligibility rules, and policies.
- **Backend / Domain:** `Program` aggregate in `Academy.Domain`. Properties: `NameEn`, `NameAr`, `SportId`, `DisciplineId`, `MinAgeMonths`, `MaxAgeMonths`, `GenderRule`, `Status` (Draft, Published, Archived).
- **AstraFlow CQRS:** `CreateProgramCommand`, `UpdateProgramCommand`, `GetProgramsQuery`.
- **Frontend / UX:** `ProgramListView` and `ProgramFormDialog` in `src/modules/academy/delivery/programs`. Uses `@core/ui/*` and Nexus tokens.
- **PBAC & Scope:** `academy-programs.create`, `academy-programs.update`, scoped by `BranchId`.
- **i18n & RTL:** Full EN/AR translations in `locales/`.
- **Acceptance Criteria:**
  - Cannot publish a program without valid age brackets.
  - Cross-tenant creation attempts rejected with 403.
  - Clean CQRS handlers returning `Result<Guid>`.

### Story ACAD-S1-02: External Training Location Registry (No Venue Prerequisite)
- **Business Outcome:** Operator can register external rented pitches, pools, or school grounds without requiring SCRIPE Venue.
- **Backend / Domain:** `ExternalLocation` entity in `Academy.Domain`. Properties: `Name`, `Address`, `GoogleMapsUrl`, `SiteContactName`, `SiteContactPhone`, `IsExternallyManaged: true`, `IsLiveVerified: false`.
- **AstraFlow CQRS:** `AddExternalLocationCommand`, `GetExternalLocationsQuery`.
- **Frontend / UX:** `LocationListView` and `LocationDrawer`. Badges external places with honest "Externally Managed" disclaimer.
- **PBAC & Scope:** `academy-locations.view`, `academy-locations.create`.
- **Acceptance Criteria:**
  - Fully functional in tenants where `Venue.Enabled = false`.
  - Zero dependencies on `FacilityOperations` or `ResourceSchedulingBooking`.

### Story ACAD-S1-03: Program Offerings & Term Capacity Delivery
- **Business Outcome:** Operator can publish seasonal or term delivery offerings tied to a branch, external location, and capacity cap.
- **Backend / Domain:** `ProgramOffering` aggregate. Properties: `ProgramId`, `BranchId`, `ExternalLocationId`, `StartDate`, `EndDate`, `CapacityLimit`, `CatalogPriceSnapshotId`.
- **AstraFlow CQRS:** `CreateProgramOfferingCommand`, `GetOfferingsByProgramQuery`.
- **Frontend / UX:** `OfferingCardGrid` with visual capacity indicators and term schedule parameters.
- **PBAC & Scope:** `academy-offerings.create`, `academy-offerings.update`.
- **Acceptance Criteria:**
  - Concurrency-safe capacity enforcement.
  - Archived offerings remain read-only with immutable history.

---

## Sprint 2: Athletes & Families (PartyKernel Integration & Safeguarding)

### Story ACAD-S2-01: Normalized Parent Phone Search & Deduplication
- **Business Outcome:** Receptionist can enter a parent phone or name to find existing family records before creating duplicate profiles.
- **Cross-Module Contract:** Calls `PartyKernel.SearchPartiesQuery` with Arabic name normalization and E.164 phone sanitization.
- **Backend / Domain:** `FindOrCreateFamilyCommand` in `Academy.Application`.
- **Frontend / UX:** `FamilySearchBeforeCreateDrawer` in `src/modules/academy/intake/athletes`.
- **PBAC & Scope:** `party.contacts.view`, `academy-enrollments.create`.
- **Acceptance Criteria:**
  - Submitting an existing parent phone surfaces existing guardian and siblings.
  - Cross-tenant candidate leakage is strictly prevented and tested.

### Story ACAD-S2-02: Athlete Profile & Multi-Sport Participation
- **Business Outcome:** An athlete can participate in multiple sports (e.g., Football and Swimming) under one canonical identity without duplicate accounts.
- **Cross-Module Contract:** References canonical `PartyId` in PartyKernel and attaches `AthleteSportParticipation` in Sports Core.
- **Backend / Domain:** `RegisterAthleteParticipationCommand`.
- **Frontend / UX:** `AthleteProfileCard` with multi-sport tags and history.
- **PBAC & Scope:** `academy-enrollments.view`, `sports.athletes.view`.
- **Acceptance Criteria:**
  - One athlete participating in 2 sports has 1 `AthleteProfile` and 2 `AthleteSportParticipation` records.

### Story ACAD-S2-03: Typed Relationships & Separate Payer Semantics
- **Business Outcome:** System records distinct semantics for legal guardian, emergency contact, authorized pickup, and financial payer.
- **Cross-Module Contract:** PartyKernel `PartyRelationship` (`Type: Guardian, Payer, Emergency, Pickup`).
- **Backend / Domain:** Adult self-payer flow vs minor child with separate corporate or third-party payer.
- **Frontend / UX:** `RelationshipPicker` with explicit role toggle.
- **Acceptance Criteria:**
  - An adult enrolling themselves requires zero guardian prompts.
  - A payer has no automatic right to read private coach technical trial evaluations.

### Story ACAD-S2-04: Minor Safeguarding & Purpose-Bound Field Protection
- **Business Outcome:** Protect minor athletes' personal information, medical notes, and private contact numbers.
- **Security Policy:** Server-side masking of national IDs, medical alerts, and private guardian contacts.
- **Acceptance Criteria:**
  - Coaches see only age category (e.g. "U11") and verified emergency phone during scheduled session windows.
  - CSV exports redact sensitive youth fields for non-safeguarding actors.

---

## Sprint 3: Trials, Enrollment & Finance Handoff (MVP Alpha Gate)

### Story ACAD-S3-01: Athlete Trial Intake & Scheduling
- **Business Outcome:** Receptionist schedules an evaluation trial session for an aspiring athlete.
- **Backend / Domain:** `Trial` aggregate. Properties: `AthletePartyId`, `ProgramOfferingId`, `ScheduledAtUtc`, `Status` (Scheduled, Evaluated, Accepted, Waitlisted, Cancelled).
- **AstraFlow CQRS:** `ScheduleTrialCommand`, `GetPendingTrialsQuery`.
- **Frontend / UX:** `TrialScheduleModal` and `TrialKanbanQueue`.
- **PBAC & Scope:** `academy-trials.create`, `academy-trials.view`.
- **Acceptance Criteria:**
  - Trial automatically alerts coach on daily dashboard.

### Story ACAD-S3-02: Technical Coach Trial Review & Admission Decision
- **Business Outcome:** Head Coach records technical trial evaluation score and admission recommendation.
- **Backend / Domain:** `SubmitTrialEvaluationCommand`. Validates actor has coaching/technical scope.
- **Frontend / UX:** `TrialEvaluationClipboard` on mobile and desktop.
- **PBAC & Scope:** `academy-trials.review` (**Denied to administrative clerks**).
- **Acceptance Criteria:**
  - Administrative staff cannot forge coach evaluations.
  - Evaluated trial transitions to `Accepted` or `Waitlisted` with auditable reason.

### Story ACAD-S3-03: Concurrency-Safe Enrollment & Capacity Lock
- **Business Outcome:** Admin accepts an enrolled athlete into a program offering with atomic capacity verification.
- **Backend / Domain:** `Enrollment` aggregate. Concurrency lock against offering capacity limit.
- **AstraFlow CQRS:** `AcceptEnrollmentCommand`.
- **Acceptance Criteria:**
  - Simultaneous submissions for the last available seat result in exactly 1 acceptance and 1 capacity conflict.

### Story ACAD-S3-04: Catalog Quote Snapshot & Asynchronous Finance Handoff
- **Business Outcome:** Accepting an enrollment creates an immutable quote in CatalogPricing and an invoice receivable in Finance.
- **Cross-Module Interaction:**
  1. Academy accepts enrollment → sets `Status = PendingFinance`.
  2. Emits `EnrollmentAcceptedDomainEvent` to Outbox.
  3. Finance handles event, issues invoice, and responds with `CustomerInvoiceId`.
  4. Academy updates enrollment to `Active`.
- **Failure Recovery:** If Finance is unreachable, enrollment remains in `PendingFinance` with a manual "Retry Finance Issuance" button. Duplicate calls are idempotent via `IdempotencyKey`.
- **Acceptance Criteria:**
  - Zero double billing under timeout or network retry.
  - Academy dashboard shows accurate financial state from Finance read projection.

### Story ACAD-S3-05: MVP Alpha End-to-End Full-Stack Verification
- **Gate Acceptance:** Complete end-to-end user journey executed in automated integration suite:
  `Setup Program → Find Parent & Child → Schedule Trial → Coach Review → Accept Enrollment → Finance Invoice Issued → Ready for Group Placement`.
