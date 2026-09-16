# SCRIPE Sports Operations OS — Master Roadmap & Execution Plan

> **Authoritative Master Execution Tracking Document**  
> **Status:** Active Execution Baseline  
> **Repository Governance:** Governed by [`AGENTS.md`](./AGENTS.md) and [`SCRIPE_Ultimate_Master_Blueprint.md`](./SCRIPE_Ultimate_Master_Blueprint.md)  
> **Target Release:** SCRIPE Sports Operations OS Release 1 (Facility Operations, Resource Scheduling & Booking, Multi-Sport Academy, Football Intelligence)

---

## 0. Executive Vision & Architecture Alignment

SCRIPE is transitioning from a modular enterprise foundation into the **SCRIPE Sports Operations OS**:

```
                              SCRIPE Sports Operations OS
                                          │
       ┌──────────────────────────────────┼──────────────────────────────────┐
       ▼                                  ▼                                  ▼
 ┌───────────────┐                  ┌───────────────┐                  ┌───────────────┐
 │ SCRIPE Venue  │                  │ SCRIPE Academy│                  │ SCRIPE Coach  │
 │ (Facility Ops │                  │ (Multi-Sport  │                  │ (Football     │
 │  & Booking)   │                  │  Operations)  │                  │  Intelligence)│
 └───────────────┘                  └───────────────┘                  └───────────────┘
```

### Inviolable Governance Principles
1. **Multi-Tenant Boundary:** Tenant is an independent commercial, security, and data boundary. Tenant context is strictly server-trusted via `ITenantContext`.
2. **Cross-Module Boundaries:** No cross-module EF navigation properties, foreign keys, direct SQL joins, or shared DbContexts. Modules communicate via stable IDs, domain events, integration contracts, and core abstractions.
3. **Multi-Sport First:** Academy Core is completely sport-neutral (Athletes, Programs, Offerings, Groups, Sessions, Attendance). Football-specific concepts live exclusively in the Football Intelligence module.
4. **Server-Side Truth:** All state transitions, booking conflict locks, edition gates, and permissions are validated and enforced server-side.

---

## 1. Master Execution Dependency Wave Map

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2A: FOUNDATION CLOSURE & OPERATING MODEL                             │
│ ├─ Custom Fields: Visibility Rules UI & Rule Evaluation (Step 1.1)          │
│ ├─ Custom Fields: Value-Type Conversion UI & Snapshots (Step 1.2)           │
│ ├─ Custom Fields: Field Definition Versions & Draft Drawer (Step 1.3)       │
│ └─ Organization Core, Party & Relationship Kernel, HRMS Linkages           │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2B: RESOURCE COMMERCE & FACILITY OPERATIONS                          │
│ ├─ Facility Topology: Sites, Buildings, Zones & Bookable Units (Step 2.1)   │
│ ├─ Resource Modes: Exclusive, Shared Capacity, Partitioned, Composite (2.2) │
│ ├─ Atomic Conflict Engine: Availability, Calendars & Blackouts (Step 2.3)   │
│ ├─ Reservations: Recurrence, Rolling Horizon & Block Bookings (Step 2.4)    │
│ ├─ Catalog & Pricing Operational Slice + Finance Invoicing Link (Step 2.5)  │
│ └─ Venue Web Portal: Multi-Resource Grid, Booking Wizard & Check-In (2.6)  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2C: MULTI-SPORT ACADEMY OPERATIONS                                   │
│ ├─ Sport & Discipline Registry + Athlete Profiles (Step 3.1)                │
│ ├─ Guardian, Payer & Safeguarding Architecture (Step 3.2)                   │
│ ├─ Programs, Offerings, Enrollment & Roster Management (Step 3.3)           │
│ ├─ Training Sessions & Venue Reservation Linkage (Step 3.4)                 │
│ ├─ Attendance Engine & Academy Fee Billing (Step 3.5)                       │
│ └─ Academy Web Portal & Performance Dashboard (Step 3.6)                    │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2D: FOOTBALL INTELLIGENCE SPECIALIZED PACK                           │
│ ├─ Football Positions, Formations & Pitch Zones (Step 4.1)                  │
│ ├─ Interactive Pitch Builder & Evaluation Templates (Step 4.2)              │
│ ├─ Position Trials, Scoring & Explainable Performance Insights (Step 4.3)  │
│ ├─ Flutter Coach App: Offline-First Architecture & Device Security (4.4)    │
│ └─ Coach Session Workflows, Evaluations & Sync Engine (Step 4.5)            │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2E: RELEASE 1 HARDENING, PILOT REHEARSALS & GO-LIVE                  │
│ ├─ Cross-Module E2E Scenarios & Concurrency Stress Testing (Step 5.1)       │
│ ├─ Strict Security Audit, Tenant Isolation & Multi-Provider Migrations (5.2)│
│ ├─ Bilingual Localization (EN/AR) & RTL Visual Quality Pass (Step 5.3)      │
│ └─ Pilot Tenant Onboarding, Seed Data & Operational Rehearsal (Step 5.4)    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Granular Step-by-Step Task Inventory & Execution Checklist

### Phase 2A — Foundation & Horizontal Kernel Closure

#### Step 1.1: Custom Fields — Visibility Rules Administration UI
- [x] **State & Scope:** Backend is 100% complete (4 endpoints, 9 guards, condition evaluator). Frontend requires administration UI. (COMPLETED)
- [x] **Frontend Deliverables:**
  - `FieldVisibilityRulesDialog.tsx`: Dialog allowing operators to add, edit, view, and delete dynamic visibility rules on a custom field.
  - `useFieldVisibilityRulesViewModel.ts`: React Query hook managing visibility rules and sibling fields, with monotone logic notes, unreadable alerts, and permission gating.
  - Rule Predicate Builder: Dynamic form for Operand Field, Operator (8 operators), Value (single, list, zero-arity), Priority, plus Advanced JSON mode.
  - Action integration in `CustomFieldListView.tsx` row actions and table.
- [x] **Verification:** 74 Vitest test suites (1081 tests) passing + backend dotnet build & frontend Next.js production build passing with 0 errors.

#### Step 1.2: Custom Fields — Value-Type Conversion UI
- [x] **State & Scope:** Backend is 100% complete (2 endpoints, conversion matrix, per-row snapshots, rollback). (COMPLETED)
- [x] **Frontend Deliverables:**
  - `ConvertValueTypeDialog.tsx`: Dialog providing target type selector, compatibility matrix preview (`Lossless`, `Lossy`, `Impossible`, `NoChange`), dynamic explanation notes, and explicit data loss confirmation checkbox (`confirmDataLoss`).
  - `useConvertValueTypeViewModel.ts`: React Query hook managing target field selection, client-side matrix preview, dry-run refusals table (`ownerEntityId`, `reason`), execution, and rollback.
  - Pure domain conversion classification helper `valueTypeConversion.ts` matching backend `ValueTypeConversion.cs`.
  - Integration with `CustomFieldsController` type change & rollback endpoints.
  - Action integration in `CustomFieldListView.tsx` row actions (`RefreshCcw` icon).
- [x] **Verification:** 5 dedicated Vitest test suites (25 unit tests) + 193 frontend test suites (2,238 tests passing) + backend `dotnet build` (0 errors) + Next.js `pnpm run build` (133/133 routes static generation passing with 0 errors).

#### Step 1.3: Custom Fields — Field Definition Versions & Drafts Drawer
- [x] **State & Scope:** Backend draft/publish/discard/chain endpoints exist. (COMPLETED)
- [x] **Frontend Deliverables:**
  - `FieldVersionHistoryDrawer.tsx`: Slide-out Radix UI Sheet component displaying full version chain timeline (`Draft`, `Published`, `Deprecated`, `Archived`), active draft management card (options count, rules count, isolation notices), and timeline badges with effective dates.
  - `useFieldVersionsViewModel.ts`: React Query hook managing target field selection, version history queries, create draft mutation, publish draft mutation (with automatic incumbent deprecation and cache invalidation), and discard draft mutation.
  - Permission constants: Added `CUSTOM_FIELD_PUBLISH: "custom-fields.publish"` in `permission-constants.ts`.
  - Service & Repository layer: Extended `ICustomFieldService`, `CustomFieldService`, `ICustomFieldRepository`, and `CustomFieldRepository` with `createFieldVersionDraft`, `publishFieldVersion`, and `discardFieldVersionDraft`.
  - Row action integration in `CustomFieldListView.tsx` with `GitBranch` icon and drawer mounting.
  - Full bilingual localization (English & Arabic) in `custom-field.en.ts` and `custom-field.ar.ts`.
- [x] **Verification:** 4 dedicated Vitest test suites (15 unit tests) + backend `dotnet build` (0 warnings, 0 errors) + Next.js Turbopack `pnpm run build` (133/133 static routes generated with 0 errors).

---

### Phase 2B — Resource Commerce & Facility Operations

#### Step 2.1: Facility Topology & Asset Hierarchy
- [ ] **Backend Deliverables (`FacilityOperations` Module):**
  - Entities: `Facility`, `Building`, `FacilityZone`, `BookableResource`.
  - Resource types: Football Pitch, Padel Court, Tennis Court, Basketball Court, Gym Studio, Swimming Lane, Meeting Room.
  - EF Core configurations, migrations across SqlServer, PostgreSql, and Oracle.
  - CQRS Commands & Queries for facility topology CRUD.
- [ ] **Frontend Deliverables:**
  - Facility topology manager sub-module in `@modules/venue/facilities`.
  - Interactive tree/card view of sites, buildings, and bookable resources.

#### Step 2.2: Bookable Resource Modes & Capacity Rules
- [ ] **Backend Engine:**
  - Mode support: `Exclusive` (single booking at a time), `SharedCapacity` (multiple bookings up to max capacity), `Partitioned` (parent pitch with sub-pitch units), `Composite` (multi-resource bundle).
  - Validation guards ensuring parent and child resources cannot be double-booked concurrently.

#### Step 2.3: Atomic Resource Conflict & Availability Engine
- [ ] **Backend Engine (`ResourceSchedulingBooking` Module):**
  - Entities: `ResourceSchedule`, `AvailabilityRule`, `BlackoutPeriod`, `MaintenanceWindow`.
  - Atomic Conflict Detection: SQL/DB-level concurrency lock preventing race conditions on simultaneous booking requests.
  - Rolling booking horizon enforcement.
- [ ] **Automated Tests:** Concurrent allocation stress tests (10+ simultaneous threads booking the same slot).

#### Step 2.4: Reservations, Recurrence & Block Bookings
- [ ] **Backend Engine:**
  - Entities: `ReservationSeries`, `ReservationOccurrence`, `BlockBookingAgreement`.
  - State Machine: `Draft` -> `Pending` -> `Confirmed` -> `CheckedIn` -> `Completed` / `Cancelled` / `NoShow`.
  - Recurrence calculator: Daily, Weekly, Custom interval generation.

#### Step 2.5: Catalog, Pricing & Finance Minimum Slices
- [ ] **Catalog & Pricing Module:** Price books, peak/off-peak hourly rates, member discounts, tax calculation snapshots.
- [ ] **Finance Module Linkage:** Automatic invoice creation upon reservation confirmation, payment capture, and deposit tracking.

#### Step 2.6: Venue Web Portal Workflows
- [ ] **Frontend Deliverables:**
  - Multi-resource interactive schedule grid (Day, Week, Resource matrix).
  - Operator-assisted Booking Wizard (Resource -> Time Slot -> Customer -> Pricing -> Confirm).
  - Fast Check-In / Operational Closure dashboard.

---

### Phase 2C — Multi-Sport Academy Operations

#### Step 3.1: Sport Registry & Athlete Profiles
- [ ] **Sports Core & Academy Modules:**
  - Multi-sport discipline taxonomy (Football, Padel, Tennis, Swimming, Martial Arts, Basketball, Gymnastics).
  - `AthleteProfile` entity with medical flags, skill level, date of birth, emergency contacts.

#### Step 3.2: Guardian, Payer & Safeguarding Management
- [ ] **Party & Academy Linkage:** Guardian linkage, authorized pickup persons, safeguarding consent flags, GDPR/COPPA youth data protection rules.

#### Step 3.3: Programs, Offerings, Enrollment & Rosters
- [ ] **Academy Core:**
  - `Program` -> `ProgramOffering` (Term/Semester/Camp) -> `TrainingGroup` (U9, U11, Elite, Recreational).
  - `Enrollment` state machine (`Applied`, `Active`, `Waitlisted`, `Graduated`, `Withdrawn`).

#### Step 3.4: Training Sessions & Facility Booking Linkage
- [ ] **Session Engine:**
  - `TrainingSession` (Coaching plan, drills, objectives, coaches assigned, athlete roster).
  - Cross-module link to `ReservationOccurrence` for facility time allocation.

#### Step 3.5: Attendance Engine & Academy Fee Billing
- [ ] **Attendance Tracking:**
  - Fast attendance roster (Present, Absent, Late, Excused, Injured).
  - Recurring subscription/term tuition billing via Finance module.

#### Step 3.6: Academy Web Portal
- [ ] **Frontend Deliverables:**
  - Academy dashboard, program catalog, athlete roster manager, session attendance view.

---

### Phase 2D — Football Intelligence Specialized Pack

#### Step 4.1: Football Taxonomy & Positional Framework
- [ ] **Football Intelligence Domain:**
  - Positions taxonomy: 11-a-side, 7-a-side, 5-a-side positions (GK, CB, LB, RB, DM, CM, AM, LW, RW, ST).
  - Position families & tactical role styles (e.g. Inverted Wingback, Box-to-Box, Target Man).
  - Formations library: 4-3-3, 4-2-3-1, 3-5-2, 4-4-2, 3-4-3.

#### Step 4.2: Interactive Pitch Builder & Evaluation Templates
- [ ] **Interactive Visual Component:**
  - Interactive 2D Pitch Builder for formation drag-and-drop, player assignment, and zone heatmaps.
  - Position-specific metric evaluation templates.

#### Step 4.3: Position Trials & Explainable Scoring Engine
- [ ] **Evidence & Scoring Logic:**
  - `PositionTrial` evaluation workflow with multi-coach rating aggregation.
  - Explainable scoring engine with confidence weighting and head-coach review approval step.

#### Step 4.4: Flutter Coach App — Offline-First Architecture
- [ ] **Mobile Foundation:**
  - Flutter application setup (`SCRIPE-Mobile`).
  - Local database (Isar/SQLite) for complete offline session & attendance logging.
  - Idempotent bidirectional sync queue with conflict resolution.

#### Step 4.5: Flutter Coach Workflows
- [ ] **Mobile Screens:**
  - Daily session agenda, 1-tap attendance marking, live player evaluation, drill review, matchday lineup.

---

### Phase 2E — Hardening, Observability & Release 1 Launch

#### Step 5.1: End-to-End Integration & Multi-Module Scenarios
- [ ] Complete workflow testing: Venue Booking -> Academy Session -> Coach Evaluation -> Invoice Generation.
- [ ] Concurrent booking stress testing and database deadlock verification.

#### Step 5.2: Security & Multi-Provider Database Audit
- [ ] Tenant data isolation verification across all module queries.
- [ ] Run migration tests on SQL Server, PostgreSQL, and Oracle.

#### Step 5.3: Bilingual Localization (EN/AR) & RTL Audit
- [ ] 100% bilingual locale dictionary parity check across all modules.
- [ ] Visual RTL layout verification for Arabic users.

#### Step 5.4: Pilot Deployment & Operational Rehearsal
- [ ] Pilot tenant onboarding with sample facility and multi-sport academy seed data.
- [ ] Release dry-run and rollback verification.

---

## 3. Current Implementation Target: Step 1.3

Following the authority dependency order, the current highest-priority task is **Step 1.3: Custom Fields — Field Definition Versions & Drafts Drawer**.

### Execution Plan for Step 1.3:
1. **Explore & Verify Server Endpoints:** Inspect `FieldVersionsController.cs` / `CustomFieldsController.cs` (GetVersions, CreateDraft, PublishDraft, DiscardDraft) and DTO contracts.
2. **Build Data Layer:** Implement TypeScript service and repository methods in `@modules/custom-fields/custom-field`.
3. **Build Presentation Layer:** Create `FieldVersionHistoryDrawer.tsx` with version timeline diffs, draft editing state, publish/discard actions, and bilingual locales (EN/AR).
4. **Wire to Custom Field List:** Mount drawer in `CustomFieldListView.tsx` and connect the `History` action trigger.
5. **Verify:** Run frontend and backend builds and test suites.

---


*This document is the living execution plan for SCRIPE Sports Operations OS. Update status checkboxes as steps are implemented and verified.*
