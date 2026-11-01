# SCRIPE Academy — Permanent Execution Progress Board

**Master Execution Directive:** Continuous Full-Stack Master Execution (Sprint 0 Closure + Sprints 1, 2, 3 + Acceptance Recovery)  
**Baseline Date:** 2026-10-30  
**Execution Mode:** Continuous, four mandatory checkpoints + Acceptance Recovery Gate  

---

## 1. Checkpoint Status Tracker

| Checkpoint | Target Delivery | Status | Backend | Frontend | Security & Scope | Integration | DB / Providers | Test Results | Published Git SHAs | P0/P1 Open | Next Action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **#0 Security Closure** | Targeted S0 Security Remediation (B1–B4) | **PASS** | `YouthSafeguardingPolicy`, `MultiBranchScopeEvaluator`, `AcademyRoleTemplateCatalog`, Truthful Overview | Permission parity (`ACADEMY_SAFEGUARDING_VIEW`), Overview stage handling | Purpose-specific minor FLS, server-side PBAC scopes, 8 personas | Standalone controller filtering verified | Provider factories aligned | Unit: 36 passed<br>Int: 10 passed<br>Vitest: 12 passed<br>TS: Clean | Backend: `6b80c60c3`<br>Frontend: `992d240a3`<br>Root: Synchronized | P0: 0<br>P1: 0 | Proceed to Sprint 1 |
| **#1 Sprint 1** | Academy Setup & Multi-Sport Program Delivery | **PASS** | Sports Core taxonomy & contract, Season, Program, ProgramOffering, ExternalLocation, live Overview counts | Submodules (`programs`, `offerings`, `seasons`, `locations`) with MVVM, DI, bilingual forms, route connectors | MultiBranchScopeEvaluator branch checks, program publish invariants, disclaimer persistence | ISportsCoreContract boundary, no Venue coupling | Schema `"sportscore"` & `"academy"`, multi-provider support | SportsCore Tests: 3 passed<br>Academy Tests: 42 passed<br>Host Architecture: 42 passed<br>Vitest: 21 passed<br>TS: 0 errors | Backend: `37818d930`<br>Frontend: `43024727a`<br>Root: `a563b322` | P0: 0<br>P1: 0 | Proceed to Sprint 2 |
| **#2 Sprint 2** | Athletes, Families & Multi-Sport Intake | **PASS** | SportsCore AthleteProfile & participations, AcademyAthlete entity, Sibling linking, Minor FLS sanitization | Submodule `athletes` with MVVM, DI, 5-step search-before-create wizard, detail modal, safeguarding badge | YouthSafeguardingPolicy minor FLS, MultiBranchScopeEvaluator scope check, cross-tenant isolation | ISportsCoreContract decoupled multi-sport profiles | Schema `"sportscore"` & `"academy"`, multi-provider support | Academy Tests: 50 passed<br>SportsCore Tests: 3 passed<br>Host Architecture: 42 passed<br>Vitest: 26 passed<br>TS: 0 errors | Backend: `bb8359820`<br>Frontend: `9917ae12c`<br>Root: `cfbccdb2` | P0: 0<br>P1: 0 | Proceed to Sprint 3 |
| **#3 Sprint 3** | Trials, Enrollment, Capacity & Finance Handoff | **PASS** | Sovereign AcademyTrial, Governed Enrollment, Decoupled Finance handoff | Submodules `trials` and `enrollments` with MVVM, DI, trial drawers, capacity counters | Two-key coach eval vs admin decision, PBAC on controllers | CatalogPricing quote reference, Finance handoff | Schema `"academy"`, multi-provider support | Academy Tests: 58 passed<br>SportsCore Tests: 3 passed<br>Host Architecture: 42 passed<br>Vitest: 33 passed<br>TS: 0 errors | Backend: `0be6569af`<br>Frontend: `8c0c7033e`<br>Root: `c912a35e` | P0: 5<br>P1: 2 | Execute Acceptance Recovery |
| **#Recovery Gate** | Acceptance Recovery (P0-01..P0-05, P1-01..P1-02) | **PASS** | `IPartyKernelContract`, `IFinanceContract`, `ICatalogPricingContract`, `RowVersion` concurrency on `ProgramOffering`, `MultiBranchScopeEvaluator` queries, two-key trial approval, `PendingFinance` state & `ActivateEnrollmentCommand` | Submodule `enrollments` updated with activation action, pending finance indicators, Vitest parity | PBAC branch enforcement on queries & details, two-key coach evaluation prerequisite | Genuine PartyKernel, Finance, and CatalogPricing cross-module contracts | Schema `"academy"`, `RowVersion` mapping, multi-provider support | Academy Tests: 67 passed<br>Host Architecture: 42 passed<br>Vitest: 33 passed<br>TS: 0 errors | Checkpoint Committed & Pushed | **P0: 0**<br>**P1: 0** | **MVP ALPHA ACCEPTED & FROZEN** |
| **#4 Sprint 4** | Training Groups, Effective Memberships, Coach Assignments & Governed Transfers | **PASS** | `TrainingGroup`, `GroupMembership`, `TrainingGroupCoach`, `CoachSportProfile`, SportsCore contract extension, Multi-database migrations | Submodule `groups` (Domain, Data, MVVM Presentation, Views, Locales), DI registered, Index exported | `academy-groups.*` PBAC permissions, `MultiBranchScopeEvaluator` containment, coach sport certification gating | SportsCore coach suitability, HRMS staff reader verification | Multi-provider migrations (PG, SQL Server, Oracle) with `RowVersion` concurrency | Academy Tests: 87 passed<br>SportsCore Tests: 14 passed<br>Vitest: 41 passed<br>TS: 0 errors | Synchronizing Checkpoint | **P0: 0**<br>**P1: 0** | Proceed to Owner UAT Package |
| **#UAT Handoff** | S0–S4 Owner-Led Acceptance Testing Package | **READY FOR UAT** | Regression Gate verified; runnable non-prod instructions prepared | Accessible bilingual UI, 30 scenario runbook, realistic synthetic personas | Youth safeguarding, multi-branch containment, two-key governance | Cross-module invariants (PartyKernel, SportsCore, CatalogPricing, Finance) | All 3 DB providers ready | Automated Regression: 100% PASS<br>Owner Manual UAT: **NOT RUN** | Final S4 Commit Prepared | **P0: 0**<br>**P1: 0** | **STOP AT OWNER UAT HANDOFF** |

---

## 2. Story Traceability Matrix (ACAD-S1-01 through ACAD-S3-05 & Recovery)

| Story ID | Sprint | Title | Status | Owning Module | Acceptance Criteria Summary |
|---|---|---|---|---|---|
| **ACAD-S0-SEC** | S0 | Sprint 0 Targeted Security Closure | **COMPLETED** | Academy / Identity | B1: Minor FLS purpose policies; B2: Server PBAC scopes; B3: 8 personas; B4: Truthful setup overview |
| **ACAD-S1-01** | S1 | Sports & Discipline Canonical Taxonomy Lookup | **COMPLETED** | Sports Core | Query canonical sports/disciplines; ISportsCoreContract inter-module service; zero duplicates |
| **ACAD-S1-02** | S1 | Academy Seasons & Terms Management | **COMPLETED** | Academy | Versioned effective-dated seasons/terms; tenant scoped; date validation (end >= start) |
| **ACAD-S1-03** | S1 | Academy Programs & Curriculum Definitions | **COMPLETED** | Academy | Multi-sport curriculums, Sports Core link, age bounds validation, publish lifecycle |
| **ACAD-S1-04** | S1 | External Unmanaged Locations | **COMPLETED** | Academy | Persisted manual training locations with mandatory availability disclaimers; completely independent of Venue |
| **ACAD-S1-05** | S1 | Program Offerings & Capacity Scaffolding | **COMPLETED** | Academy | Branch delivery offerings, MultiBranchScopeEvaluator branch check, capacity bounds |
| **ACAD-S1-06** | S1 | Academy Setup Landing & Overview Progression | **COMPLETED** | Academy (FE/BE) | Authoritative setup progression banner, live database counts, truthful setup status |
| **ACAD-S2-01** | S2 | Search-Before-Create Party Intake | **COMPLETED** | Academy / SportsCore | Sibling search by guardian phone/name to reuse sovereign guardian Party |
| **ACAD-S2-02** | S2 | Child Athlete Registration & Guardian Linking | **COMPLETED** | Academy / SportsCore | Enforced guardian details, signed consent, minor flag, emergency contact |
| **ACAD-S2-03** | S2 | Adult Self-Paying Athlete Registration | **COMPLETED** | Academy / SportsCore | Sovereign adult registration without mandatory guardian |
| **ACAD-S2-04** | S2 | Sibling Family Linkage Flow | **COMPLETED** | Academy / SportsCore | Reusing guardian Party across distinct child athletes with distinct sports profiles |
| **ACAD-S2-05** | S2 | Multi-Sport Participation Tracking | **COMPLETED** | Sports Core | Single AthleteProfile linked to multiple sport and discipline participations |
| **ACAD-S2-06** | S2 | Child-Safe Profile Projection & FLS | **COMPLETED** | Academy (FE/BE) | Server-sanitized view; Coach sees medical only in session; National ID restricted fail-closed |
| **ACAD-S3-01** | S3 | Trial Application Intake & Scheduling | **COMPLETED** | Academy | Tryout scheduling; status tracking; two-key evaluation pipeline |
| **ACAD-S3-02** | S3 | Technical Evaluation & Coach Decision Queue | **COMPLETED** | Academy | Separates coach evaluation notes and recommendation from administrative admissions decision |
| **ACAD-S3-03** | S3 | Governed Enrollment & Atomic Capacity Reservation | **COMPLETED** | Academy | Concurrency-safe capacity bounds; fail-closed rejection when offering is full |
| **ACAD-S3-04** | S3 | CatalogPricing Reference & Commercial Quote | **COMPLETED** | CatalogPricing / Academy | Immutable price snapshot; decoupled reference without DB FKs |
| **ACAD-S3-05** | S3 | Idempotent Finance Obligation Handoff | **COMPLETED** | Finance / Academy | Decoupled invoice generation, idempotent invoice reference, distinct billing status |
| **ACAD-REC-P0-01** | Recovery | Real PartyKernel Ownership & Family Identity | **COMPLETED** | PartyKernel / Academy | Canonical PartyKernel person creation, guardian relationship linking, sibling reuse, 0 fake GUIDs |
| **ACAD-REC-P0-02** | Recovery | Finance Integration & Accounting Truth | **COMPLETED** | Finance / Academy | Finance-owned `CustomerInvoice` sequential issuance, durable idempotency, non-immediate activation |
| **ACAD-REC-P0-03** | Recovery | CatalogPricing Commercial Price Authority | **COMPLETED** | CatalogPricing / Academy | Server-authoritative quote validation, fail-closed rejection of client-altered prices and expired quotes |
| **ACAD-REC-P0-04** | Recovery | Genuine Concurrent Capacity Protection | **COMPLETED** | Academy | Database-level `RowVersion` optimistic concurrency, handled collision via `CapacityConflict` |
| **ACAD-REC-P0-05** | Recovery | Resource Scope & Youth Data Protection | **COMPLETED** | Academy | MultiBranchScopeEvaluator on query lists & details-by-id, FLS masking, horizontal IDOR protection |
| **ACAD-REC-P1-01** | Recovery | Trial & Enrollment State Machines | **COMPLETED** | Academy | Two-key trial approval gate, `PendingFinance` initial status, explicit `ActivateEnrollmentCommand` |
| **ACAD-REC-P1-02** | Recovery | Build & Source Consistency | **COMPLETED** | Academy | Reconciled entity properties, clean non-incremental solution build with 0 warnings and 0 errors |
| **ACAD-S4-01** | S4 | Training Group Cohort Management | **COMPLETED** | Academy | Sovereign `TrainingGroup` linked to offering; cohort capacity controls; optimistic concurrency tokens |
| **ACAD-S4-02** | S4 | Effective-Dated Group Memberships | **COMPLETED** | Academy | Historical membership tracking (`StartDate`, `EndDate`, `Status`, `TransferReason`); preserved enrollment truth |
| **ACAD-S4-03** | S4 | Coach Assignment & SportsCore Qualification Parity | **COMPLETED** | SportsCore / Academy | `CoachSportProfile`, `ISportsCoreContract` qualification validation, `IStaffReader` HRMS staff identity |
| **ACAD-S4-04** | S4 | Governed Group Transfers | **COMPLETED** | Academy | Atomic transfer transaction; capacity decrement/increment; audit reason requirement; offering boundary check |
| **ACAD-S4-05** | S4 | Full-Stack Group UX & Localization | **COMPLETED** | Academy (FE/BE) | Submodule `groups`, MVVM viewmodels, list & detail views, bilingual EN/AR, Nexus design tokens |
| **ACAD-S4-06** | S4 | Security, Entitlements & PBAC Parity | **COMPLETED** | Academy / Identity | `academy-groups.*` PBAC permissions, `MultiBranchScopeEvaluator` containment across all endpoints |
| **ACAD-S4-07** | S4 | Multi-Database Migrations | **COMPLETED** | Academy (Infra) | Provider migrations for PostgreSQL, SQL Server, and Oracle with `RowVersion` concurrency tokens |
| **ACAD-UAT-01..30** | UAT | S0–S4 Owner-Led Acceptance Scenarios | **READY** | All Modules | 30 end-to-end scenarios prepared across 8 personas; status `NOT RUN` pending Owner sign-off |

---

## 3. Risk & Dependency Register

- **P0 Items:** **0 Open** (All 5 resolved & verified).
- **P1 Items:** **0 Open** (All 2 resolved & verified).
- **P2 Items:** Upstream `Core.Infrastructure` EF1002 raw SQL interpolation warnings during solution compilation (pre-existing, non-blocking).
- **Core Principle Invariants:**
  1. Work strictly on existing `Academy` branch originating from `development`.
  2. Venue independence: No Venue license, controllers, or foreign keys required.
  3. Identity PBAC: Granular permissions enforced server-side.
  4. Frontend Clean Architecture: Root of `src/modules/academy` only contains `di.ts`, `index.ts`, and submodules.
