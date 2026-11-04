# SCRIPE Decision-Grade Ecosystem Architecture & Readiness Audit

**Status:** Decision-Grade Assessment  
**Date:** 2026-10-06  
**Objective:** Evaluate architectural maturity, release readiness, and debt based strictly on codebase reality. Define module ownership, map missing capabilities for Release 1, and chart the path forward without speculative overengineering.

---

## A. Executive Verdict

The SCRIPE modular monolith foundation is structurally sound, leveraging a strict DDD layout, unified DI containers, and a robust EF Core Outbox pattern. However, the ecosystem suffers from severe semantic bloat in the `Entitlements` module (which acts as a God Module capturing CRM, Onboarding, and Analytics) and critical architectural debt in `Venue` (where a "flat reservation" trap blocks recurring booking logic). 
- **Release 1 Readiness:** Venue is **NOT** ready for Release 1. The reservation state machine is truncated, and recurrence/series abstractions are missing.
- **Architectural Integrity:** Domain event flows are highly mature. However, the frontend is actively violating core boundaries by centralizing API endpoints, and integration tests fail to validate multi-provider parity (only testing PostgreSQL). 
- **Bottom Line:** The engineering priority must shift from horizontally spanning more modules to aggressively resolving Venue's flat reservation debt, extracting CRM from Entitlements, and enforcing frontend endpoint isolation.

---

## B. Evidence and Methodology

This audit was conducted via a strict **CODE REALITY FIRST** methodology. Subagents performed deep inspections of `d:\01_PROJECTS\SCRIPE`.
- **Backend Inspected:** 17 module directories, csproj files, DbContext configurations, `Infrastructure/DependencyInjection.cs`, Outbox events, integration tests (`TestWebApplicationFactory.cs`), test counts (792 files), and concurrency tokens (`RowVersion`).
- **Frontend Inspected:** 12 module directories, `di.ts` containers, routing, locale boundaries, UI component usage, and API endpoint registries.
- **Documentation Compared:** Assessed against the `Ultimate Master Blueprint` and `Facility Operations & Booking MVP Execution Blueprint`.

---

## C. Current Module Map

| Module | Actual Purpose Based on Code | Completeness |
|---|---|---|
| **Analytics** | Barebones (`AnalyticsDailyMetric`, `AnalyticsEvent`). | Stub |
| **CatalogPricing** | Unverified depth. | Stub/Partial |
| **Communication** | Notification dispatch events. | Partial |
| **Compliance** | Audit/compliance events. | Partial |
| **CustomFields** | Dynamic schema injection, dual-write tests. | Mature |
| **Entitlements** | Bloated God Module. Houses Subscriptions, CRM (Leads), Onboarding, Analytics. | Mature but Architecturally Flawed |
| **Finance** | Operational Finance (`CustomerInvoice`, `PaymentReceipt`, `Refunds`). No GL. | Partial |
| **Hrms** | Employee registry (`StaffMember`, `EmploymentRecord`). Missing leaves/payroll. | Partial |
| **Identity** | Auth/User management + UI config leakage. | Mature |
| **Integrations** | Webhook orchestration. | Partial |
| **Marketplace** | Ecosystem extensions. | Partial |
| **Media** | Asset storage. | Partial |
| **OrganizationCore** | Internal Tenant Structure (`Branch`, `Department`). | Partial |
| **PartyKernel** | Real-world semantic registry (`Party`, `Person`, `Org`, `ContactPoint`). | Mature |
| **Plugins** | Extensibility points. | Partial |
| **Venue** | Facility, Capacity, Holds. Flat Reservations. | Partial (R1 Blocker) |
| **WorkManagement** | Minimal Task system (`WorkItem`). | Stub |

---

## D. Dependency Map

- **PartyKernel** is the bottom layer. It has no dependencies.
- **Identity**, **CRM (currently in Entitlements)**, **Venue**, and **Finance** point to `PartyKernel` via `PartyId`.
- **Identity** depends asynchronously on **Entitlements** (consumes `SubscriptionCanceledEvent`).
- **Venue** depends synchronously on **Identity/Entitlements** for authorization and asynchronously on **Finance** for invoicing (though the `ReservationCommercialSnapshotBoundEvent` handoff is unbuilt).
- **Frontend Modules** heavily depend on `core/ui` but are illegally coupled via `core/config/api-endpoints/`.

---

## E. Module-by-Module Deep Audit

- **Venue (Backend/Frontend):** `VenueProfile`, `Facility`, `SchedulableResource`, `CapacityBucket` exist. The frontend has `venue-profile` and `operations-calendar` sub-modules. However, `ReservationSeries`, `ResourceDependency`, and block-agreements are missing.
- **Entitlements:** Contains `TenantPlan`, `UserSubscription`, but also `PlatformLead`, `LeadActivity`, `PendingSignupSession`, `CommissionInvoice`.
- **Finance:** Contains `CustomerInvoice`, `RecordedPayment`, `PaymentRefund`. No double-entry accounting elements (GL, Chart of Accounts). This is correct for operational finance.
- **Hrms:** Contains `StaffMember`, `EmploymentRecord`. Does not contain leave tracking or payroll integrations.
- **PartyKernel:** Contains `Party`, `PartyOrganization`, `PartyPerson`, `PartyRole`. Clean implementation.
- **CustomFields:** Tested heavily with Testcontainers for dual-write scenarios.
- **Frontend Shared Core:** Beautifully isolated locales, but heavily centralized API endpoints (`identity.endpoints.ts`).

---

## F. Party / Identity / CRM / HRMS Semantic Model

**Current Model (Flawed):**
`Entitlements` manages `PlatformLead` -> converts to `Identity.User` and `Tenant`. `PartyKernel` exists but is disconnected from the sales funnel. `Hrms.StaffMember` exists independently.

**Recommended Corrections:**
1. **Identity** = Auth/Login.
2. **PartyKernel** = Canonical real-world entity (`PartyPerson`, `PartyOrganization`).
3. **Crm** (New Module) = Manages `Lead`, `Opportunity`, `Activity`. References `PartyKernel` for contacts.
4. **Hrms** = Manages `StaffMember`. References `PartyKernel` for the actual person.
*Do NOT merge Party into CRM. Do NOT merge Hrms into Identity.*

---

## G. CRM Architecture Assessment

**Current State:** CRM logic is trapped inside `Entitlements` and strictly tied to a `Lead -> Tenant` conversion flow.
**Assessment:** This flow is too rigid. SCRIPE will sell custom ERPs, consulting, and Venue integration projects, not just SaaS subscriptions.
**Recommendation:** Extract a reusable enterprise `Crm` module spanning `Leads`, `Opportunities`, `Pipelines`, `Activities`.
- **Lead / Party Lifecycle:** A raw `Lead` is captured. Upon qualification, it resolves into a `PartyKernel.PartyPerson/Organization` + `Crm.Opportunity`.
- **Fulfillment:** When a SaaS Opportunity is "Won", it provisions a Tenant via an event. When a Custom ERP Opportunity is "Won", it provisions a Project in WorkManagement.

---

## H. Workflow / WorkManagement Assessment

**Current State:** There is **NO** `Workflow` module in the codebase. `WorkManagement` contains only a minimal `WorkItem` entity.
**Assessment:** The lack of a generalized Workflow engine is currently acceptable. Over-engineering a BPM engine now is dangerous. 
**Recommendation:** Keep `WorkManagement` strictly for generic domain-agnostic checklists/tasks. Do NOT build a generic Workflow approval engine until a concrete Release 1 journey (like a manual Venue price override) strictly requires it.

---

## I. Entitlements / Catalog / Finance Commercial Boundary Audit

| Entity | Current Owner | Recommended Owner | Reason |
|---|---|---|---|
| `PlatformLead`, `LeadActivity` | Entitlements | **Crm** | Sales pipeline is not an entitlement. |
| `PendingSignupSession` | Entitlements | **Identity** | Onboarding belongs to Auth/Identity. |
| `AnalyticsReportPreference` | Entitlements | **Analytics** | Semantic bloat. |
| `CommissionInvoice` | Entitlements | **Finance** | Billing/invoicing belongs to Finance. |
| `TenantPlan`, `UserSubscription` | Entitlements | **Entitlements** | Correct ownership. |

---

## J. Venue Release 1 Gap Matrix

| Capability | Canonical Owner | Current Owner | Code Evidence | Tests | Current State | R1 Needed? | Gap | Risk | Recommended Action | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| Basic Holds | Venue | Venue | `BookingHold` exists | Yes | Partial | Yes | Missing expiration job. | Low | Implement `BookingHoldExpiryJob`. | P1 |
| Status Lifecycle | Venue | Venue | Truncated at `Held` | No | Partial | Yes | `Confirm`, `CheckIn`, `Cancel`, `NoShow` missing. | High | Finish T05-T17 state machine. | P0 |
| Recurring Series | Venue | Venue | Flat `Reservation` only | No | Stub | Yes | `ReservationSeries` & `Occurrence` missing. | Critical | Scaffold Series paradigm before migrating flat reservations. | P0 |
| Composition | Venue | Venue | `CapacityLedgerEntry` | No | Stub | Yes | `ResourceDependency` graph missing. | High | Build dependency graph for partitioned capacity. | P1 |
| Block Booking | Venue | None | None | No | Not found | Yes | `BookingAgreement` missing. | High | Implement commercial agreement logic. | P1 |
| Idempotency | Venue | Venue | `BookingIdempotencyRecord` | Yes | Verified | Yes | None in Venue. | Low | - | - |

---

## K. HRMS Assessment

**Current State:** Covers employee baseline (`StaffMember`, `EmploymentRecord`, `StaffCompetency`).
**Future Expansion:** Leave tracking, Timesheets, Payroll.
**Assessment:** Do NOT mark Payroll or ATS/Recruitment as missing gaps. They are overengineering right now. 
**Recommendation:** Build Leave / Time-Off capabilities ONLY, as they are required to calculate `StaffAvailability` for Academy operations. Defer Payroll entirely.

---

## L. Finance Assessment

**Current State:** Contains `CustomerInvoice`, `PaymentReceipt`, `Refunds`. 
**Assessment:** The module correctly models Operational Finance. It is decoupled from Entitlements.
**Recommendation:** Do NOT build a General Ledger, Trial Balance, or Chart of Accounts. Operational Finance is sufficient for Release 1. Must ensure global Idempotency exists before routing live payments.

---

## M. Analytics Assessment

**Current State:** Contains `AnalyticsDailyMetric`. `AnalyticsSnapshot` is stuck in Entitlements.
**Assessment:** Barebones structure.
**Recommendation:** Do NOT build a generic BI platform. Only build the specific read models required by the Venue dashboard (e.g., Utilization rates, Revenue per hour) when the frontend explicitly demands it.

---

## N. Event / Outbox / Integration Reliability Audit

**Current State:** Highly mature. 
**Evidence:** The codebase implements an EF-backed `OutboxMessage` table, injected via `OutboxContextRegistryExtensions`. `OutboxProcessorJob` polls and dispatches.
- **Producers:** Identity, Entitlements, Compliance.
- **Consumers:** Identity consumes Entitlements to strip admin rights.
- **Recommendation:** This is a proven, reliable architecture. Do not alter it. Expand it to emit `ReservationCommercialSnapshotBoundEvent` from Venue to Finance.

---

## O. Test & Production Readiness

**Current State:** 792 test files. `API.IntegrationTests` leverages `TestWebApplicationFactory` for real EF migrations.
**Readiness Gap:** `TestWebApplicationFactory` aggressively overrides the DI container to force `UseNpgsql()` globally, explicitly stripping SQL Server and Oracle. 
**Assessment:** The platform cannot claim multi-provider compatibility if CI only tests PostgreSQL.
**Idempotency & Concurrency:** Pervasive `RowVersion` usage is missing. Idempotency is isolated to Venue.

---

## P. Frontend Architecture & UX Readiness

**Current State:** Data Flow is immaculate (`View -> ViewModel -> Repository`). Locales are perfectly isolated per sub-module.
**Readiness Gap:** 
1. API endpoints are centralized in `src/core/config/api-endpoints/`. This violates the strict co-location rule.
2. Hardcoded physical utility classes (`pr-9`, `pl-6`) instead of logical properties (`pe-9`, `ps-6`) break seamless RTL switching.
3. Random use of raw `<input>` in `message-composer` instead of `@core/ui`.
**UX:** Operational workflows (like the Venue calendar) exist but are blocked by the missing backend Series/Lifecycle capabilities.

---

## Q. Reusable Enterprise Foundation Assessment

| Module | Status | Notes |
|---|---|---|
| **Identity** | Reusable today | Core Auth logic is solid. UI config leakage needs cleanup. |
| **PartyKernel** | Reusable today | Excellent foundational registry. |
| **CustomFields** | Reusable today | Proven via dual-write tests. |
| **Crm** | Needs extraction | Will be reusable once decoupled from Entitlements. |
| **Hrms** | Too immature | Needs Leave tracking to be operational. |
| **Finance** | Reusable today | Clean operational finance. |
| **Workflow** | Non-existent | Do not build yet. |

---

## R. Extensibility / Runtime Customization Assessment

**Current Extensibility:** `CustomFields` handles runtime schema modification. `Plugins` provides lifecycle hooks.
**Assessment:** This is sufficient for Release 1. 
**Recommendation:** Avoid building a generic no-code engine or complex metadata-driven workflow builder. We have enough seams via Webhooks and CustomFields to satisfy enterprise customization without turning into Salesforce.

---

## S. Architectural Debt Register

| ID | Module | Issue | Evidence | Severity | Current Impact | Future Impact | Required before what? | Recommended Action |
|---|---|---|---|---|---|---|---|---|
| AD-01 | Venue | Flat Reservation Trap | `Reservation.cs` lacks Series/Occurrence abstractions. | Critical | Blocks recurring bookings. | Painful data migration. | Venue Release 1 | Refactor to `ReservationSeries`. |
| AD-02 | Venue | Truncated State Machine | `ReservationStatus` only hits `Held`. | Critical | Cannot invoice or check-in. | Blocks Finance integration. | Venue Release 1 | Implement Confirm/Cancel states. |
| AD-03 | Entitlements | Semantic Bloat / God Module | Contains `PlatformLead`, `LeadActivity`, `Analytics`. | High | Blurs bounded contexts. | Spaghetti scaling. | Phase 2 Sales OS | Extract `Crm` and `Analytics`. |
| AD-04 | Frontend | Core Endpoint Leakage | Endpoints centralized in `core/config`. | High | Breaks module isolation. | Hard to decouple/deploy microservices. | Further frontend expansion | Move to `*.endpoints.ts` locally. |
| AD-05 | Integration | Hardcoded Postgres Tests | `TestWebApplicationFactory.cs` strips Oracle/SQL. | Medium | False sense of compatibility. | Production bugs on MSSQL/Oracle. | On-prem enterprise release | Parameterize Testcontainers. |
| AD-06 | Frontend | Physical CSS Properties | `pr-9`, `ml-2` used instead of logical. | Medium | Manual RTL flips needed. | Arabic localization bugs. | Global market release | Sweep and replace with `ps/pe`. |

---

## T. Decision Register

- **Confirmed Facts:** Outbox pattern is fully implemented and reliable. Frontend strictly uses ViewModels.
- **Audit Findings:** Venue is missing Series/Occurrences. Entitlements contains CRM. Integration tests skip SQL Server.
- **Recommendations:** Extract CRM. Refactor Venue to support Series. Localize Frontend endpoints.
- **Validation-Required Questions:** Does Staff Availability strictly require integration with Venue `SchedulableResource`, or can they run parallel?

---

## U. Recommended Execution Order

1. **(P0) Venue Reservation Architecture & Series Extraction:** The platform is a Venue-first OS. If we don't fix the Flat Reservation Trap and complete the state machine (Confirm/Cancel/CheckIn), we cannot release the core product or monetize.
2. **(P0) Frontend API Endpoint Co-Location:** Fix the core leakage immediately before adding more modules. It's a quick refactor with massive architectural ROI.
3. **(P1) Extract CRM out of Entitlements:** Entitlements must be purified. A reusable CRM core is critical for SCRIPE's own sales motions and future tenant CRM offerings.
4. **(P1) Parameterize Testcontainers:** Ensure Oracle and SQL Server are actually tested in CI.
5. **(P1) Frontend Logical CSS Sweep:** Ensure Arabic/RTL works flawlessly.
6. **(P2) Implement Global Idempotency & RowVersion:** Secure mutating endpoints for Finance and Marketplace.

*Why this order?* Architecture dictates that core primitives must be right before scaling. Fixing Venue unlocks Finance and Release 1. Fixing endpoints prevents frontend rot. Extracting CRM sets up the Phase 2 horizontal expansion cleanly.

---

## V. Explicit "DO NOT BUILD YET" List

1. **DO NOT build Payroll or ATS/Recruitment into HRMS.** Wait for `StaffMember` and `Leave` logic to stabilize and prove valuable first.
2. **DO NOT merge PartyKernel into CRM.** They are fundamentally different concepts (Registry vs. Sales Funnel).
3. **DO NOT build a generic Workflow/BPM engine.** Wait until a concrete, complex, multi-stage human approval process is explicitly required by a client.
4. **DO NOT build a General Ledger or full ERP accounting suite.** Stick to Operational Finance (Invoicing/Payments).
5. **DO NOT build generic BI dashboards.** Only build specific projections requested by Venue.

---

### FINAL ANSWER: WHAT SHOULD SCRIPE ENGINEERING DO NEXT?

**Based on the actual codebase today, you must immediately halt horizontal expansion and fix the Venue Reservation Core.** 
You cannot launch Release 1 without recurring `ReservationSeries`, `ResourceDependency` graphing, and a state machine that progresses to `Confirmed` and `CheckedIn`. Concurrently, you must **extract CRM out of Entitlements**, as Entitlements is buckling under semantic bloat, and **refactor frontend API endpoints** out of the shared core to save the modular boundary. 
**Do NOT** build payroll, complex workflows, or general ledgers. Focus exclusively on locking down the Reservation -> Payment pipeline and purifying module boundaries.
