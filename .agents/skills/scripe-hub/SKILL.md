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
1. DISCOVER     → Run `scripe list modules` or `scripe list features <Mod>` to inspect current state.
2. GENERATE     → Run `scripe <cmd>` to scaffold or mutate assets. Never write boilerplate manually.
3. IMPLEMENT    → Fill in domain logic, validators, and ViewModels following architecture invariants.
4. VERIFY       → Execute `scripe arch-check` and `scripe check`.
5. REPORT       → Report changed files, verification evidence, and any CLI improvements.
```

---

## 3. CLI Issue Escalation Rule

If ANY `scripe <cmd>` invocation fails, exits non-zero, or is missing a required flag:
1. Do NOT hide the failure or silently switch to manual hacks.
2. Report the incident using the schema in [cli-feedback-and-evolution.md](../../rules/cli-feedback-and-evolution.md).
3. Apply a clean manual workaround to complete the primary user objective.
4. Brainstorm with the user on evolving the CLI command.
