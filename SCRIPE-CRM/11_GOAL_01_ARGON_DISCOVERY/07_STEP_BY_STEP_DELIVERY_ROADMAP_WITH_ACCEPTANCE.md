# 07 — Step-by-Step Vertical Slice Delivery Roadmap with Acceptance Criteria (`R2 + Goal 03 Gate Split Sync`)

> **Status**: **`PROPOSED EXECUTION ROADMAP` (`BLOCKED ON C1 FREEZE — NOT IMPLEMENTATION-READY`)**  
> **Canonical Gate-Split Reference**: **[`SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/07_FINAL_ROADMAP_GATE_SPLIT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/07_FINAL_ROADMAP_GATE_SPLIT.md)** and **[`08_SPRINT_AND_DELIVERY_WAVE_PLAN.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/08_SPRINT_AND_DELIVERY_WAVE_PLAN.md)**.  
> **Sequencing Rule**: Strictly respects the **60 directed `Blocks` dependency edges** (`42` pre-existing + `18` Goal 03 links) verified in live Jira (`https://scripe.atlassian.net`, `SCRIPE-723`–`SCRIPE-748`, `VERIFIED_BY_ARGON_MCP`). Live Jira board `100` (`SCRIPE Dev`) has **`0` sprints**; [`SPRINT_PLAN_PROPOSED.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/04_JIRA/SPRINT_PLAN_PROPOSED.md) is historical planning guidance only.  
> **Revision**: **`R2 + Goal 03 Sync (2026-10-27)`** — Incorporates owner conversation approval of `D1`–`D6` (`B/B/B/B/B/C`) + `PD-1`–`PD-6` (`SCRIPE-730` comment `10548`), replaces unallocated backend foundation references with allocated **`SCRIPE-748`**, keeps `SCRIPE-744` strictly frontend-only, **cleanly separates Global Tenant CRM Gate 0 from the independent HQ Migration/Cutover Gate (`SCRIPE-741` → `743` → `742`)**, and preserves C1 as **`NOT FROZEN`** (`C1-RC1`).

---

## 1. End-to-End Dependency & Delivery Flow (Global Gate 0 Separated from HQ Cutover Gate)

```mermaid
flowchart TD
    G0["Global Tenant CRM Gate 0: Owner Decisions Approved in Chat (SCRIPE-730)\n+ Final C1 Technical Review & Freeze (SCRIPE-731)"]
    GHQ["Independent HQ Cutover Preflight Gate (SCRIPE-741 — Parallel Read-Only)\nDoes NOT Block Tenant CRM Slices 0..6"]
    S0["Slice 0: PartyKernel P1 CRM Seam (SCRIPE-732 — codex-backend)\nFeature-Level Gate for Party-Backed Conversion/Search/Relations"]
    S1A["Slice 1A: Backend CRM Foundation (SCRIPE-748 — codex-backend)\nCRM.{Domain,Application,Infrastructure} + CrmDbContext (crm schema + Outbox/Inbox) + Migrations"]
    S1B["Slice 1B: Frontend CRM UI Shell Foundation (SCRIPE-744 — antigravity-frontend)\nsrc/modules/crm Shell + DI + Locales + CrmDataState + Nexus/RTL Primitives"]
    S2["Slice 2: Leads Intake, Qualification & Conversion (SCRIPE-733, SCRIPE-734)\nBackend Track + Frontend Track + Real-API Vertical Integration Gate"]
    S3["Slice 3: Party-Backed Accounts 360 & Contacts (SCRIPE-735, SCRIPE-736)\nBackend Track + Frontend Track + FLS Vertical Integration Gate"]
    S4["Slice 4: Opportunities, 5-Stage Kanban & Pipeline Admin (SCRIPE-737, SCRIPE-738, SCRIPE-746)\nBackend Track + Frontend Track + Concurrency/Keyboard Vertical Gate"]
    S5["Slice 5: Immutable Activities, WorkManagement & Comms (SCRIPE-739, SCRIPE-740)\nBackend Track + Frontend Track + Cross-Module Idempotency Gate"]
    S6["Slice 6: Sales Command Center & Scoped Reporting (SCRIPE-745)\nBackend Track + Frontend Track + Pre-Aggregation ACL/Currency Gate"]
    S7["Slice 7: HQ Fulfillment Handoff & Platform Sales Cutover (SCRIPE-743, SCRIPE-742)\nControl Plane Handoff + Idempotent Backfill + Single-Writer Cutover & Rollback Gate"]
    S8["Slice 8: Security, Accessibility, Multi-DB & Release Gate (SCRIPE-747)\n2-Tenant Matrix + Party FLS + Playwright E2E + Provider Verification + Final Sign-Off"]

    G0 --> S0
    G0 --> S1A
    G0 --> S1B
    S0 --> S2
    S1A --> S2
    S1B --> S2
    S0 --> S3
    S1A --> S3
    S1B --> S3
    S2 --> S4
    S3 --> S4
    S1B --> S4
    S4 --> S5
    S4 --> S6
    S5 --> S6
    S1A --> S7
    S4 --> S7
    GHQ --> S7
    S6 --> S8
    S7 --> S8
```

---

## 2. Backend vs. Frontend Ownership & Allocated Foundation Ticket (`SCRIPE-748`)

1. **`SCRIPE-744` Remains Frontend-Only (`antigravity-frontend`)**:
   - Owns **Slice 1B** (`src/modules/crm` sub-module shell, DI wiring, EN/AR locales, `CrmDataState`, Nexus token/RTL primitives, and typed client repositories/services). Never owns backend C# projects, `CrmDbContext`, or migrations.
2. **Backend CRM Foundation — Allocated Jira Issue `SCRIPE-748` (`codex-backend`, `id: 11718`)**:
   - Created on `https://scripe.atlassian.net` during Goal 03 under Epic `SCRIPE-723` (blocked by `SCRIPE-730`, `SCRIPE-731`; blocks `SCRIPE-733`..`737`, `739`, `740`, `742`, `743`, `745`..`747`). Owns **Slice 1A** (`CRM.Domain`, `CRM.Application`, `CRM.Infrastructure`, `tests/CRM.{Domain,Application}.Tests`, `CrmDbContext`, ADR-011 Outbox/Inbox, permissions, and initial `scripe db` migrations).
3. **Separated Track Execution + Shared Vertical-Slice Integration Gate**:
   - Within Slices 2–7, Backend (`codex-backend`) and Frontend (`antigravity-frontend`) execute against the frozen C1 contract (`05_CRM_C1_RELEASE_CANDIDATE.md` once frozen) without blocking each other mid-coding, then converge at an obligatory **Vertical-Slice Integration Gate** using real HTTP endpoints (zero mock repositories in acceptance).

---

## 3. Detailed Slice Breakdown (Prerequisites, Separated Tracks & Integration Gates)

### Global Gate 0 — Founder Decisions & Final C1 Freeze (`SCRIPE-730`, `SCRIPE-731`) *(Separate from HQ Cutover Gate `SCRIPE-741`)*
- **Deliverables**:
  1. Founder conversation approval on `D1`–`D6` (`B/B/B/B/B/C`) and `PD-1`–`PD-6` synced to `01_FOUNDER_DECISION_RECORD.md`, `RC2_SIX_DECISIONS_SIGNOFF.md`, and `SCRIPE-730` comment `10548` (**COMPLETED IN GOAL 03**; `SCRIPE-730` stays in `Backlog`).
  2. Targeted Codex technical review and explicit owner freeze of [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) (`SCRIPE-731` — **`NOT FROZEN` YET**).
  3. *(Independent Parallel HQ Gate — NOT a blocker for Tenant Slices 0–6)*: Read-only `PlatformLead` / `LeadActivity` / `LeadCommunicationLog` preflight report (`SCRIPE-741`) blocks **only** HQ Cutover (`SCRIPE-742`) and Final Release (`SCRIPE-747`).
- **Exit Gate for Tenant CRM Build**: Explicit C1 version freeze (`SCRIPE-731`) + branch/workspace safety check.

---

### Slice 0 — PartyKernel P1 CRM-Facing Contract Seam (`SCRIPE-732`)
- **DoR**: Gate 0 complete.
- **Backend Track (`codex-backend`, `PartyKernel` + `Core.Application.Abstractions`)**:
  - Extend [`PartyRelationshipType.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Enums/PartyRelationshipType.cs) with explicit integer B2B roles (`PrimaryContact = 2`, `Employee = 3`, `ExecutiveSponsor = 4`, `BillingContact = 5`, `DecisionMaker = 6`, `Subsidiary = 7`, `Partner = 8`).
  - Keep [`IPartyReader.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs) untouched; implement `ICrmPartyReadService` (PBAC + tenant scope + `IRestrictedFieldsResolver` FLS masking + bounded AR/EN candidate search) and `ICrmPartyWriteFacade` (per-step idempotent receipts across `CreatePerson`, `CreateOrganization`, `CreateContactPoint`, and `CreatePartyRelationship`—adding the missing relationship receipt—with zero cross-`DbContext` coupling).
- **Frontend Track**: None (backend seam).
- **Slice 0 Acceptance Gate**: Unit + disposable **PostgreSQL** integration tests proving cross-tenant isolation, FLS redaction, per-step idempotent replay after simulated mid-sequence crash, and zero `CRM → PartyKernel.Infrastructure` references.

---

### Slice 1A — CRM Backend Module & Persistence Foundation (`SCRIPE-748`)
- **DoR**: Global Gate 0 (`SCRIPE-731` C1 Freeze) complete.
- **Backend Track (`codex-backend`)**:
  - Scaffold `CRM.Domain`, `CRM.Application`, `CRM.Infrastructure`, `CrmDbContext` (`Schema = "crm"`, `IncludeOutboxInMigrations => true` per ADR-011, `ApplyTenantFilters(modelBuilder)`), `CrmIdempotencyReceipt`, `CrmPermissionProvider` (`crm.*.read/create/...` + `PlatformOnly` `provider.sales.fulfillment.request`), `IIdEncryptionService` & `IEntityTypeRegistry`/`IEntityExistenceRegistry` wiring, and `scripe db add-migration InitialCrm -m CRM` (`PostgreSql`, `SqlServer`, `Oracle`).
- **Slice 1A Acceptance Gate**: `dotnet build -c Release` 0 errors; disposable **PostgreSQL** integration test verifying `crm` schema, `outbox_messages`/`inbox_messages`, `ApplyTenantFilters`, explicit `!IsDeleted` behavior (`BaseDbContext.cs:151-154`), and fail-closed null-tenant refusal. `SqlServer`/`Oracle` migrations reviewed in source and labeled `NOT_VERIFIED` unless executed.

---

### Slice 1B — CRM Frontend UI Shell Foundation (`SCRIPE-744`)
- **DoR**: Gate 0 (`SCRIPE-731`) complete.
- **Frontend Track (`antigravity-frontend`)**:
  - Create `SCRIPE-Frontend/src/modules/crm/di.ts`, `index.ts`, 8 sub-module shells, EN/AR locales registered in `module-registry.ts`, shared `CrmDataState` (`#46:451`–`#46:492`), Nexus token & Signal Lime contrast utilities (`text-nx-on-fill`), and responsive/RTL mobile shell (`#42:461`).
- **Slice 1B Acceptance Gate**: `pnpm --dir SCRIPE-Frontend build` 0 errors; `validate-locales` 100% EN/AR parity; component tests for Empty/Loading/Error/Permission-Denied states in LTR and RTL.

---

### Slice 2 — Leads Inbox, Qualification & Party-Backed Conversion (`SCRIPE-733`, `SCRIPE-734`)
- **DoR**: Slice 0 + Slice 1A + Slice 1B complete.
- **Backend Track (`codex-backend`)**:
  - `CrmLead` aggregate, `POST/GET /api/v1/crm/leads`, `GET /api/v1/crm/leads/{id}`, `POST /api/v1/crm/leads/{id}/qualify`, `POST /api/v1/crm/leads/{id}/link-party` (deterministic per-step `ICrmPartyWriteFacade` orchestration + crash/retry recovery), `PUT /api/v1/crm/leads/{id}/owner`, enforcing signed `D4` visibility before count/page.
- **Frontend Track (`antigravity-frontend`)**:
  - `crm/leads` MVVM stack: Leads Inbox (`#6:2`, `#18:55`, `#56:471` AR), New Lead Dialog (`#17:3`, `#54:536`), Lead Qualification 360 (`#6:302`, `#18:112`, `#63:703` AR), and Party Identity Match Dialog (`#17:987`).
- **Vertical-Slice Integration Gate**: End-to-end real-API verification on disposable **PostgreSQL** proving `Idempotency-Key` replay/conflict (`409`), repeat commercial interest with distinct key creating a new Lead, `D4` visibility + non-enumerating `404`, Party link recovery on retry, and zero Control Plane provisioning calls.

---

### Slice 3 — Party-Backed Accounts 360 & Contacts Directory (`SCRIPE-735`, `SCRIPE-736`)
- **DoR**: Slice 0 + Slice 1A + Slice 1B + Slice 2 complete.
- **Backend Track (`codex-backend`)**: `CrmAccountPartyRef` & Contact endpoints (`/api/v1/crm/accounts`, `/api/v1/crm/contacts`) composing CRM overlays with `ICrmPartyReadService` summaries and dated `PartyRelationship` context (`Organization` and `Person` buyers per signed `D1`).
- **Frontend Track (`antigravity-frontend`)**: `crm/accounts` (`#6:490`, `#6:767`, `#60:794`, `#65:898` AR) & `crm/contacts` (`#7:2`) MVVM stacks.
- **Vertical-Slice Integration Gate**: Zero duplicated Party master columns in `crm`; restricted `email`/`phone`/`legal_name` fields masked end-to-end per `IRestrictedFieldsResolver`; multi-org dated relationships rendered accurately.

---

### Slice 4 — Opportunities Lifecycle, 5-Stage Accessible Kanban & Pipeline Admin (`SCRIPE-737`, `SCRIPE-738`, `SCRIPE-746`)
- **DoR**: Slice 1B + Slice 2 + Slice 3 complete + signed `D2`, `D3`, `PD-1`–`PD-5`.
- **Backend Track (`codex-backend`)**:
  - `CrmPipeline` & `CrmPipelineStage` seeded with RC2's **5 active `StageKey`s** (`default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`) + terminal `Won`/`Lost` outcomes (`PD-2`); `CrmOpportunity` with optional `LeadId?`/`AccountId?`/`PartyId?` (`RC2:107`, gated by `PD-1`).
  - `POST /api/v1/crm/opportunities/{id}/stage` (`crm.opportunities.stage` + `crm.opportunities.stage.override` + `reason` + `expectedRowVersion`), `POST .../close` (`crm.opportunities.close`), `POST .../reopen` (`crm.opportunities.reopen`), and `GET/PUT /api/v1/crm/pipelines/default` (`crm.pipelines.read` / `crm.pipelines.manage`).
- **Frontend Track (`antigravity-frontend`)**:
  - `crm/opportunities` & `crm/pipeline-settings` MVVM stacks: 5-active-column Kanban (`#8:2` reconciled to RC2 per `#48:431`) with pointer drag + keyboard `"Move Stage"` menu, Deal Workspace (`#9:2`, `#61:667`, `#66:811` AR), Create Opportunity (`#17:339`), Close Won/Lost Dialog, Pipeline Studio (`#10:2` single default pipeline per `D3`), Stage Editor (`#17:723`), and CRM Settings (`#13:2` P0 scope only).
- **Vertical-Slice Integration Gate**: Missing exit fields return `422` (`crm.stage_transition.missing_required_fields`), snap card back, announce via `aria-live`, and render `#76:1196` guard banner; unpermitted skip/back returns `403`; stale `expectedRowVersion` returns `409`; `Won` triggers zero tenant provisioning.

---

### Slice 5 — Immutable Activities, WorkManagement Follow-Ups & Manual Communications (`SCRIPE-739`, `SCRIPE-740`)
- **DoR**: Slice 4 complete + signed `D5`.
- **Backend Track (`codex-backend`)**: `CrmSalesActivity` (`/api/v1/crm/activities`), `POST /api/v1/crm/activities/{id}/follow-up` via `ICrmFollowUpTaskService` (`WorkManagement`), and `POST /api/v1/crm/communications` via `ICrmOutboundCommunicationService` (`Communication`).
- **Frontend Track (`antigravity-frontend`)**: `crm/activities` desk (`#11:2`), shared timeline feed, Follow-Up dialog, and Manual Communication composer displaying canonical `Pending`/`Queued`/`Sent`/`Failed` delivery badges.
- **Vertical-Slice Integration Gate**: Idempotent retry creates zero duplicate `WorkItem`s or emails; downstream send failure surfaces `Failed` + retry affordance without losing CRM records or showing false `"Sent"` state.

---

### Slice 6 — Sales Command Center & Scoped P0 Reporting (`SCRIPE-745`)
- **DoR**: Slice 4 + Slice 5 complete + signed `PD-5`.
- **Backend Track (`codex-backend`)**: `GET /api/v1/crm/reports/pipeline` (`crm.reports.read`) and bounded audited `POST /api/v1/crm/reports/export` (`crm.reports.export`), applying tenant + `D4` visibility predicates in SQL **before** `GROUP BY`/`SUM`/`COUNT` and grouping monetary totals by ISO `CurrencyCode`.
- **Frontend Track (`antigravity-frontend`)**: `crm/overview` (`#5:2`, `#18:3`, `#65:757` AR, P0 scope without AI forecast widgets) and `crm/reports` (`#12:2`).
- **Vertical-Slice Integration Gate**: Out-of-scope records never influence KPI totals; zero cross-currency silent summing; all figures labeled *Pipeline Estimates*.

---

### Slice 7 — HQ Fulfillment Handoff & Platform Sales Safe Cutover (`SCRIPE-743`, `SCRIPE-742`)
- **DoR**: Gate 0 (`SCRIPE-741` preflight signed) + Slice 4 complete + signed `D6` & `PD-6` + explicit owner cutover authorization.
- **Backend Track (`codex-backend`)**: `CrmFulfillmentRequest` + `POST /api/v1/crm/opportunities/{id}/fulfillment-requests` (`provider.sales.fulfillment.request` `PlatformOnly` + `HqTenantId` + independent target checks) + `IHqFulfillmentHandoffService` (`SCRIPE-743`); `CrmLegacyOrigin` backfill adapter + `Crm:HqPlatformSalesCutoverMode` `/contact-sales` router (`SCRIPE-742`).
- **Frontend Track (`antigravity-frontend`)**: HQ-only Fulfillment Request action/status panel in HQ CRM Deal Workspace (hidden in all customer tenants) + `/contact-sales` response compatibility.
- **Vertical-Slice Integration Gate**: Customer tenants receive `403`/`404` on HQ fulfillment routes; dry-run backfill achieves 100% row disposition & checksum parity; single-writer switch and non-destructive rollback rehearsal pass.

---

### Slice 8 — Independent Security, Accessibility, Multi-DB & Release Gate (`SCRIPE-747`)
- **DoR**: Slices 0–7 complete.
- **Joint Verification Gate (`codex-backend` + `antigravity-frontend` + Independent Reviewer)**:
  - Full 2-tenant adversarial test matrix (`D4` ACL, encrypted ID probing, Party FLS redaction, tenant-admin vs protected-super-admin `PlatformOnly` & `X-Tenant-Context` checks), PostgreSQL integration suite, SQL Server & Oracle migration verification (updating status from `NOT_VERIFIED` only where executed on real engines), Playwright E2E journey, WCAG keyboard + EN/AR RTL audit, and `scripe check` green.
