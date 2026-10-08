# SCRIPE Party → CRM Enterprise Execution Source Pack — RC2

This package is a **working execution baseline**, not an invented claim of a fully finished code-audited company-wide encyclopedia. It builds on the already prepared Phase 1 and RC1 packs and embeds the cumulative Party/CRM specs, data dictionaries, target ERDs, decision register, code-evidence ledger, release gates and module inventories. RC2 refreshes connected GitHub `main` and gives actionable **agent copy-paste prompts**. Exact source snapshots: Backend `0adcae55...`; Frontend `a658e5ac...`; parent `69a2e336...`. The frontend PR #57 is merged and is **not a pending gate**.

### Do this

1. Read **`START_HERE_EXECUTE_NOW.md`**.
2. Send **`11_AGENTS/CODEX_PARTY_BACKEND_P1_EXECUTE_NOW.md`** to Codex now. Attach the pack or at least the owner-approved ADRs + Party definitions.
3. In parallel send **`11_AGENTS/CRM_PARALLEL_DISCOVERY_AND_DECISION_PACKAGE.md`** to a read-only architecture/product agent.
4. Send **`11_AGENTS/ANTIGRAVITY_PARTY_FRONTEND_P1_AFTER_BACKEND.md`** to Antigravity now for UX audit; implement API integration only after Codex freezes response contract.
5. Once P1 accepted use **`11_AGENTS/CODEX_PARTY_BACKEND_P2_CONTACT_SEARCH.md`**. No auto-merge. Use `12_RELEASE_GATES/PR_PARTY_ACCEPTANCE_CARD_RC2.md` at each PR review.

### Classification

`AS_BUILT_STATIC`: confirmed in connected source inspection, not runtime. `APPROVED`: owner decision. `PROPOSED`: product spec not yet signed. `NOT_VERIFIED`: no execution evidence. No PM/developer may call something DONE based solely on a TODO or documentation feature page.

### Source hierarchy

Root `SOURCE_OF_TRUTH_GOVERNANCE.md` (included in `90_REFERENCE_INVENTORY/`), current repo `AGENTS.md`, owner-approved ADRs, current code, actual tests, and vetted release evidence. Historical architecture documents and `docs.zip` are reference material and can contradict current code; do not let them override owner decisions or source evidence.

### Explicit exclusions

No parallel Venue booking deposit/payments/HRMS/Finance implementation in this mission; no unrelated TypeScript or parent gitlink drift work; no fake PII uniqueness; no mass schema rewrite or CRM without product signoff. Complete the Party implementation in accepted slices, then build CRM using actual API contracts.
