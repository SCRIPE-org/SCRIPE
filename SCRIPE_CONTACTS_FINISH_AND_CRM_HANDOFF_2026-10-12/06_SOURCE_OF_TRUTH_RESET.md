# Minimal, permanent source-of-truth reset

The owner intentionally removed the old scattered requirements/report folders because of staleness and duplication. **Do not re-import reports.zip wholesale** or recreate 70 stale Markdown files. In the repo, create/update at most:

1. `docs/contacts/CONTACTS_CURRENT.md` — current, short *living* product scope and architectural contract, exactly what C1 includes, what C2 includes, allowed Party/ContactPoint ID semantics, permissions, source links, explicit deferred product decisions and CRM dependency contract. Respect any existing canonical governance location; if a current source-of-truth system already exists, update it in place instead.
2. `docs/contacts/CONTACTS_EXECUTION_LEDGER.md` — small checklist of slices G0–G4, with one owner, status, source anchor, test command/evidence reference per item. If issue tracker is authoritative, link issue IDs instead of duplicating descriptions.
3. A **single evidence manifest**, `docs/contacts/CONTACTS_RELEASE_EVIDENCE.md` — exact build/DB/provider/test timestamps, API/Playwright test commands, screenshots path and known NOT RUN. Keep screenshots/logs in ignored local artifact storage or an approved small existing evidence location, not an unbounded report hierarchy.

### Source hierarchy
(1) Currently checked-out code + applicable `AGENTS.md` and nested repository rules + direct CLI behavior, (2) owner-approved PRD/ADR/product decisions and platform contracts, (3) passing executable tests and runtime evidence, (4) historical reports (only as pointers). Missing historical documents do not confer authority to invent requirements.

### Decision register entries to resolve
- Contacts completion scope: C1 vs C2 high-value Odoo-inspired functions.
- Person idempotency required/optional and retry policy; same for ContactPoint, backed by actual source.
- Legacy generic root-only create external/known caller deprecation plan.
- CRM logical Party reference persistence and encrypted-token key rotation strategy.
- Representative/affiliation module ownership; whether required before first CRM customer role.
- Phone/email normalized lookup match visibility, no global uniqueness assumed.
- SQL Server/Oracle support expectation for upcoming release, versus local Postgres-only gate.

These are precise decisions, not a request to create dozens of new ADRs. Ask the owner only if two reasonable options truly materially change schema/security/product behavior; include a recommended default and tradeoffs.
