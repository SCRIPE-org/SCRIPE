# SCRIPE CRM P0 — Founder Product Decision Record

- **Record ID:** `CRM-P0-OWNER-DECISIONS-2026-10-27`
- **Decision date:** 2026-10-27 (Africa/Cairo)
- **Decision origin:** Founder/user confirmation in SCRIPE planning conversation following presentation of the exact R2 recommendations: **“متفق معاك لو الكلام على عظمة تتم زي ما قلنا قبل كدا”**.
- **Recorded status:** **FOUNDER APPROVED IN CONVERSATION, SUBJECT TO THE ENTERPRISE QUALITY/ARCHITECTURE GATES BELOW.**
- **Evidence transfer status:** **PENDING local source-pack/Jira evidence entry** (Argon Goal 03). Do not falsely claim cryptographic signing or live Jira approval.
- **Technical contracts:** `C1` remains **PROPOSED / NOT FROZEN** until reviewed and explicitly versioned.
- **Source priority:** Original `CRM_P0_DECISION_PACKAGE_RC2.md` exact choices + corrected Argon R2. Historical suggestions are not an override of this approval.

## A. Founder choices D1–D6 (approved from R2 proposal)

| ID | Chosen option | Binding P0 meaning |
| --- | --- | --- |
| **D1** | **B** | B2B-first, but support buyers that are either Party Person or Party Organization; **no dummy company** for individuals. |
| **D2** | **B** | Authorized sales users may create an Opportunity directly without first creating a Lead; require documented source, rationale and audit. This does **not** force a Party at creation. |
| **D3** | **B** | One tenant-editable default pipeline in P0, with stable stage identities and historical integrity; multiple pipelines deferred beyond P0. |
| **D4** | **B** | Deny by default outside Owner, assigned Team, and explicitly granted Managers; enforce centrally and server-side before reads, counts, search, reports and export. |
| **D5** | **B** | CRM owns append-only sales Activity timeline; WorkManagement owns follow-up tasks, Communication owns outbound message sending/delivery. No duplicate task engine or SMTP inside CRM. |
| **D6** | **C** | Typed services/project handoff to delivery owner, not project execution inside CRM; safe audited manual acceptance until a real receiver exists. |

**Approved code:** `B / B / B / B / B / C`.

## B. Detailed product policies PD-1–PD-6 (approved from R2 proposal)

| ID | Approved policy | Non-bypassable boundaries |
| --- | --- | --- |
| **PD-1** | `Opportunity.LeadId?`, `AccountId?`, `PartyId?` optional at creation and early Discovery. An appropriately verified canonical `PartyId` becomes required **before entering `default.proposal`, before Won closure, and before any customer-bound HQ fulfillment**. `Lost` needs no Party link. | Stage override/manager privilege must **not** bypass mandatory Party identity. PartyKernel owns canonical identities. No unverified auto-merge. |
| **PD-2** | Exactly five initial active stable stage keys in order: `default.discovery` → `default.qualification` → `default.solution_fit` → `default.proposal` → `default.negotiation`. `default.closed_won` and `default.closed_lost` are terminal outcomes **not active Kanban stages**. Probability percentages are optional tenant metadata; no invented default percentages. | Stage labels/order may be configurable as allowed by C1 while preserving stable keys/history and lifecycle semantics; do not turn Figma 6th column into P0 behavior. |
| **PD-3** | Forward movement follows adjacency by default. Skipping or moving backward requires `crm.opportunities.stage.override` and an audited reason. Closure uses a dedicated command. Reopening closed deals requires `crm.opportunities.reopen`, reason and history; **blocked when an HQ fulfillment request is active or has succeeded**. | Override never bypasses tenant/PBAC/object ACL/FLS, Party requirement, immutable history, concurrency or legally required closing facts. C1 must specify exact allowable reconfiguration/transitions and failure semantics. |
| **PD-4** | `Lost` requires controlled `lossReasonCode` (competitor details conditionally, as supported). `Won` requires `closeNotes`. Ordinary customer tenants use standard `DealKind` (`NewBusiness`, `Expansion`, `Renewal`, `Services`); SCRIPE HQ alone sees one of `NewSaaS`, `ExistingTenantExpansion`, `DeliveryEngagement`, `PartnerEngagement`, `OtherCommercialOutcome`, with approved evidence requirements **before fulfillment**. | CRM Won **never** creates a tenant, subscription, recognized revenue or payment. HQ provider features invisible in normal customer tenants. |
| **PD-5** | Every Opportunity has ISO 4217 `CurrencyCode` (tenant default may prefill). Reporting/aggregation groups or filters by currency; never silently sum unrelated currencies. Label amounts **Pipeline Estimates**, not Finance revenue/cash. | No unapproved FX conversion engine or fabricated metrics. |
| **PD-6** | HQ fulfillment route requires `PlatformOnly` permission `provider.sales.fulfillment.request`, active/explicit `HqTenantId`, and independent authority at destination (`tenants.create` for `NewSaaS`; Entitlements permission for expansion). `DeliveryEngagement`, `PartnerEngagement`, `OtherCommercialOutcome` use audited `PendingApproval` / `ManualReview` until target adapter/owner is approved. | One durable idempotent fulfillment intent; no direct CRM tenant provisioner, no tenant creation for existing tenant expansion or bespoke work. |

## C. Binding enterprise implementation quality bar

The agreement is expressly conditional on maintaining SCRIPE's **existing architecture and design system**, no shortcuts presented as completion:

1. **Architecture first:** follow repository `AGENTS.md`, `.agents/rules`, modular-monolith + CQRS/Result, provider portability, module-owned data/DI, approved integration seams. No cross-module DB writes or transactions.
2. **Security first:** multi-tenancy + record/team ACL + field masking + object access + encrypted HTTP IDs + audit + idempotency + concurrency + safe retries verified against relational tests and real API.
3. **Design excellence with functional truth:** inspect Figma via MCP, reuse `@core/ui/*` and `--nx-*`, respect design tokens, responsive EN/AR + RTL, keyboard/touch accessibility, all loading/error/empty/denied states. No hardcoded production mocks, false success, or dead interactions.
4. **Safe legacy extraction:** only after `SCRIPE-741` source-data audit, field-by-field reconciliation, privacy/retention approval, feature-flagged **single writer**, durable provenance, shadow reads, rollback rehearsal, and separate owner cutover authorization. The legacy writer remains authoritative until safe cutover.
5. **Actual acceptance evidence:** one vertically bounded slice at a time; backend+frontend real HTTP integration, negative tenant/FLS tests, disposable PostgreSQL verification, provider-portable artifacts, locale/visual/E2E evidence, independent Codex code review and Argon UX review. Build success alone is insufficient.
6. **Protected existing work:** no destructive Git, reset, migration against production, submodule/worktree manipulation, unrelated Core refactor, Jira release/sprint activation, or deployment without explicit authorization and gate evidence.

## D. Technical freeze and scheduling are separate authorizations

- **Approved in this record:** business choices D1–D6 and detail policies PD-1–PD-6 **as presented in Argon R2 and the preceding assistant summary**.
- **Not approved/claimed:** any specific C1 API/DTO contract not yet verified, executable Party facade, migration/cutover, changes to Jira statuses, programmatic owner signature, new Jira issue, scheduled sprint dates, production readiness or unrestricted execution of all 25 tickets.
- **Next:** Argon Goal 03 synchronizes this approval into local canonical decision files and, on verified `scripe.atlassian.net` only, associates the evidence with SCRIPE-730. It drafts the C1 Release Candidate and checks Jira ownership. Codex then performs one bounded technical contract review before C1 freeze.
- **Remaining engineering detail:** exact technical representations (e.g., `StageKey` storage, DTO schema, outcome validation codes, stage reconfiguration rules) must be reviewed against current code and approved as versioned C1; agents must not reinterpret the choices.

## E. Founder confirmation trail

Owner's chat statement confirms agreement with the previously presented D1–D6 and PD-1–PD-6 recommended policies, under the SCRIPE enterprise-quality conditions. This record is a faithful documentation of that confirmation, **not** a forged electronic signature, completed Jira workflow, or automatic approval of technical implementation.
