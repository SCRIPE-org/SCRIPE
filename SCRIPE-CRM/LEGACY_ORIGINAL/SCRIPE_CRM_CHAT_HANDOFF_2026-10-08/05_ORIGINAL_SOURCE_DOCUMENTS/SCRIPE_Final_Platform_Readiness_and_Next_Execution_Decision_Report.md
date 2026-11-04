# SCRIPE Final Platform Readiness and Next Execution Decision Report

**Date:** 2026-10-06
**Status:** FINAL DECISION DOCUMENT
**Methodology:** Code Reality First. All conclusions derived from active repository inspection (C#, EF configurations, domain entities, background jobs).

---

## 1. Executive Decision

**What should happen while the Venue refactor is ongoing?**
Immediately start extracting CRM logic (`PlatformLead`, `LeadActivity`) out of the `Entitlements` module, and perform the semantic boundary cleanup (moving `TenantPlan` to Catalog & Pricing). Correct integration test coverage to parameterize Testcontainers for SQL Server and Oracle, closing the multi-provider testing gap.

**What should happen immediately after Venue?**
Begin the **Sports Core and Academy** implementation. The fundamental dependencies (`PartyKernel`, `Identity`, operational `Finance`) are sufficiently mature or can easily accommodate the required integrations (e.g., `UnavailablePeriod` instead of full HRMS Leave) in parallel.

**What should NOT happen yet?**
Do NOT build generic workflow engines, full HRMS (payroll, performance), General Ledger accounting, or generic BI analytics. Do NOT attempt a big-bang frontend architecture rewrite for endpoint co-location (this is P2 maintainability debt, not a P0 release blocker).

---

## 2. What Previous Audits Got Wrong

The prior audits made several speculative assumptions and sweeping generalizations that active code evidence contradicts. These are explicitly corrected below:

*   **Party References vs Database FKs:** Previous audits claimed `PartyId` references were illegal cross-module DB FKs. **Correction:** Code inspection of `VenueDbContext` (`builder.Property(e => e.CustomerPartyId).IsRequired()`) proves they are correctly modeled as loose `Guid` properties without EF navigations, honoring module boundaries.
*   **TenantPlan Ownership:** Previously left in `Entitlements`. **Correction:** Based on governing decisions, commercial tenant-to-customer pricing semantics (`TenantPlan`, `TenantPlanFeature`) belong in `CatalogPricing`.
*   **Commission Classification:** Previous audits demanded moving all money to `Finance`. **Correction:** `CommissionInvoice` represents SCRIPE's auto-charge of tenant platforms (Tenant owes SCRIPE). This is platform billing and stays in `Entitlements` (Platform Billing context).
*   **Signup Ownership:** `PendingSignupSession` was wrongly forced into `Identity`. **Correction:** It contains `PaymentGateway`, `EditionId`, and `Currency`. It is a commercial provisioning session belonging in `Entitlements`, not authentication logic.
*   **HRMS Leave Assumption:** Previously deemed mandatory for Academy scheduling. **Correction:** Academy only needs to know if a coach is available. A simple `UnavailablePeriod` in the scheduling module satisfies this without requiring a massive HR Leave application.
*   **WorkManagement Fulfillment Assumption:** Assumed to be the required downstream engine for custom projects. **Correction:** `WorkManagement` is merely a generic Task/Checklist tool. Fulfillment of complex projects should trigger separate provisioning events, not overload basic tasks.
*   **Priority Inflation of Endpoints:** Centralized frontend endpoints (`src/core/config/api-endpoints/`) were labeled P0. **Correction:** This is structural debt, but does not cause data loss or block release. It is P2.
*   **Global Idempotency / RowVersion:** Blanket recommendations were made. **Correction:** Optimistic concurrency (`RowVersion`) and strict idempotency are only required in highly concurrent mutating contexts (e.g., Financial payments, Booking holds), not globally across every read-heavy dictionary entity.
*   **Outbox Reliability Claims:** **Correction:** Inspected `OutboxProcessorJob.cs`. It natively handles `MaxRetries = 5` and batching. It is **Runtime Validated**, but needs a formal Dead Letter Queue (DLQ) for poison messages to be considered Production Proven.

---

## 3. Verified Current Platform Map

| Module | Code Reality | Verified Maturity |
| :--- | :--- | :--- |
| **Analytics** | `AnalyticsEvent`, `AnalyticsDailyMetric` | STUB |
| **CatalogPricing** | Directory exists, awaiting plan semantic migration | STUB |
| **Communication** | Email/SMS event dispatch capabilities | PARTIAL |
| **Compliance** | Basic audit events | PARTIAL |
| **CustomFields** | Dynamic schema injection | VERIFIED |
| **Entitlements** | Massive God Module (Subscriptions, CRM, Billing) | ARCHITECTURALLY INCORRECT |
| **Finance** | Operational logic (`CustomerInvoice`, `PaymentReceipt`) | VERIFIED |
| **Hrms** | `StaffMember`, `EmploymentRecord` | PARTIAL |
| **Identity** | Auth/User management + UI config leakage | VERIFIED |
| **Integrations** | Webhook orchestration | PARTIAL |
| **Marketplace** | Ecosystem extensions | STUB |
| **Media** | Asset storage primitives | PARTIAL |
| **OrganizationCore** | Internal Tenant Structure (`Branch`, `Department`) | PARTIAL |
| **PartyKernel** | Canonical registry (`PartyPerson`, `PartyOrg`) | VERIFIED |
| **Plugins** | Lifecycle extension hooks | PARTIAL |
| **Venue** | Active Parallel Workstream | ACTIVE REFACTOR |
| **WorkManagement** | Minimal Task system (`WorkItem`) | STUB |

---

## 4. Canonical Ownership Map

| Concern | Current Owner | Correct Owner | Current Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| Platform CRM (Leads) | Entitlements | **Crm** (New) | Tangled | Extract `PlatformLead` to new CRM module. |
| Tenant Commercial Pricing | Entitlements | **CatalogPricing** | Tangled | Migrate `TenantPlan`, `EditionPrice` to Catalog. |
| Tenant Platform Billing | Entitlements | **Entitlements** | Verified | Keep `CommissionInvoice` and `TenantSubscription`. |
| Commercial Onboarding | Entitlements | **Entitlements** | Verified | Keep `PendingSignupSession`. |

---

## 5. Party Kernel Final Verdict

**Verdict:** The implementation is clean and accurate.
*   **Why it exists:** Provides canonical real-world Person/Organization identities independent of Auth (Identity) or Sales (CRM).
*   **Independence:** It MUST remain independent. Do NOT merge into CRM.
*   **Consumers:** Identity, Venue, Finance accurately reference it via `PartyId` (no DB FKs).
*   **UI Role:** It serves as a background registry. A heavy "Party Workspace" UI is not required; CRM and Venue will build domain-specific views (e.g., "Customers") that fetch underlying Party data.
*   **Current Problems:** None structurally. Ready for scale.

---

## 6. CRM Final Architecture Recommendation

**Verdict:** SCRIPE requires a reusable, enterprise-grade CRM foundation that can support its own multi-product sales, not just SaaS subscriptions.

*   **CORE:** `Lead`, `Opportunity`, `Pipeline`, `Activity`, `Lost Reason`, referencing `PartyKernel` for contacts.
*   **CONFIGURATION:** Pipeline stages, custom fields, assignment rules.
*   **EXTENSION:** Outbox events fired on `OpportunityWon`.
*   **DOMAIN-SPECIFIC (SCRIPE Fulfillment):** When `OpportunityWon` fires, an isolated fulfillment handler processes it. If `ProductType == SaaS`, it calls Entitlements to provision a Tenant. If `ProductType == Custom ERP`, it triggers a notification for the delivery team. CRM MUST NOT hardcode `Lead -> Tenant` conversion.

---

## 7. Entitlements Entity-by-Entity Classification

| Entity/Concern | Current Meaning | Correct Owner | Action | Urgency | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PlatformLead`, `LeadActivity` | CRM Sales Funnel | **Crm** (New) | Migrate | High | Not an entitlement. |
| `PendingSignupSession` | Checkout Provisioning | **Entitlements** | Keep | None | Links Payment -> Tenant. |
| `AnalyticsReportPreference` | BI configuration | **Analytics** | Migrate | Low | Semantic bloat. |
| `CommissionInvoice` | Platform Billing (Owed to SCRIPE) | **Entitlements** | Keep | None | Platform fee concept. |
| `TenantPlan`, `EditionPrice` | Commercial Product Definition | **CatalogPricing** | Migrate | Medium | Separates catalog from granted rights. |

---

## 8. Finance Boundary and Maturity

**Verdict:** The module currently models **Operational Finance** (`Invoice`, `PaymentReceipt`, `Refunds`). This is the correct boundary.
**Action:** Do NOT build Accounting (General Ledger, Trial Balance, P&L, Chart of Accounts). Integrate externally via APIs if clients demand full ERP accounting capabilities. Operational Finance is sufficient for Release 1 and Academy.

---

## 9. HRMS Boundary and Maturity

**Verdict:** Contains the minimum useful core (`StaffMember`, `EmploymentRecord`).
**Action:** Do NOT build full Leave Management, Timesheets, Performance, or Payroll right now. To support Academy coach availability, Venue/Scheduling should implement a simple `UnavailablePeriod` block on the resource, decoupled from HR.

---

## 10. Workflow / WorkManagement Decision

*   **What exists:** `WorkManagement` contains `WorkItem` (a basic task list). Workflow does not exist.
*   **Decision:** Do NOT build a generic BPM / Workflow engine. There is no concrete requirement yet that simple state machines or permission checks cannot solve.
*   **Future Seam:** Expose state transitions as domain events. If a "Manual Price Override" eventually requires human approval, we can hook a future Workflow engine into the `PriceOverrideRequestedEvent`.

---

## 11. Analytics / Documents / Communication / Integrations Assessment

*   **Analytics:** Defer generic BI. Build strictly what Venue/Academy dashboards require via targeted read models.
*   **Documents:** Currently unverified. Wait until Academy requires waiver/contract generation before building a dedicated Documents module.
*   **Communication:** Functional for email/SMS. Sufficient for near-term needs.
*   **Integrations:** Functional for webhooks. Keep slim.

---

## 12. Events / Outbox Reliability Assessment

**Evidence Level:** Runtime Validated.
*   **Proof:** `OutboxProcessorJob.cs` exists, implements polling, transaction atomicity, and `MaxRetries = 5`.
*   **Gap:** Lacks explicit Dead Letter Queue (DLQ) routing for poison messages after max retries. Needs minor hardening before massive production load.

---

## 13. Frontend Architecture Debt

*   **API Endpoint Co-location:** Centralized config in `src/core` is **P2** (Maintainability Debt). It violates the modular vision but does not crash the app. Fix incrementally.
*   **Physical CSS (pr, ml):** **P3** (Controlled Debt). Safe physical use exists, but for true RTL scalability, a sweep to replace with logical properties (`ps`, `pe`) should happen before global market release.

---

## 14. Multi-Provider Reality

*   **Supported:** EF Core configurations abstract provider specifics.
*   **Tested:** CI aggressively uses Testcontainers for **PostgreSQL** (`UseNpgsql`).
*   **Gap:** SQL Server and Oracle are NOT integration-tested in CI. This is a false sense of security. Must parameterize `TestWebApplicationFactory` (P1).

---

## 15. Venue Refactor Coordination Notes

*   **Dependency Note:** Venue must emit an `IdempotentReservationConfirmedEvent` to allow Finance to generate the Operational `CustomerInvoice`.
*   **Party Note:** Ensure Venue continues to reference `Guid CustomerPartyId` flatly. Do not introduce EF navigations to PartyKernel.

---

## 16. Academy Readiness Matrix

| Dependency | Current State | Needed for Academy? | Blocker? | Required Action | Can Run in Parallel? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PartyKernel** | VERIFIED | Yes | No | None. | N/A |
| **Finance** | VERIFIED | Yes | No | None. | N/A |
| **HRMS (Staff)** | PARTIAL | Yes | No | Implement `UnavailablePeriod` in Academy instead of full HR Leave. | Yes |
| **Venue Refactor**| ACTIVE | Yes | YES | Wait for Venue reservation contracts to stabilize. | No |

---

## 17. CRM vs Academy Sequencing Decision

**Recommendation: Option C (Modified)**
> **Venue while CRM boundary cleanup starts → Academy with CRM extraction parallel**

**Why:** CRM extraction (moving `PlatformLead` out of `Entitlements`) is a backend refactor that does not block Venue or Academy UI work. Fixing the Entitlements boundary now prevents further rot, while Academy waits only for the active Venue refactor to finalize its API contracts.

---

## 18. Reusable Enterprise Foundation Scorecard

| Module | Reusable Today | Cleanup Needed | Near-Term Investment | Reason |
| :--- | :--- | :--- | :--- | :--- |
| **Identity** | Yes | UI Config Leakage | No | Auth core is fully stable. |
| **PartyKernel**| Yes | None | No | Perfectly models base identity. |
| **Finance** | Yes | None | No | Operational finance is sufficient. |
| **Entitlements**| No | Severe Semantic Bloat | YES | Must extract CRM and Pricing. |

---

## 19. Debt Register

| ID | Module | Issue | Evidence | Priority | Blocks What? | Recommended Action | When |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| AD-01 | Entitlements | CRM Semantic Bloat | `PlatformLead` in Entitlements | P1 | Clean horizontal scaling | Extract to `Crm` module. | Now |
| AD-02 | Test Suite | Postgres-only CI | `TestWebApplicationFactory` | P1 | True Provider Agnosticism | Parameterize Testcontainers for MSSQL/Oracle. | Now |
| AD-03 | Frontend | Endpoint Leakage | `core/config/api-endpoints` | P2 | Modular Micro-frontend splits | Relocate to module `*.endpoints.ts`. | Later |
| AD-04 | Core | DLQ Missing | `OutboxProcessorJob.cs` | P2 | Enterprise reliability | Add poison message handling. | Later |

---

## 20. "Do Now / Do Next / Do Later / Do Not Build Yet"

### DO NOW (Parallel to Venue Refactor)
*   Extract `Crm` (`PlatformLead`, `LeadActivity`) from `Entitlements`.
*   Migrate `TenantPlan` and pricing to `CatalogPricing`.
*   Parameterize backend integration tests to support SQL Server and Oracle Testcontainers.

### DO NEXT (Immediately after Venue foundation)
*   Begin **Sports Core / Academy** implementation utilizing the newly stabilized Venue Booking contracts.
*   Implement localized `UnavailablePeriod` blocks for resources instead of relying on HRMS.

### DO LATER
*   Frontend API endpoint decentralization (P2).
*   Sweep physical CSS for RTL logical properties (`ps`, `pe`).
*   Implement Dead Letter Queues for the Outbox processor.

### DO NOT BUILD YET
*   General Ledger or double-entry Accounting.
*   Generic BPM / Workflow engine.
*   Full HRMS (Payroll, ATS, Leave workflows).
*   Generic BI platform or custom report builder.

---

## 21. Final Execution Roadmap

**Active:**
1. Venue Refactor (Parallel Team)

**Parallel (Do Now):**
1. CRM Module Extraction & Entitlements Purification (Goal: Decouple sales funnel from SaaS entitlements).
2. Multi-Provider CI Test Hardening (Goal: Prove SQL Server/Oracle support).

**Then (Do Next):**
1. **Sports Core / Academy OS:**
   *   *Goal:* Build multi-sport management on top of Venue.
   *   *Dependencies:* Requires Venue booking contracts to finalize.
   *   *What NOT to include:* Complex HR Leave systems; use simple availability overrides.

**Deferred:**
1. Frontend API Co-location Refactor.
2. Advanced Workflow Engines.
3. Accounting GL.

---

## 22. Final Answer

If I were accountable for SCRIPE's architecture, product delivery, and engineering cost, I would direct the team to execute the following immediately:

**Leave the Venue team alone to finish the refactor. Immediately assign the remaining engineering bandwidth to extract the CRM out of Entitlements and establish the CatalogPricing boundary.**

Entitlements is currently a dangerous God Module buckling under the weight of sales funnels, tenant commercial definitions, and platform billing. Extracting a reusable CRM core now provides SCRIPE with the necessary infrastructure to manage custom ERP sales and integration deals, entirely distinct from basic SaaS provisioning. Once this boundary is purified and the Venue team finalizes the Booking contracts, deploy the entire unified team to build the **Sports Core and Academy OS**. Do absolutely zero speculative engineering on generic workflows, general ledgers, or full HR suites until a paying enterprise client explicitly demands them.
