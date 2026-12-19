---
name: scripe-hub
description: Universal SCRIPE entry point and intent router. Analyzes requests, routes to domain skills, and enforces CLI-First architecture.
---

# SCRIPE Universal Hub & Intent Router

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**
> Central entry point for all SCRIPE development tasks. Dispatches user requests to specialized domain skills and ensures every task executes via `scripe <cmd>`.

---

## 1. Fast Intent Classification & Routing

Classify incoming requests into one or more domains and invoke the specialized skill:

| Intent / Request Type | Delegate Skill | Primary CLI Commands |
|---|---|---|
| Skill discipline, anti-rationalization, priority chain | `scripe-superpowers` | `scripe skill find`, `scripe skill list` |
| Git branches, micro-commits, 12-part Pull Requests | `scripe-git-pr` | `validate_branch_and_commits.py`, `validate_pr_body.py`, `gh pr create` |
| Jira / Linear / GitHub issue & sub-task lifecycle sync | `scripe-issue-sync` | `twg jira workitem transitions query`, `twg jira workitem link pr` |
| CodeRabbit inline threads, CodeQL, CI failures triage | `scripe-coderabbit-triage` | `audit_pr_threads.py`, `gh pr checks` |
| Root-cause debugging & mandatory sibling sweep | `scripe-root-cause` | `scripe test --all`, `scripe logs` |
| Living `EGM.md` module contracts & drift checks | `scripe-egm-contracts` | `/egm-bootstrap`, `/egm-drift-report`, `scripe arch-check` |
| 11-point UAT readiness, browser screenshots, Evidence Pack | `scripe-uat-evidence` | `scripe db seed --verify-idempotent --dev`, `verify_evidence_pack.py` |
| Enterprise multi-agent swarm, large cross-module initiatives, super-agent hive | `scripe-swarm` | `/swarm`, `scripe arch-check`, `scripe check` |
| Focused 4-phase full-stack feature pipeline | `scripe-orchestrator` | `scripe new-feature`, `scripe check` |
| New module, feature, or page scaffolding | `scripe-scaffolding` | `scripe new-module`, `scripe new-feature`, `scripe evolve-entity` |
| CQRS, events, validators, DTOs, mappers | `scripe-codegen` | `scripe new-event`, `scripe new-cqrs`, `scripe new-validator`, `scripe new-dto` |
| Migrations, seeders, schema updates, outbox | `scripe-database` | `scripe db add-migration`, `scripe db update`, `scripe db status`, `scripe db outbox` |
| .NET 10 backend logic, handlers, AstraFlow | `scripe-backend` | `scripe astraflow`, `scripe build backend`, `scripe test backend` |
| Vite + TanStack Router UI, MVVM, Nexus tokens, `@core/ui` | `scripe-frontend` | `scripe new-component`, `scripe new-hook`, `scripe build frontend` |
| Verification, tests, linting, architecture check | `scripe-quality` | `scripe arch-check`, `scripe check`, `scripe test --all` |
| Security, PBAC permissions, AES encryption, keys | `scripe-security-crypto` | `scripe crypto status\|rotate\|verify`, `scripe list permissions` |
| Docker, environments, appsettings, packages | `scripe-devops-infra` | `scripe docker up`, `scripe env validate`, `scripe add-pkg`, `scripe health` |

---

## 2. Standard Autonomous Execution Sequence

```
0. SUPERPOWERS  → Invoke `scripe-superpowers` (1% rule) + `scripe skill find` before acting.
1. TRACKER+DISCOVER → Run `scripe-issue-sync` (discover board/transitions, move to `In Progress`) & `scripe list modules`.
2. BRANCH       → Run `scripe-git-pr` to branch from `origin/development` (`<type>/<ISSUE-KEY>-<domain-slug>`).
3. IMPLEMENT    → Use `scripe <cmd>` / domain skills and micro-commit EVERY small compiling slice immediately.
4. VERIFY & UAT → Execute `scripe arch-check`, `scripe check`, `scripe-egm-contracts`, and `scripe-uat-evidence`.
5. PR & TRIAGE  → Author 12-part PR (`scripe-git-pr`), run `scripe-coderabbit-triage`, sync Jira to `Code Review` (STOP before `Done`).
```

---

## 3. CLI Issue Escalation Rule

If ANY `scripe <cmd>` invocation fails, exits non-zero, or is missing a required flag:
1. Do NOT hide the failure or silently switch to manual hacks.
2. Report the incident using the schema in [cli-feedback-and-evolution.md](../../rules/cli-feedback-and-evolution.md).
3. Apply a clean manual workaround to complete the primary user objective.
4. Brainstorm with the user on evolving the CLI command.
