# SCRIPE — Shared Enterprise Foundations / Codex Execution Pack

Prepared 10 October 2026 for a **new, local Codex execution turn** following its refreshed read-only discovery. This is **not** an implementation artifact: no SCRIPE code, local Windows repository, database, branch or worktree was modified by preparing this pack. Only the executing Codex agent with access to the user's local source can implement and verify it.

## How to use

1. Extract this ZIP to a **neutral folder outside `D:\01_PROJECTS\SCRIPE`** (for example a dedicated Codex artifacts location). Avoid placing this pack inside the active dirty checkout.
2. In the **existing local Codex conversation** (or a new one with local repo access), paste the full `01_CODEX_EXECUTE_SHARED_FOUNDATIONS.md` or attach the file and explicitly instruct Codex to follow it verbatim as the execution objective. Point it to this folder's `sources/` reports and `02_ACCEPTANCE_AND_EVIDENCE_MATRIX.md`.
3. Codex is authorized by the current user message to start **safe isolated** implementation, not to touch active Party work, commit, push, PR, remote Git, cloud, production/shared DBs or deploy.
4. Expect slice-by-slice **actual code, tests and evidence**. A new recommendation-only report is not completion. If isolation or DB provenance cannot be established, expect completed safe independent slices plus explicit blockers, not unsafe shortcuts.
5. Share Codex's implementation evidence/diffs/status back in the Shared Foundations conversation for independent technical review and integration planning. Party owner receives only contracts/handoff until authorized integration.

## Contents

- `01_CODEX_EXECUTE_SHARED_FOUNDATIONS.md`: authoritative staged execution prompt, precise hard boundaries and engineering requirements.
- `02_ACCEPTANCE_AND_EVIDENCE_MATRIX.md`: gate/checklist and evidence schema to prevent unverified success statements.
- `sources/`: read-only audit evidence of 2026-10-10 supplied by the user, including original agent-report caveats.

## Important distinctions

User's latest instruction authorizes getting on with **Shared Foundations** work in this safe isolated lane. It does not override the explicit parallel PartyKernel boundary or approve hidden destructive schema/business policy changes. The recent reports are E1 *static evidence*, not verified runtime. Scope does not include generic global rewrites, Elasticsearch, mandatory PostgreSQL-only search, or fake `exactly once` provider claims.
