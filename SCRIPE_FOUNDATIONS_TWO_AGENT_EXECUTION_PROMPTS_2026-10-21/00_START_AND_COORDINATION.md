# SCRIPE — Two-agent execution handoff

**Run in separate agent sessions.** Both work from actual current repository rules and code. The uploaded 2026-10-21 Shared Foundations delivery is evidence, not a guarantee of the latest branch state.

**Agent A:** `01_AGENT_EXISTING_MODULES_PLATFORM_ADOPTION.md` — module-by-module assessment and real implementation/adoption across current SCRIPE modules, including applicable business mutations, search/lookup, security, event reliability and tests. Owns runtime code; coordinates any Party-owned changes rather than overwriting parallel Party work.

**Agent B:** `02_AGENT_DEVTOOLS_SCAFFOLDING_AND_AGENT_RULES.md` — generator/templates/CLI tests/docs and minimal `AGENTS.md`/`.agents/rules` updates so future modules and features follow the same decision framework. Does not edit live modules/Core/Host.

**Key decision:** no “turn everything on everywhere.” Some safeguards are inherited automatically by Host/Core; idempotency is per business intent; fuzzy search is for relevant search fields; Inbox/Outbox only for necessary event flows; duplicate discovery never auto-merges. Record N/A with evidence.

**Concurrency rule:** exchange an exact shared-contract note; do not edit overlapping files. The CLI agent should not assume a new runtime contract exists until Agent A confirms it. No need for new worktrees; respect the actual owner-authorized writable checkout and do not overwrite dirty/parallel changes.

**Progress/reporting rule:** deliver finite module capability inventory and testable batches for Agent A; final CLI fixture and rules evidence for Agent B. Actual runtime PostgreSQL evidence prioritized; SQL Server, Oracle and unavailable Docker runtime certification tracked separately. Both should stop after defined acceptance, not continuously add stages.

**User naming note:** prior SCRIPE sources call the tooling repository `SCRIPE-Dev-Tools/scripe-cli`; the user wrote `MMC-Dev-Tools`. Each agent should detect the actual repository name/path instead of assuming they are identical.
