# 07 — Step-by-Step Vertical Slice Delivery Roadmap with Acceptance Criteria

> **Status**: `PROPOSED EXECUTION ROADMAP`  
> **Sequencing Rule**: Strictly respects the 42 directed `Blocks` dependency edges verified in live Jira (`https://scripe.atlassian.net`). No slice may start until its Definition of Ready (DoR) gates are satisfied.

---

## 1. End-to-End Dependency & Delivery Flow

```mermaid
flowchart TD
    G0["Gate 0: Owner RC2 Sign-Off (SCRIPE-730)\n+ C1 Contract Freeze (SCRIPE-731)\n+ Legacy Read-Only Inventory (SCRIPE-741)"]
    S0["Slice 0: PartyKernel P1 CRM Seam (SCRIPE-732)\nB2B Relationship Types + FLS Party Contract + Candidate Search"]
    S1["Slice 1: CRM Module & UI Shell Foundation (SCRIPE-744)\nCrmDbContext (crm schema + Outbox/Inbox) + Next.js Submodules + RTL"]
    S2["Slice 2: Leads Intake, Qualification & Conversion (SCRIPE-733, SCRIPE-734)\nIdempotent Intake + Party Match (#17:987) + Lead Conversion"]
    S3["Slice 3: Party-Backed Accounts 360 & Contacts (SCRIPE-735, SCRIPE-736)\nAccount 360 (#6:767) + Contacts Directory (#7:2) + FLS Masking"]
    S4["Slice 4: Opportunities, Kanban & Pipeline Studio (SCRIPE-737, SCRIPE-738, SCRIPE-746)\nStage Lifecycle + Accessible Kanban (#8:2) + Pipeline Admin (#10:2)"]
    S5["Slice 5: Activities, WorkManagement & Communications (SCRIPE-739, SCRIPE-740)\nImmutable Timeline (#11:2) + WorkItem Follow-Ups + Manual Comms"]
    S6["Slice 6: Sales Command Center & Scoped Reporting (SCRIPE-745)\nOverview (#5:2) + Reports (#12:2) with Pre-Aggregation ACL"]
    S7["Slice 7: HQ Fulfillment Handoff & Platform Sales Cutover (SCRIPE-743, SCRIPE-742)\nTyped Control Plane Handoff + Idempotent Backfill + Single-Writer Cutover"]
    S8["Slice 8: Security, Accessibility, Multi-DB & Release Gate (SCRIPE-747)\nCross-Tenant/FLS/Concurrency/RTL/Playwright E2E + Codex Sign-Off"]

    G0 --> S0
    G0 --> S1
    S0 --> S2
    S1 --> S2
    S0 --> S3
    S2 --> S3
    S2 --> S4
    S3 --> S4
    S4 --> S5
    S4 --> S6
    S5 --> S6
    S4 --> S7
    G0 --> S7
    S6 --> S8
    S7 --> S8
```

---

## 2. Detailed Slice Breakdown (Scope, Prerequisites, DoR & DoD)

### Gate 0 — Owner Decisions, C1 Contract Freeze & Legacy Preflight (`SCRIPE-730`, `SCRIPE-731`, `SCRIPE-741`)
- **Owner / Agents**: Founder (`730`), Codex + Argon (`731`, `741`).
- **Deliverables**:
  1. Signed `RC2_SIX_DECISIONS_SIGNOFF.md` (`SCRIPE-730`).
  2. Frozen C1 contract (`06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md`) approved by Codex (`SCRIPE-731`).
  3. Read-only `PlatformLead` / `LeadActivity` / `LeadCommunicationLog` data profile and anomaly baseline (`SCRIPE-741`).
- **Exit Gate**: Zero open product ambiguities on Lead statuses, Opportunity stages, pipeline count, record visibility (`Own`/`Team`/`All`), task/comms ownership, or HQ fulfillment.

---

### Slice 0 — PartyKernel P1 CRM-Facing Contract Seam (`SCRIPE-732`)
- **Prerequisites (DoR)**: Gate 0 complete.
- **Backend Scope (`PartyKernel` + `Core.Application.Abstractions`)**:
  1. Add B2B relationship values (`PrimaryContact = 2`, `Employee = 3`, `ExecutiveSponsor = 4`, `BillingContact = 5`, `DecisionMaker = 6`, `Subsidiary = 7`, `Partner = 8`) to [`PartyRelationshipType.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Enums/PartyRelationshipType.cs).
  2. Implement `ICrmPartyContractService` in `PartyKernel` (registered in DI) providing:
     - Atomic, tenant-scoped `Person` and `Organization` Party creation with `ContactPoint`s and dated `PartyRelationship`s.
     - Candidate search across normalized AR/EN names (`PartyLookupSearchTerms`) and normalized `ContactPoint` email/phone.
     - FLS-enforced (`IRestrictedFieldsResolver`) and PBAC-enforced summary projection (fixing the `PartyReader.cs:36` FLS bypass).
- **Acceptance Criteria (DoD)**:
  - Database-backed integration tests on PostgreSQL + unit tests proving: (a) cross-tenant search/read returns empty/not-found, (b) restricted `email`/`phone`/`legal_name` fields are masked, (c) concurrent updates honor `RowVersion`, and (d) `CRM` never accesses `PartyKernelDbContext`.

---

### Slice 1 — CRM Backend Scaffold & Frontend UI Foundation (`SCRIPE-744`)
- **Prerequisites (DoR)**: Gate 0 complete.
- **Backend Scope**:
  - Scaffold `CRM.Domain`, `CRM.Application`, `CRM.Infrastructure`, `CrmDbContext` (`Schema = "crm"`, `IncludeTransactionalMessagingModel => true`, `ApplyTenantFilters(modelBuilder)`), permission constants (`crm.*`), `IIdEncryptionService` wiring, and multi-provider migrations (`PostgreSql`, `SqlServer`, `Oracle`) via `scripe db`.
- **Frontend Scope (`SCRIPE-744`)**:
  - Create `SCRIPE-Frontend/src/modules/crm/di.ts`, `index.ts`, sub-module folders, EN/AR locale files registered in `module-registry.ts`, shared `CrmDataState` (`#46:451`–`#46:492`), responsive shell, and mobile bottom navigation (`#42:461`).
- **Acceptance Criteria (DoD)**:
  - `dotnet build SCRIPE-Backend/SCRIPE-Backend.slnx` and `pnpm --dir SCRIPE-Frontend build` succeed with 0 errors; `scripe validate-locales` passes; negative composition test verifies missing tenant claim fails closed.

---

### Slice 2 — Leads Inbox, Qualification & Party-Backed Conversion (`SCRIPE-733`, `SCRIPE-734`)
- **Prerequisites (DoR)**: Slice 0 (`SCRIPE-732`) + Slice 1 (`SCRIPE-744`) complete.
- **Backend Scope**:
  - `CrmLead` aggregate, `CrmIdempotencyReceipt`, `CreateCrmLeadCommand` (with `Idempotency-Key` deduplication), `GetCrmLeadsQuery` (`Own`/`Team`/`All` visibility before count/page), `QualifyCrmLeadCommand`, `DisqualifyCrmLeadCommand`, `LinkLeadPartyCommand`, and `ConvertCrmLeadCommand` (creating/linking `CrmAccount`, `CrmContact`, and optional `CrmOpportunity` per `RC2-D2`).
- **Frontend Scope**:
  - Leads Inbox (`#6:2`), Mobile Leads (`#18:55`, `#56:471` AR), New Lead Dialog (`#17:3`, `#54:536`), Lead Qualification 360 (`#6:302`, `#18:112`, `#63:703` AR), and Party Identity Match Dialog (`#17:987`).
- **Acceptance Criteria (DoD)**:
  - Replay with same `Idempotency-Key` + same payload returns original lead without duplicate row; same key + different payload returns `409 Conflict`; cross-tenant and out-of-scope leads return `404`; qualification/conversion writes immutable `CrmActivityEntry` and respects `RowVersion`.

---

### Slice 3 — Party-Backed Accounts 360 & Contacts Directory (`SCRIPE-735`, `SCRIPE-736`)
- **Prerequisites (DoR)**: Slice 0 + Slice 2 complete.
- **Backend Scope**:
  - `CrmAccount` & `CrmContact` repositories and queries joining CRM commercial overlays with `ICrmPartyContractService` summaries and dated `PartyRelationship` roles.
- **Frontend Scope**:
  - Accounts Directory (`#6:490`), Account 360 (`#6:767`, `#60:794` mobile, `#65:898` AR), Contacts Directory & Detail Drawer (`#7:2`).
- **Acceptance Criteria (DoD)**:
  - Zero duplicated Party master fields in `crm.accounts`/`crm.contacts`; restricted Party fields masked per `IRestrictedFieldsResolver`; multiple organizations per person and historical relationship dates rendered accurately.

---

### Slice 4 — Opportunities Lifecycle, Accessible Kanban & Pipeline Studio (`SCRIPE-737`, `SCRIPE-738`, `SCRIPE-746`)
- **Prerequisites (DoR)**: Slice 2 + Slice 3 complete.
- **Backend Scope**:
  - `CrmPipeline`, `CrmPipelineStage` (seeded default pipeline with stable `StageKey`s), `CrmOpportunity`, `CrmOpportunityStageHistory`, `CrmOpportunityContactRole`.
  - Server-authoritative `MoveOpportunityStageCommand` (validates stage graph, required exit fields, `RowVersion`, `Idempotency-Key`), `CloseOpportunityCommand` (`Won`/`Lost` terminal outcomes), and `UpdateTenantDefaultPipelineCommand` (`SCRIPE-746`, preventing deletion of referenced `StageKey`s).
- **Frontend Scope**:
  - Opportunities Kanban (`#8:2`, `#76:559`–`#76:1196`, `#60:713` mobile, `#65:825` AR) with both pointer drag-and-drop AND keyboard `"Move Stage"` menu, optimistic update + deterministic rollback on `409`/`422`, Deal Workspace (`#9:2`, `#61:667`, `#66:811` AR), Create Opportunity Dialog (`#17:339`), Close Opportunity Dialog, Pipeline Studio (`#10:2`), Stage Editor (`#17:723`), and CRM Settings (`#13:2`).
- **Acceptance Criteria (DoD)**:
  - Dragging a deal with missing required exit fields returns `422`, snaps card back to source column, announces via screen reader, and displays the `#76:1196` guard banner; stale `RowVersion` returns `409`; `Won` never triggers tenant provisioning.

---

### Slice 5 — Immutable Activities, WorkManagement Follow-Ups & Manual Communications (`SCRIPE-739`, `SCRIPE-740`)
- **Prerequisites (DoR)**: Slice 4 complete.
- **Backend Scope**:
  - Register `"crm.lead"`, `"crm.account"`, `"crm.contact"`, `"crm.opportunity"` in `IEntityTypeRegistry` and `IEntityExistenceRegistry`.
  - Implement `CrmActivityEntry` timeline queries/commands, `ICrmFollowUpTaskService` integration with `WorkManagement` (`WorkItem`), and `ICrmOutboundCommunicationService` integration with `Communication`.
- **Frontend Scope**:
  - My Activities execution desk (`#11:2`), timeline feed inside Lead 360 / Account 360 / Deal Workspace, Follow-Up Task dialog, and Manual Communication composer with canonical `Pending`/`Queued`/`Sent`/`Failed` status badges.
- **Acceptance Criteria (DoD)**:
  - Retrying follow-up creation or manual communication with the same `Idempotency-Key` creates zero duplicate `WorkItem`s or emails; failed communication delivery displays `Failed` with retry option rather than a false `"Sent"` toast.

---

### Slice 6 — Sales Command Center & Scoped P0 Reporting (`SCRIPE-745`)
- **Prerequisites (DoR)**: Slice 4 + Slice 5 complete.
- **Backend Scope**:
  - Authoritative reporting queries (`Overview`, `PipelineByStage`, `ConversionFunnel`, `WinLossReasons`, `OwnerActivityVelocity`) applying tenant + `Own`/`Team`/`All` visibility predicates in SQL **before** `GROUP BY` / `SUM` / `COUNT`.
- **Frontend Scope**:
  - Sales Command Center (`#5:2`, `#18:3` mobile, `#65:757` AR) and Reports & Analytics (`#12:2`).
- **Acceptance Criteria (DoD)**:
  - Sales rep with `Own` scope sees only their permitted pipeline totals; manager with `Team` scope sees team totals; all monetary values carry ISO currency code and are labeled *Pipeline Estimate*.

---

### Slice 7 — HQ Fulfillment Handoff & Platform Sales Safe Cutover (`SCRIPE-743`, `SCRIPE-742`)
- **Prerequisites (DoR)**: Gate 0 (`SCRIPE-741` inventory) + Slice 4 complete + explicit owner cutover authorization.
- **Scope**:
  - Implement `IHqFulfillmentHandoffService` (`SCRIPE-743`) for typed HQ `Won` fulfillment requests (`NewSaaS`, `TenantExpansion`, `BespokeDelivery`, `Partner`).
  - Execute repeatable dry-run backfill (`SCRIPE-742`), checksum reconciliation, shadow read verification, feature-flagged `/contact-sales` single-writer switch, and rollback rehearsal.

---

### Slice 8 — Independent Security, Accessibility, Multi-DB & Release Gate (`SCRIPE-747`)
- **Prerequisites (DoR)**: Slices 0–7 complete.
- **Scope & DoD**:
  - Full 2-tenant security matrix (`Own`/`Team`/`All`, cross-tenant encrypted ID probing, Party FLS redaction), PostgreSQL integration suite, SQL Server/Oracle migration verification, Playwright E2E journey (`Lead → Qualification → Party Match → Opportunity → Kanban Stage Move → Close → Activity/Task/Comm → Report`), WCAG keyboard & RTL audit, `scripe check` green, and Codex independent sign-off.
