# Six Founder Product Decisions — Signoff Form (UNSIGNED)

**Source:** original `CRM_P0_DECISION_PACKAGE_RC2.md` (2026-10-08), section A. Recommendations are explicitly *not approvals*. Approval of one choice does not approve implementation or migration.

| # | Question | Choices | Historic recommendation | Founder signed choice/date |
|---|---|---|---|---|
| 1 | Individual buyers B2C | A B2B only · B B2B-first Person & Organization · C equal B2B/B2C | B | **PENDING** |
| 2 | Direct Opportunity without Lead | A always require Lead · B direct permitted with source/rationale · C managers only | B | **PENDING** |
| 3 | Pipelines in P0 | A one fixed global · B one tenant-editable default · C multiple configurable | B | **PENDING** |
| 4 | Record ACL / visibility | A owner only · B owner + assigned team + explicit manager grant · C tenant-wide | B | **PENDING** |
| 5 | Follow-up tasks & messaging | A CRM duplicate own engines · B WorkManagement + Communication integration · C timeline only | B | **PENDING** |
| 6 | Bespoke/custom handoff | A delivery inside CRM · B project-as-task · C typed handoff to delivery owner | C | **PENDING** |

**Decision record fields for each:** option, rationale, approval actor, date, constraints, impact, C1 contract version, Jira reference SCRIPE-730, authorizing statement.

**Additional approved detail needed before concrete stage coding:** default stages + stage IDs/keys, transition graph, required close facts, override ACL, currency semantics, tenant admin permissions. RC2 proposes stable keys and terminal Won/Lost; Figma depicts six stage columns and often an ordinary CLOSED WON column, **a known mismatch** to reconcile before coding.

**Example signoff block:** `#3 B; 2026-MM-DD; authorized by <owner>; exceptions <...>; approved *for product rules only*.` Without explicit content, agent must label proposed.

---

## Goal 03 Addendum — Owner Conversation Approval Synchronization (2026-10-27)

- **Provenance Status:** `APPROVED BY OWNER IN CONVERSATION ON 2026-10-27; CANONICAL DOC/JIRA EVIDENCE SYNCED IN GOAL 03` *(Historic lines 1–18 above are preserved verbatim as the original `2026-10-08` RC2 unsigned form snapshot. This addendum records the founder's chat confirmation in SCRIPE planning conversation; it is **not** a cryptographic/electronic signature and does **not** transition `SCRIPE-730` out of `Backlog` or freeze technical contract `C1`.)*
- **Canonical Decision Record:** [`SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md`](../../13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md) (`Record ID: CRM-P0-OWNER-DECISIONS-2026-10-27`)
- **Approval Actor & Date:** Seif Moustafa (Founder / Product Owner), `2026-10-27` (`Africa/Cairo`)
- **Authorizing Conversation Statement:** *“متفق معاك لو الكلام على عظمة تتم زي ما قلنا قبل كدا”* (accepting the complete Argon R2 recommended `D1`–`D6` and `PD-1`–`PD-6` package, subject to SCRIPE enterprise architecture, security, UX, migration, and slice-acceptance gates)
- **Live Jira Evidence Reference:** [`https://scripe.atlassian.net/browse/SCRIPE-730`](https://scripe.atlassian.net/browse/SCRIPE-730) (`cloudId: 74a16902-07a7-43df-89a6-23a9ecf27432`, issue `id: 11232`, structured comment **`id: 10548`** recorded `2026-10-27T23:14:44+03:00`; workflow status intentionally preserved in `Backlog`)
- **C1 Technical Contract Version Status:** [`05_CRM_C1_RELEASE_CANDIDATE.md`](../../13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) — **`C1-RC1 — READY FOR TARGETED CODEX TECHNICAL REVIEW` (`NOT FROZEN`)**

### A. Synchronized Six RC2 Decisions (`D1`–`D6` = `B / B / B / B / B / C`)

| ID | Approved Option | Rationale | Constraints & Enterprise Guardrails | Impact & C1 Reference | Jira Ref |
|---|---|---|---|---|---|
| **`D1`** | **`B`** — B2B-first, support Person and Organization | Supports both corporate accounts and legitimate individual buyers without inventing dummy companies while keeping P0 UX B2B-first. | Canonical identity stays in `PartyKernel`; no copied master columns in `crm`; FLS enforced via `ICrmPartyReadService`. | `C1-RC1` §2, §6 (`CrmAccountPartyRef`, `PartyTypeSnapshot`) | `SCRIPE-730` (`comment 10548`) |
| **`D2`** | **`B`** — Direct opportunity allowed | Allows authorized sales reps to log already-qualified referrals/renewals without artificial Lead friction. | Requires `crm.opportunities.create` + non-empty `DirectCreateSource` and `DirectCreateRationale` audit fields; does **not** force `PartyId` at creation (`PD-1`). | `C1-RC1` §2, §3 (`POST /api/v1/crm/opportunities`) | `SCRIPE-730` (`comment 10548`) |
| **`D3`** | **`B`** — One tenant-editable default pipeline | Covers tenant label/order customization in P0 without multi-pipeline routing/reporting complexity. | Immutable `StageKey`s; historical snapshots preserved on stage edit/retirement; multiple pipelines deferred beyond P0. | `C1-RC1` §2, §7 (`CrmPipeline`, `CrmPipelineStage`) | `SCRIPE-730` (`comment 10548`) |
| **`D4`** | **`B`** — Owner + assigned team, with explicit manager grants | Balances day-to-day team selling and manager oversight with strict intra-tenant commercial/PII privacy. | Deny by default outside owner, assigned team, and explicit manager grants; enforced in SQL **before** reads, counts, search, reports, existence checks, and exports. | `C1-RC1` §2.3 (`ICrmRecordVisibilityPolicy`) | `SCRIPE-730` (`comment 10548`) |
| **`D5`** | **`B`** — CRM activity timeline + WorkManagement follow-up tasks + Communication send/delivery | Reuses SCRIPE's canonical task and communication engines instead of building shadow engines inside CRM. | Append-only `CrmSalesActivity`; `WorkManagement` owns `WorkItem` state; `Communication` owns outbound send/delivery state. | `C1-RC1` §8 (`ICrmFollowUpTaskService`, `ICrmOutboundCommunicationService`) | `SCRIPE-730` (`comment 10548`) |
| **`D6`** | **`C`** — Typed handoff to delivery owner | Preserves CRM commercial boundary without turning CRM into a project management tool or conflating tasks with engagements. | Durable `DeliveryEngagement` `CrmFulfillmentRequest` routed to audited `PendingApproval` / `ManualReview` until a delivery receiver module contract is approved. | `C1-RC1` §8.3 (`IHqFulfillmentHandoffService`) | `SCRIPE-730` (`comment 10548`) |

### B. Synchronized Detailed Product Policies (`PD-1`–`PD-6`)

| ID | Approved Policy Summary (`2026-10-27`) | Non-Bypassable Boundary |
|---|---|---|
| **`PD-1`** | `Opportunity.LeadId?`, `AccountId?`, `PartyId?` optional at creation and early Discovery/Qualification/Solution Fit; verified canonical `PartyId` required **before `default.proposal`, before `Won` closure, and before any customer-bound HQ fulfillment**; `Lost` never requires `PartyId`. | `crm.opportunities.stage.override` / manager privilege **never** bypasses mandatory `PartyId`; no unverified auto-merge. |
| **`PD-2`** | Five initial active `StageKey`s in order: `default.discovery` → `default.qualification` → `default.solution_fit` → `default.proposal` → `default.negotiation`; `default.closed_won` / `default.closed_lost` are terminal outcomes (never active Kanban columns); stage probabilities are optional tenant metadata (no invented default `%`). | Figma `#8:2` 6th column (`Closed Won`) and `#10:2` 4 pipelines remain visual divergences subordinated to P0 rules. |
| **`PD-3`** | Adjacent forward stage moves by default; skip/backward requires `crm.opportunities.stage.override` + audited `reason`; closure uses `POST .../close`; reopen uses `POST .../reopen` (`crm.opportunities.reopen` + `reason`) and is **blocked when any HQ fulfillment request is active or has succeeded**. | Override never bypasses tenant/PBAC/`D4` ACL/FLS, `PD-1` Party gate, immutable history, `RowVersion`, or required close facts. |
| **`PD-4`** | `Lost` requires controlled `lossReasonCode` (competitor details conditional); `Won` requires `closeNotes`. Customer tenants use standard `DealKind` (`NewBusiness`, `Expansion`, `Renewal`, `Services`); SCRIPE HQ alone sees `NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement`, `PartnerEngagement`, `OtherCommercialOutcome` + `approvalEvidenceRef` before fulfillment. | CRM `Won` **never** provisions a tenant, subscription, recognized revenue, or payment; HQ concepts stay invisible to customer tenants. |
| **`PD-5`** | Every Opportunity carries ISO 4217 `CurrencyCode` (`Iso4217.IsActive`); reports/KPIs group or filter by `CurrencyCode` (zero silent cross-currency `SUM`) and label amounts **Pipeline Estimates** (never Finance revenue/cash). | No unapproved FX conversion engine or fabricated metrics in P0. |
| **`PD-6`** | HQ fulfillment route requires `PlatformOnly` `provider.sales.fulfillment.request` + explicit `HqTenantId` + independent destination authority (`tenants.create` for `NewSaaS`; Entitlements permission for expansion); bespoke/partner/other outcomes queue in audited `PendingApproval` / `ManualReview`. | One durable idempotent `CrmFulfillmentRequest`; no direct CRM `ITenantProvisioner` call; no tenant creation for expansion or bespoke delivery. |
