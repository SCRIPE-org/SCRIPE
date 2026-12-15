---
name: scripe-egm-contracts
description: SCRIPE-native living module contract and drift verification skill bridging egm-bootstrap, egm-drift-report, and egm-review across backend modules, frontend sub-modules, mobile, and CLI tools with strict code grounding.
metadata:
  version: "1.0.0"
  domain: "Architecture & Tactical DDD"
  author: "SCRIPE Engineering"
---

# SCRIPE Living Module Contracts & Drift Guard (`scripe-egm-contracts`)

> **PEANUTS FOR LEAF PACKAGES. HAY FOR MODULE BLUEPRINTS. ZERO SPECULATIVE SYMBOLS.**  
> Bridges `/egm-bootstrap`, `/egm-drift-report`, and `/egm-review` into SCRIPE's modular monolith, Next.js sub-modules, Flutter mobile app, and `SCRIPE-Docs-Portal`.

---

## 1. Core Operating Rules

1. **Use `target_filename: "EGM.md"`:** Never clobber human-maintained `README.md` files unless explicitly requested; use `EGM.md` for machine-verified architectural contracts.
2. **Strict Code Grounding (`[file:symbol]`):** Every exported interface, command/query, permission, invariant, DB table/schema, and side effect MUST cite real inspected symbols (`[UpdateLeadCommandHandler.cs:Handle]`). Never infer routes or enums from directory names alone.
3. **Respect the 15-Directory Safety Gate:** Never launch an unbounded full-monorepo `/egm-bootstrap` sweep (>15 directories) without explicit user confirmation. During feature or fix PRs, **scope strictly to touched modules** (PR-Scoped Contract Sync).
4. **Zero-Code-Mutation Discipline:** Contract updates only modify `EGM.md` / docs — never alter functional source files inside an EGM contract pass.

---

## 2. Two Execution Modes

### Mode A — PR-Scoped Contract Sync (Default During Delivery)
When completing a module feature or refactor before opening a PR (`scripe-git-pr`):
1. Identify modified module roots (e.g., `SCRIPE-Backend/src/Modules/CRM/` or `SCRIPE-Frontend/src/core/query/`).
2. Read the existing `EGM.md` (if present) and inspect all changed public symbols, invariants, and side effects.
3. Update `EGM.md` using [templates/module-egm-contract.md](templates/module-egm-contract.md), preserving developer notes and updating verification commands.
4. Run drift verification (`/egm-drift-report` logic): verify every documented symbol, permission, schema, and command actually exists in the current diff.

### Mode B — Module Bootstrap & Fresh-Eyes Review
When onboarding or auditing a whole module/subsystem:
1. Invoke `/egm-bootstrap` with `target_filename="EGM.md"` and `path="<module-root>"` (respecting the >15-directory approval gate).
2. Run `/egm-drift-report` to detect missing code coverage AND doc-to-code hallucinations.
3. Feed the verified `EGM.md` summary directly into PR **What Changed at a Glance** tables (`scripe-git-pr`) and `SCRIPE-Docs-Portal` (`scripe-docs`).

Module mapping & verification commands: [references/scripe-egm-module-mapping.md](references/scripe-egm-module-mapping.md).
