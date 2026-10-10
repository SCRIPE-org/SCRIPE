# Execution sequence — proposed, not automatic permission to edit

## Gate 0 — Contacts rename + evidence (next chat)
- Decide name: current recommendation UI "Contacts / جهات الاتصال" while internal PartyKernel retained. Read-only exact usage/impact inventory and Odoo live screenshots.
- Get actual Antigravity screenshots ZIP; compare to original SCRIPE reference images; mark UI defects vs backend gaps. Identify existing Party UI generic root call with source trace.

## Gate 1 — Complete original Party P1 security/contract work
- Codex latest 310 tests + quota/error/soft-delete visibility fixes retained. Need successful legacy Person detail FLS HTTP tests with restricted/unrestricted roles and cross-tenant authorization; enforce security defaults by explicit permission policy if necessary.
- Antigravity generic root-only create cutover to typed Person/Org; preserve legal/fullName and stable Person per-intent idempotency; prevent blind Org auto retries.
- Inventory legacy route consumers and no newly created root-only records under Party UI. Retire endpoint only with owner-approved staged compatibility.
- Direct subtype deletion/restore/purge lifecycle decisions; tenant effective entitlement checks; functional local E2E without mocks.

## Gate 2 — Adopt shared idempotency in Org safely
- Coordinate platform's selected contract. Define tenant/scope/payload hash, durable receipt, concurrency/replay, timeout semantics, org success ID and quota same UoW.
- If new schema needed, owner must approve provider-safe migration (PostgreSQL, SQL Server, Oracle) independently from previously applied old migration set. Execute only on isolated DB first, no production.

## Gate 3 — Contacts UX and core data expansion
- Directory, 360 screens, contact methods, org representatives linked to existing Persons; structured addresses, identifiers, sensitive field access, notes/tags only if product decision; no fake verified/status/scoring.
- Use existing SCRIPE design system; EN/AR responsive, keyboard and accessibility, desktop density and detail hierarchy.

## Gate 4 — Party-specific search + relationship semantics
- Adopt shared query/normalization framework; implement purpose-aware Party search with tenant+field protections. Exact phone/email and identifiers permissioned; avoid indiscriminate phonetic/stemming; no requirement for Elasticsearch absent benchmarks.
- Relationship/Role registry, effective dates/direction/provenance, reject invalid cycles/overlaps where domain demands.

## Gate 5 — Governance
- Duplicate candidate creation, review & dismissal, human-controlled merge with survivor/reference policy and auditable outcomes; note cross-module reference rewiring requires a future consumer integration gate.
- Data quality, provenance, audit timeline, governed import/export. Source-backed score algorithms and explicit verification status semantics.

## Gate 6 — Release acceptance
- Backend targeted + full regressions, real API and relevant DB providers, FLS/tenant/feature/quota tests, frontend real E2E + mocked UI tests clearly separately, performance, AR/EN visual/a11y, safe rollback and no unrelated code changes.

## Agent kickoff prompts included separately

See `CODEX_PARTY_CONTACTS_RENAME_READONLY_PROMPT.md` and `ANTIGRAVITY_ODOO_UX_EVIDENCE_PROMPT.md`. They are **for future execution with founder authorization**, not a claim the current repos were audited.
