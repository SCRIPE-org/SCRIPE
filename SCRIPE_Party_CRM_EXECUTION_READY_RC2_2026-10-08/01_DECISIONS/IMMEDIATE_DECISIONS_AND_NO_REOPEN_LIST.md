# Decision Checkpoint for Fast Execution — Do Not Reopen Approved Principles

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

## Locked by founder

- ADR-001: SCRIPE HQ acts as **internal business tenant**, with the **same CRM/Party/HRMS engines** other tenants use. Provider Control Plane remains separate and has privileged SaaS fulfillment integration. Not 3 CRM systems.
- ADR-002: Atomic create Person/Organization root and exactly one subtype; Party Type and canonical PartyId stable/immutable. Progressive enrichment, no fabricated surname.
- ADR-003: Contextual data readiness. The consuming module, not global Party schema, requires additional facts before its business action. Venue booking phone requirement is approved; advance/deposit payment requirement is captured for later Venue/Finance work, not implemented here.
- Names: preserve full name and original script; structured/alternate names optional, no guessed splitting; exact schema remains a proposed design.

## Remaining choices grouped into 3 time-saving decision workshops

| Workshop | Tight decision | Default expert recommendation (PROPOSED) | Impact / cost if postponed |
|---|---|---|---|
| **D1 — Party Identity Data** | Exact person/org naming, contact methods, address and identifier policy | Separate minimal identity from richer canonical verified facts; typed contact/identifier/address, original values retained; protected indexes | Schema migration and data duplication risk |
| **D2 — Party Resolution & Reference Safety** | Exact/fuzzy search, uniqueness thresholds, deletion/merge, scope and permissions | Tenant-scoped tiered matching, no auto-merge on phone/name, original historical receipts preserved, status-only merge disabled | Security and historical finance corruption |
| **D3 — Shared CRM Semantics** | Inquiry/Lead/Opportunity/Account distinction, pipelines, SaaS/custom fulfillment, permission model, migration | One reusable tenant CRM with Party overlays; SaaS fulfillment explicit; HQ public intake via trusted server route; no automatic new tenant on Won | CRM rewrite and unsafe provisioning |

## Proposal-specific warnings

- `PartyPerson.IsMinor` currently required false default when unknown; design unknown-state safely and don't infer age solely from absent DOB.
- Tax identifier is not a generic globally unique value; issuer and country matter.
- `PartyRole.Customer`, `PartyRole.Booker`, `PartyRole.Payer` have ambiguous permanent vs context semantics; do not base Venue/Finance authorization on role enum alone.
- Legacy Lead uses status `Converted` specifically for SaaS tenant conversion. Don't lift it into generic Opportunity lifecycle.
- Initial CRM may use Party as a reference *after matching*, not require immediate durable Party for every spam/unknown public inquiry.
- Party search matching is NOT the same as merging or sharing identities globally across tenants.

## Decision signoff protocol

Each proposed rule becomes approved only when the founder authorizes it. Record `DEC-ID`, reason, rejected options, impact on existing code/schema and supported providers, migration and test plan. Do not claim TARGET_APPROVED for this Phase1 packet's new field/ERD/API suggestions.
