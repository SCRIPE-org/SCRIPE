# SCRIPE Academy — Domain Ownership Matrix & Architecture Decision Records (ADRs)

**Date:** 2026-10-24  
**Status:** Approved & Implemented for Sprint 0  

---

## 1. Canonical Domain Ownership Matrix

To eliminate shadow models, duplicate records, and architectural drift, the following matrix establishes the **single source of truth** for every domain concept across SCRIPE:

| Domain Aggregate / Concept | Canonical Owner | Boundary Contract & Integration Rules | Forbidden Anti-Patterns |
|---|---|---|---|
| **Tenant, User, Role, Grants** | **Identity** | Evaluates active tenant, PBAC grants, and scoped claims. Emits JWT context. | No Academy-owned `User` table; no role-name bypasses (`if role == "Coach"`). |
| **Branch, Campus, Site Structure** | **OrganizationCore** | Defines organizational hierarchy and physical branches (`BranchId`, `SiteId`). | No Academy-owned branch registry; no shadow campus tables. |
| **Staff Employment, Home Branch** | **HRMS** | Owns `StaffMember`, employment contract, qualifications, competencies, and primary home branch. | No Academy staff table. A coach has exactly ONE home branch in HRMS, but may receive explicit Academy session/group assignments across branches. |
| **Person, Contact, Relationships** | **PartyKernel** | Canonical identity for all human beings. Owns deduplication, phone/email, and typed relationships: `Guardian`, `Sibling`, `EmergencyContact`, `AuthorizedPickup`, `Payer`. | **Strictly prohibited:** No `AthletePerson` or `AcademyGuardian` shadow tables. Academy references `AthletePartyId`, `GuardianPartyId`, `PayerPartyId` (`Guid`). |
| **Sport, Discipline, Athletic Profile** | **Sports Core** | Sport-neutral athletic identity: `Sport`, `Discipline`, `AthleteProfile`, `AthleteSportParticipation`, generic developmental milestones. | No sport duplication inside Academy. An athlete participating in both Football and Swimming has ONE `AthleteProfile` with multiple `AthleteSportParticipation` records. |
| **Program, Offering, Intake** | **Academy Operations** | Program curriculum, term/seasonal `ProgramOffering`, `Trial`, `Enrollment`, operational intake policies. | Not a sales CRM pipeline (`TenantCRM`). No pricing calculation logic inside Academy. |
| **Groups, Rosters, Sessions** | **Academy Operations** | `TrainingGroup`, `GroupMembership` (effective-dated), `TrainingSession`, `SessionAttendance`, coach assignments, substitute coaches. | A training session is NOT a Venue reservation. Session attendance is owned by Academy operations. |
| **External Training Locations** | **Academy Operations** | `ExternalLocation` entity (`IsExternallyManaged: true`, `Verified: false`). Captures external rented pitches/pools without Venue dependency. | No Venue reservation secretly required for an external site. No unverified third-party availability claims. |
| **Internal Venue Resource Link** | **Venue (Facility / Booking)** | When Venue pack is enabled in the same tenant, an Academy `TrainingSession` may store an optional `VenueReservationId` (`Guid`). | No cross-module FKs, joins, or DBContext coupling. |
| **Commercial Fees & Quotes** | **CatalogPricing** | Commercial fee plans, term tariffs, sibling discount rules, and immutable price quote snapshots (`PriceSnapshotId`). | No price calculation engines or mutable currency math inside Academy. |
| **Invoices, Payments, Receipts** | **Finance** | Customer invoices, receivables, payment recording (cash/transfer/gateway), payment allocations, receipts, refunds. | Academy NEVER marks an invoice paid, nor does it keep a shadow money balance. Academy consumes Finance read projections. |
| **Capability Packs & Quotas** | **Entitlements** | `Academy.Enabled`, `Academy.MaxAthletes`, `Academy.MaxPrograms`, `Academy.MaxTrainingGroups`. | No `TenantType = Academy` enum. Tenant capability is dynamically composed via Entitlements. |
| **Football Intelligence Tactics** | **Football Intelligence** | Football positions, tactical pitch layouts, formations, position trials, drills. | Not part of Academy core. Completely separate add-on pack. |

---

## 2. Blueprint Drift Reconciliation & Resolution

### Reconciliation 1: Ownership of TrainingSession and SessionAttendance
- **Historical Blueprint Drift:** The specialized Academy research companion placed `TrainingSession` and `SessionAttendance` under `SportsCore`, whereas the canonical SCRIPE Master Blueprints and Release 1 architecture described training sessions as recurring operational schedules of Academy programs, linked directly to group rosters and coach attendance registers.
- **Architectural Resolution:**
  - `Sports Core` is strictly dedicated to sport-neutral athletic definitions and developmental records (`Sport`, `Discipline`, `AthleteProfile`, `AthleteSportParticipation`, generic skill benchmarks).
  - `Academy Operations` owns `TrainingSession` and `SessionAttendance` because sessions are operational occurrences derived from `TrainingGroup` terms, subject to group capacity, operational coach substitution, and attendance registers.
  - Neither `TrainingSession` nor `SessionAttendance` will be created in Sprint 0; both are scheduled for Sprint 5 and Sprint 6 respectively.

### Reconciliation 2: Design System Tokens (Violet vs Nexus `--nx-*`)
- **Historical Blueprint Drift:** Older marketing briefs mentioned violet accents, whereas current repository governance (`AGENTS.md`) mandates the **Nexus Design System** using `--nx-*` tokens (`--nx-ground`, `--nx-surface`, `--nx-raised`, `--nx-ink`, `--nx-line`, and semantic `--nx-accent` / Signal Lime).
- **Architectural Resolution:**
  - SCRIPE Academy implements code strictly matching the authoritative `development` baseline: **Nexus semantic tokens only**. Zero hardcoded hexes, zero legacy violet overrides, zero resting card shadows.

---

## 3. Architecture Decision Records (ADRs)

### ADR-ACAD-001: Bounded Context Boundaries: Academy Operations vs Sports Core vs Football Intelligence
- **Context:** SCRIPE must support multi-sport academies with modular capability licensing.
- **Decision:** Establish three isolated bounded contexts:
  1. `Sports Core`: Pure athletic identity and sport taxonomy.
  2. `Academy Operations`: Bounded context for program enrollment, cohort placement, and session delivery.
  3. `Football Intelligence`: Separate domain pack for tactical analysis and football position trials.
- **Consequences:** Academy operates seamlessly for swimming, gymnastics, tennis, padel, and football without depending on Football Intelligence.

### ADR-ACAD-002: Sovereign Academy Operations without Venue Dependency
- **Context:** Many academies operate at rented municipal pitches or school pools without owning physical facilities.
- **Decision:** Academy introduces `ExternalLocation` as a first-class operational primitive. Training sessions can be scheduled at external locations without requiring Venue records, facility profiles, or reservation blocks. Optional Venue integration uses opaque `Guid` references only when Venue pack is enabled.
- **Consequences:** Tenants with `Academy.Enabled = true` and `Venue.Enabled = false` have 100% operational autonomy.

### ADR-ACAD-003: PartyKernel as Sole Canonical Identity Authority
- **Context:** Youth sports involve complex guardian, sibling, emergency contact, and payer graphs.
- **Decision:** All human identities (athletes, guardians, payers, emergency contacts) originate and reside in `PartyKernel`. Academy stores only logical GUID foreign keys (`AthletePartyId`, `GuardianPartyId`, `PayerPartyId`).
- **Consequences:** Search-before-create prevents duplicate parent/child records across multiple sports. Children do not require Identity user accounts.

### ADR-ACAD-004: Financial Handoff and Asynchronous Recovery
- **Context:** Enrolling an athlete requires financial obligation creation in `Finance` via a `CatalogPricing` quote snapshot.
- **Decision:** Academy does not participate in distributed transactions. When an enrollment is accepted, Academy sets status to `PendingFinance` and requests invoice issuance from `Finance`. If Finance is unavailable, the enrollment remains in retriable `PendingFinance` state without rolling back athlete data.
- **Consequences:** High system resilience, idempotent retry semantics, and strict financial audit compliance.
