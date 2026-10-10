# SCRIPE Contacts / Party — Comprehensive new-chat handoff

**Created:** 2026-10-10. **Focus:** Party/Contacts product design, Odoo comparison, rebranding impact, architecture safety, and continuation of the already active Party implementation. **Status:** Context and proposed changes; no code or database has been altered by this pack.

## Reading order

1. `00_START/NEW_CHAT_OPENING_PROMPT_AR.txt` — paste into the **new Party/Contacts chat** with this ZIP attached.
2. `00_START/EXECUTIVE_BRIEF_AR.md` — latest state and practical decisions.
3. `01_HISTORY/CHRONOLOGY_AND_FULL_CONTEXT_RECONSTRUCTION.md` — detail of discussions, approvals, agent work, reports, counterclaims and phases.
4. `01_HISTORY/DECISION_REGISTER_AND_EVIDENCE.md` — separates accepted, proposed, reported, verified and open choices.
5. `02_CONTACTS_RENAME/*` — user-facing Contacts versus risky internal PartyKernel rename; change surface and gates.
6. `03_ODOO_REFERENCE/*` — grounded Odoo observations vs proposed SCRIPE target; publicly reachable demo only showed a login prompt.
7. `04_PRODUCT_UX/*` — desired journeys, screens, test criteria, visual assets.
8. `05_BACKEND_FRONTEND_AND_ROADMAP/*` — technical contracts, blockers, execution strategy, shared-platform dependencies.
9. `06_EVIDENCE/*`, `07_PRIOR_HANDOFF/*`, `08_VISUAL_REFERENCES/*` — original reports, ADR, previous context archive, design references.
10. `FILE_MANIFEST_SHA256.json` — included file inventory/checksums.

## Key truth constraints

- This is **not a literal export of hidden chat history**; it is a detailed reconstruction from supplied chat context, previous handoff archive, ADRs and directly uploaded Codex/Antigravity reports. Where unavailable, do not invent earlier messages or details.
- Odoo Runbot live Contacts/CRM pages were **not accessed behind login**. Public official Odoo documentation is cited as evidence. Do not claim actual live screenshots or live UX testing.
- Owner reports migrations applied; this package has **no evidence of isolated PostgreSQL, SQL Server or Oracle runtime parity**. Do not rerun or modify any DB without explicit authorization.
- Codex/Antigravity described work in **local Windows repos**, NOT in this ZIP. Code state must be checked locally and may have advanced.
- No Odoo login credentials are stored in this pack.
- No consumer modules (Venue/CRM/HRMS etc.) should be modified during Party closure; interactions may be contract-reviewed and inventoried.
- Shared platform-wide idempotency and search have a *separate parallel workstream*; do not duplicate or overwrite it.

## Strong working recommendation (NOT an approved full rename)

Call the user-facing application **Contacts / جهات الاتصال**, with sections **People** and **Organizations**. **Retain PartyKernel, PartyId, domain/entity/DB/API/permission stable contracts** until a code-backed naming impact audit and an explicit product/technical decision; never globally search-replace `Party` with `Contact`.
