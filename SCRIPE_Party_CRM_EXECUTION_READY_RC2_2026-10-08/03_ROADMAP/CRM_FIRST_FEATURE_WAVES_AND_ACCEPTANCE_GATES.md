# Controlled Feature Waves — Source Pack → Party → CRM → HRMS → Venue/Finance

**Founder intent:** Corporate source pack spanning all modules and features with evidence, then Party contract stabilization, CRM first major new module, HRMS, Venue/Finance. The dates below are not promised. This sequencing does not block reading and documenting other codebases in parallel.

## Source pack milestones (documentation work itself)

| Stage | Completion criteria | Current evidence |
|---|---|---|
| DOC-00 Corpus inventory | All source families indexed and precedence tagged | Partial: docs.zip 348 archive members; repo main tree module summary; master resources known |
| DOC-01 Current-state map | Every backend/frontend artifact tied to a module/feature, and code/test/runtime state recorded | Partial: Party/selected CRM & HRMS & Finance and Venue picker |
| DOC-02 Domain contract map | For every module data owner, links, invariant and permitted uses, with drift/contradiction ledger | Partial: Party and CRM critical boundaries mapped |
| DOC-03 Approved PRD | Feature-by-feature business rule, acceptance, market/business value and versioned decisions | Open: master PRD requires source-grounded rewrite/reconciliation |
| DOC-04 Approved ARD | Aggregate, scoped access, storage, message/outbox, failure, extension, deployment and integrations | Open: master ARD source-grounded reconciliation |
| DOC-05 Approved ERD | Each module entity/schema/ref/invariant/index/constraint, including historic migration | Open; cannot infer from story documents |
| DOC-06 UX design system | Each role's page flow, validation and error, keyboard/a11y, EN/AR/RTL | Partial Party frontend source review only |
| DOC-07 Delivery plan | Feature IDs, priority, source-state, precise dependency, milestone, test acceptance, owner | Initial feature catalog in Party/CRM; other modules pending |
| DOC-08 Audited line-by-line trace | All actual files read, with symbol map, linked tests and change hash | **Not done**; requires systematic future audits |

## Party P0 readiness slices

- `PARTY-P0-001`: atomic typed creation, immutable category and stable identity; with incompatible legacy data report/migration.
- `PARTY-P0-002`: internationalized name and original input preservation; specific column model to approve.
- `PARTY-P0-003`: contacts, normalization, tenant-scoped read/write policy and phone/email candidate resolution.
- `PARTY-P0-004`: identifier type/issuer/country/privacy and uniqueness classification, plus secure matching when permitted.
- `PARTY-P0-005`: safe duplicate candidate resolution and no-broken-history policy. Advanced interactive merge can be a later slice **only if CRM entry gate defines a stable reference strategy**.
- `PARTY-P0-006`: business-readiness validation contracts, server-side consistency and privacy-safe missing-fields reporting.
- `PARTY-P0-007`: test/migration/per-provider acceptance with cross-tenant security and existing Venue customer records.

## CRM delivery slices — product functionality, not scaffolding

- `CRM-P0-001`: approved Lead/Inquiry, Party-backed Accounts/Contacts and business capture/qualification model.
- `CRM-P0-002`: basic workflow and CRM screens with assignment, statuses, activities, audit and permission models.
- `CRM-P0-003`: Opportunity and configurable pipeline, multiple concurrent deals per account, stage history.
- `CRM-P0-004`: SCRIPE HQ Contact Sales intake migration from Entitlements, controlled public endpoint cutover.
- `CRM-P0-005`: secure SaaS provisioning **request** or existing tenant upgrade integration, with explicit outcome and idempotency.
- `CRM-P0-006`: non-SaaS delivery outcome (custom development, consulting, integration, partnerships) without fake tenant creation.
- `CRM-P1-007`: sales forecasts, configurable lead scoring, imports, multi-currency, automation, richer reporting — justify by evidence.

## HRMS / Venue / Finance integration ordering

- `HRMS-P1-001`: Party-backed StaffMember and resolved HR/Identity/person ownership; migration and privacy.
- `VENUE-P1-001`: replace name-only Party Quick Create with canonical composite creation and contextual contact gates (separate Venue stream).
- `VENUE-FIN-P1-002`: operational booking deposit, payment, cancellation/invoice states, with Finance as money owner; exact order decided after dependency review.

## Strict gates

- `GATE-1` = source states distinguish current, approved, proposed; no marketing claims masquerade as code.
- `GATE-2` = approved Party/CRM domain invariants stable before schema, no cyclic ownership.
- `GATE-3` = implementation build/tests and three providers green before deploy.
- `GATE-4` = security negative tests (tenant isolation/PII/privileged provisioning) and end-to-end business flows green.
- `GATE-5` = migration, rollback, monitoring, support and full acceptance receipts.

## Conflict/decision policy

Do not treat `PartyPerson.FirstName` or `TaxId` as immutable schema decisions; only the approved **type identity + atomic creation** is frozen. Contact policy principle and Venue phone requirement are approved. Search vendor/index, field schema, phone verification and which financial gates apply to booking remain open. These open details must appear in an open-decision register with owner and dependency, not silently chosen by an agent.


## Newly verified P0 integration risk (legacy Contact Sales)

`CRM-P0-004` must include preserving sales enquiries from **existing tenants**. The current Contact Sales code can reject matching company/subdomain with `workspace_exists`; this belongs to a tenant-provisioning collision guard, not to global CRM intake. Also ensure `CRM-P0-005` uses recoverable idempotent fulfillment: current lead-convert invokes tenant provision before persisting lead status and has an explicit `SAGA PARTIAL FAILURE` logger on save failure. These are direct `main` source findings at snapshot SHA, not inferred future architecture.
