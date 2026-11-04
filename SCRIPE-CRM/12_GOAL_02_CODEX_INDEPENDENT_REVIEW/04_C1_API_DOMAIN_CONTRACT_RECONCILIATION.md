# C1 API and Domain Contract Reconciliation

**Status: PROPOSED — NOT FROZEN.** Owner decisions D1–D6 remain unsigned. This document provides one internally consistent candidate so disagreements are visible; it does not grant implementation authority.

## Opportunity and Party identity

RC2 §C.2 describes `Opportunity.LeadId`, `AccountId`, and `PartyId` as optional (`CRM_P0_DECISION_PACKAGE_RC2.md:107`). Argon’s C1 entity table says optional (`06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md:80`), while ERR-D2 asserts every Opportunity requires `CustomerPartyId` (`10_SOURCE_RECONCILIATION_ERRATA_AND_BLOCKERS.md:52`). The latter has no support in the cited RC2 entity row.

**Proposal:** keep `LeadId?`, `AccountId?`, and `PartyId?` optional in the candidate schema. Ask Product whether the Party link becomes required at creation, qualification, close, or only for a fulfillment outcome that needs a canonical customer. Never infer that every opportunity must create a Party. Support Person and Organization types only according to signed D1. No CRM copy of Party name, legal identifiers, address or ContactPoint.

## Opportunity stage move

### Candidate singular contract

- **Route:** `POST /api/v1/crm/opportunities/{encryptedOpportunityId}/stage`
- **Permission:** `crm.opportunities.stage`; require `crm.opportunities.stage.override` for an approved skip/backward transition and reason. This matches RC2 `:78,122`; remove `crm.opportunities.move_stage` and `crm:pipeline:override` aliases from implementation-facing contracts.
- **Request DTO (proposal):**

```json
{
  "targetStageKey": "default.proposal",
  "expectedRowVersion": "<base64 opaque version>",
  "reason": null
}
```

- **Idempotency:** require `Idempotency-Key` for retried mutations; scope by tenant, actor and operation. Store a request hash and response/result reference in CRM’s own DB transaction. Same key/different payload returns conflict. This is a proposal until the shared idempotency mechanism is confirmed for the module.
- **Server checks:** decrypt ID; scope tenant and object ACL before lookup response; validate pipeline version and StageKey, active-stage transition, reason/override permission, row version, and any signed gate requirements. Do not accept arbitrary client-supplied probabilities or terminal outcomes as stages.
- **Errors:** `400` malformed payload/ID; `403` action/override denied; opaque `404` for absent, foreign-tenant or unreadable object; `409` stale RowVersion or idempotency-key payload mismatch; `422` invalid transition or missing signed gate facts. Align ProblemDetails/error codes with `.agents/rules/api-conventions.md`.

Figma handoff currently says `/move-stage`, request `{targetStageId,rowVersion,overrideReason?}`, `crm.opportunities.move_stage` (`02_FIGMA_MCP_SCREEN_COMPONENT_INTERACTION_AUDIT.md:39,53`). Pick one name/shape before client generation. A stable `StageKey` plus pipeline version is preferable in the RC2 design (`CRM_P0_DECISION_PACKAGE_RC2.md:76`); IDs remain opaque transport values if included in response.

## Stages and terminal close

RC2 proposes these five active stage keys, in this stated sequence: `default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`. `default.closed_won` / `default.closed_lost` are terminal outcomes, not ordinary editable stages (`CRM_P0_DECISION_PACKAGE_RC2.md:74-78`). Exact transition adjacency, probabilities, required fields, tenant-editable order and close-fact fields remain owner signoff items. No default probabilities are evidenced by RC2.

Close should be a distinct command/route proposal, for example `POST /api/v1/crm/opportunities/{id}/close`, permission `crm.opportunities.close`, with `{ outcome: "Won"|"Lost", outcomeKind?, lossReasonCode?, closeNotes?, expectedRowVersion }`. Keep the five HQ commercial outcome kinds only in HQ-authorized mode and only after permission/context design; ordinary CRM must not see provider-only controls. `Won` changes CRM sales state only. It does not provision a tenant, create a subscription, or claim cash collected.

## Party read/write contracts

`IPartyReader.GetByIdAsync(tenantId, partyId)` is compiled and returns a bounded summary; the candidate `ICrmPartyReadService` and `ICrmPartyWriteFacade` are not current compiled interfaces. The Party read contract should expose purpose-scoped `GetPartySummary` and bounded `SearchPartyCandidates`, with FLS-filtered fields and same-tenant semantics. The write facade must keep writes inside PartyKernel and define separate operation-level idempotency receipts for Party, ContactPoint and relationship unless a composite Party command is explicitly implemented.

No cross-module EF navigation/FK, direct CRM Party DbContext access, or cross-context transaction. In the two-commit flow, make retry/orphan reconciliation explicit as described in [03](03_SECURITY_TENANCY_AND_PARTY_BOUNDARIES_REVIEW.md).

## Ownership / row scope / DTO handling

All CRM rows carry tenant scope. Define owner/team/manager visibility only after signed D4; apply scope before count, page, aggregation, export and party-resolution operations. All IDs in API transit follow SCRIPE encrypted-ID conventions; never return raw GUIDs. Keep DTOs in Application and consume through frontend repository/service layers; do not import backend DTO/API types into Views/ViewModels. Frontend module remains under `src/modules/crm/{sub-module}/`, uses `@core/ui/*`, and owns EN/AR locales with RTL parity.

## Open decisions before freeze

1. Sign D1–D6, preserving exact A/B/C source text; historic recommendations are not approvals.
2. Decide whether/when Opportunity Party link is mandatory.
3. Approve stage order, allowed transitions, terminal close facts, override/reopen role policy, stage probabilities if any, and currency behavior.
4. Decide HQ-only outcome presentation and fulfillment permissions; ensure delivery target owner is known.
5. Freeze DTO versioning, encrypted ID format, idempotency behavior, error codes, audit fields and row-version encoding against actual SCRIPE conventions.
6. Name the Party and CRM backend issue owners; verify live Jira only on `scripe.atlassian.net`.
