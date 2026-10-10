# SCRIPE Contacts → CRM Start Gate

**Purpose:** determine when Contacts is a reliable dependency for upcoming `CRM.TenantCRM` work. CRM itself is out of scope now. This gate does **not** demand every Odoo feature.

## Mandatory supported workflows

| ID | Workflow | Evidence needed | State |
|---|---|---|---|
| CT-01 | Create Person with raw Unicode `FullName`, exact replay safe under same intent, independent of contact method | real API + relevant DB test, frontend retry UX | OPEN |
| CT-02 | Create Organization with distinct `LegalName`, stable ID, safe retry or explicitly controlled timeout recovery | real API + relevant DB test; durable receipt gate must pass for automatic retry | OPEN |
| CT-03 | Find existing Person/Org by usable authorized name and phone/email where present; select encrypted `PartyId` instead of recreating | tenant-safe, permission-safe directory/lookup, stable pagination, real frontend browser flow | OPEN |
| CT-04 | Create/edit/view multiple phone/email methods; detect secondary-save failure without duplicate Party; representative links existing Person to Org | real persist/read/partial-failure workflow | OPEN |
| CT-05 | All supported creation flows bypass root-only legacy `POST /api/v1/Parties`; legacy external callers inventoried and mitigation planned | source usage map and compatibility decision (no unapproved removal) | OPEN |
| CT-06 | Sensitive fields, FLS, tenant boundaries, permissions, feature/quota, soft-delete visibility and safe API IDs | 200 restricted and unrestricted HTTP tests; negative role/tenant cases; concurrent quota tests | OPEN |
| CT-07 | Contacts visible and functional EN/AR RTL on desktop/tablet/390 mobile; honest verification/readiness statuses; meaningful recovery states | screenshot artifacts + human visual review + accessibility/browser tests | OPEN |
| CT-08 | Actual frontend → backend → persisted DB smoke for key workflows, without mocked auth/API; seed/migrations safe, relevant providers validated or scoped deployment provider approved | command output/screenshots/logs with secrets redacted; approval required for DB writes | OPEN |
| CT-09 | Stable Party-owned *lookup/select existing or create typed new* integration contract documented for CRM without editing CRM now | payload shape, auth/scope, error mapping, forbidden PII, immutable canonical reference, contract tests | OPEN |

`OPEN` is the default until evidence is attached and reviewed; never mark closed from agent prose alone.

## CRM should NOT wait for these by default

- Full identity merge and cross-module reference rewiring (future governed action, no automatic merge)
- Full Odoo import/export, bulk actions, saved searches and chatter
- Auto-validation against national registries; tax identifier uniqueness assumptions
- Elaborate completeness metrics, AI dedup ranking, global fuzzy search service
- Every optional address subtype/tag/notes capability, unless an **actual first CRM use case** proves it mandatory
- Permissioned Governance/Duplicate review dashboard beyond a safe basic duplicate hint

## Release blocker policy

- Blocking: data integrity, tenant/FLS leakage, raw IDs in the intended canonical consumer contract, untyped newly created Party, broken find/reuse, duplicate create on retry, unusable permission/feature handling, nonworking core forms or integration.
- Conditional: new schemas for Org idempotency/addresses, provider-runtime verification. Prepare and obtain owner approval separately; do not apply changes on current/shared DB without it.
- Deferred with explicit owner: advanced Odoo parity and UI extras without proof of immediate CRM dependency.

## Evidence handoff expected from each agent

**Codex:** exact controller/DTO/service/lookup contracts, test logs with status and scope, authorized legacy FLS 200 proof, legacy route caller matrix, schema approval needs, safe limits and deferred list.

**Antigravity:** working flows, actual screenshots bundle, real vs mocked test separation, full EN/AR copy check, localization and responsive defects, existing components reused, matching client/repository contracts.

**Joint:** accepted CRM selection contract, actual integration smoke, working create/reuse sample for both Person and Organization, readiness sign-off with blockers stated rather than greenwashing.

## Source verification reminder

The user's earlier statement said prior Party migrations **had been applied**. Lack of a production database or being in development does **not** prove no DB/schema or migration history exists. Always discover actual local database provider/state read-only and ask before any write or schema application.
