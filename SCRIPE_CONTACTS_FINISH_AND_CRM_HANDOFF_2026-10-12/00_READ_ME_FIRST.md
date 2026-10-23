# SCRIPE Contacts — Stop the loop; finish the product

Date: 2026-10-12. This is a **new execution proposal reconstructed from user-supplied reports** and project governance, NOT a claim that the currently dirty local source has been inspected. The checked-out source, applicable `AGENTS.md`/rules, CLI, test output and fresh runtime behavior outrank historical reports. Do not restore deleted legacy Markdown files as governing requirements.

## Mandate
Produce **two explicit outcomes**, not one misleading "100%":

1. **C1 — Contacts/PartyKernel CORE CLOSED, CRM M1 DEPENDENCY ACCEPTED**: stable typed identity, contact points, selectors, domain/security/data integrity, real cross-stack experience; no P0/P1 consumer blockers. This is the permission to start CRM Milestone 1 implementation, subject to CRM's own outstanding owner decisions.
2. **C2 — CONTACTS PRODUCT EXPERIENCE CLOSED (agreed Odoo-inspired scope)**: truly usable polished user journeys, coherent Person/Company workspace, and approved high-value Contacts features delivered. This is NOT identical to core readiness. Later power features must have explicit priorities and no fake UI.

**Recommended sequence:** do C1 immediately, begin CRM M1 when its gate is truly green; complete C2 as a separate, bounded Contacts release alongside CRM where branches/integration allow. Do not postpone CRM indefinitely to build all of Odoo. Conversely, do not call Contacts product finished if it merely has 11 smoke tests and a pretty directory.

## Roles and branch protection
- **Codex** owns backend, API contracts, migrations and PartyKernel tests; no frontend source edits by default.
- **Antigravity** owns frontend, genuine browser UX, design system, accessibility, FE tests; no backend/database writes or platform-core edits without separate explicit approval. Any earlier FE-initiated backend/SQL edits are examined and preserved, not silently accepted or reverted.
- Work in **existing local worktrees/branches**; root `Feature/CRM`, backend `codex/partykernel-p1-atomic-identity-2026-10-08`, frontend `feat/party-enterprise-directory` were reported, but must be verified anew; never assume/checkout these names blindly. **No fetch, push, commit, rebase, reset, stash, clean, force, gitlink updates or PR unless owner explicitly authorizes.** Preserve hundreds of dirty files and record a focused per-agent delta.
- Local disposable PostgreSQL migrations/data writes remain owner-authorized **only after proving the effective DB/host/schema is local and isolated**. Do not touch shared/prod or run blanket repairs. Do not reuse/print secrets from past reports.

## Workflow
1. Read `01_EVIDENCE_BASELINE_AND_CONTRADICTIONS.md` and `02_SCOPE_WAVES_AND_DOD.md`.
2. Each agent executes their assigned prompt `03_CODEX_BACKEND.md` / `04_ANTIGRAVITY_FRONTEND.md` in its current session.
3. Use `05_JOINT_RELEASE_GATE.md` for precise exit evidence and cross-agent API handoff.
4. Preserve **one** slim living contract & decision record as described in `06_SOURCE_OF_TRUTH_RESET.md`. Do not regenerate a sprawling report directory.

**Non-negotiable execution rule:** one bounded discovery pass, then implement actual verified gaps in sequential slices. Do not terminate by writing a report that merely recommends yet another audit. If an owner decision is genuinely blocking, state exact alternatives, default recommendation and smallest unblockable work; complete everything else.
