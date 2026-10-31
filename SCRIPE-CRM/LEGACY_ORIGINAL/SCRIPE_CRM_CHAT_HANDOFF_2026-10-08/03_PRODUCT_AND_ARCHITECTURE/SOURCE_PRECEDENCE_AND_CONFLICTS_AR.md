# Authority, source order, explicit conflicts and interpretation rules

## Governing rule

Consult `SOURCE_OF_TRUTH_GOVERNANCE.md`: separate product intent, target architecture, as-built verified code, execution status and historical reference. A source marked CURRENT in 2026-07 or 2026-10 is not automatically accurate about October live code. Audited evidence level matters. If text and current code conflict about present behavior, investigate code, migrations, tests and runtime before announcing fact. If product scope is proposed, owner signoff required.

## Source use and quality

1. **Current Figma file** is authority for **current design artifact**, not product policy or current implementation.
2. **CRM_P0_DECISION_PACKAGE_RC2.md (2026-10-08)** is owner signoff proposal for specific P0 choices and functionality. Its approved boundary statement is not a blanket approval of all recommendations.
3. **Party As-Built Audit (2026-10-07)** is `E2_STATIC`, no DB/runtime validation.
4. **Source of Truth Governance (Oct)** is governing document framework, not verified completion of every canonical document.
5. **MASTER_PRD/ARD** are legacy compilation/mega-docs in source archive, often large and poorly normalized, NOT a reason to ignore latest explicit founder decisions or newer audits.
6. **2026-07 brand design tokens reference** is historically useful neutral-first design guidance; actual current Figma dark lime concept has to be reconciled with latest app tokens/brand, not overridden in silence.
7. **Company Identity Current** separates SCRIPE company and Sports Operations OS.
8. **Legacy blueprints, docs.zip, SCRIPE-Vertical and old workbench** are reference snapshots, not current backlogs or implementation proof. No auto-deletion or blind migration.

## Concrete conflicts/unapproved assumptions

| Topic | Apparent mismatch | Safe treatment |
|---|---|---|
| HQ sales vs Platform Console | HQ internal tenant is proposed/accepted architectural pattern, but user initially challenged superficial 'SCRIPE is just another customer tenant' | Present this as internal business tenancy logically separated from provider control plane. Never bypass platform authority. |
| Pipeline count | Figma 4 pipelines; RC2 suggests P0 one editable default | Figma is conceptual; get owner signoff before implementing multi-pipeline. |
| Stage lifecycle | Figma 6 Kanban columns incl Closed Won; RC2 wants terminal outcomes separate from active stage identity | Align design & data after decision; preserve historical stage semantics. |
| Forecast analytics | Rich Figma metrics and charts; RC2 P0 basic reports, no advanced forecasting | Mock values only; future scope or conditional feature flag. |
| CRM runtime custom fields | Settings mockups show configurable fields/pipelines | Concept not proof of dynamic metadata backend. Gate with real business demand and API. |
| Party identity read | Party Audit's nullable TenantId and access concerns | E2 static only, need code and provider integration tests. |
| Phone uniqueness | User wants avoid duplicate customers with same phone | Not universal uniqueness; shared family phones and reuse exist. Define tenant-level dedupe policy, verified identity and manual review. |
| Party lead conversion | Some old docs imply Lead = Party or auto tenant | Reject automatic creation and provisioning. |
| Financial ownership | Older audits called all billing Finance | Platform billing/Entitlements vs Tenant Finance must remain separate with semantic ownership. |
| Figma colors | Earlier reference JSON has violet brand primitives; current CRM Figma is lime-first dark per image/logo preferences | Use current visual decision while reconciling with exact application design tokens before implementation. |
| Current code | Old audit said CRM module not standalone | Verify current repo at new handoff time; do not claim still absent. |
| Agent execution | Previous Codex cloud use angered user | Work locally unless explicit authorization for cloud edits or PR. |

## Snapshot status and references

`CRM_P0_DECISION_PACKAGE_RC2.md` includes snapshot refs (2026-10-08): monorepo `8860e22ac1a9e1811442e58c1be2b3530564d686`, Backend `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`, Frontend `7b27d47b22d9047339c3e530d6d5dc89f1502031`. These are only document snapshot IDs, NOT guaranteed GitHub HEAD after transfer.

Party audit (2026-10-07) describes read-only repo `QA/Refactor-Venue` and main differences and no tests executed; do not transform historical ref into implementation status.

## Technical and product rule summary

- TenantId from authenticated context; object/team ACL across list/detail/search/report/export.
- Cross-module IDs/read contracts, no EF navigation across separate bounded contexts.
- Party person is not necessarily login/employee; a CRM account link does not create entitlement.
- CRM Won is sale outcome, external fulfillment in different context and possibly no tenant.
- Preserve original captured lead snapshots and provenance.
- Explicit authorization/approval/idempotency on SaaS provisioning.
- Don't assert current backend/frontend coded from Figma designs.
- Existing features in project docs should be checked against repo before marking Done.
