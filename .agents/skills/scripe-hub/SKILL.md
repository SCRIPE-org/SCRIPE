---
name: scripe-hub
description: Universal SCRIPE entry point and intent router. Analyzes requests, routes to domain skills, and enforces CLI-First architecture.
---

# SCRIPE Universal Hub & Intent Router

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**  
> Central entry point for all SCRIPE development tasks. Dispatches user requests to specialized domain skills and ensures every task executes via `scripe <cmd>`.

---

## 1. Two-Tier Discovery Protocol

- **Clear Intent:** If the request maps directly to a known domain, immediately invoke the delegate skill below.
- **Complex / Ambiguous / Multi-Domain Intent:** Run deterministic CLI capability search or invoke `scripe-find-skills`:
  ```bash
  scripe skill find "<query>"
  ```

---

## 2. Fast Intent Classification & Routing (18-Skill Suite)

| Intent / Request Type | Delegate Skill | Primary CLI Commands |
|---|---|---|
| Ambiguous / Unfamiliar capability search | `scripe-find-skills` | `scripe skill find`, `scripe skill list` |
| New module, feature, or page scaffolding | `scripe-scaffolding` | `scripe new-module`, `scripe new-feature`, `scripe evolve-entity` |
| CQRS, events, validators, DTOs, mappers | `scripe-codegen` | `scripe new-event`, `scripe new-cqrs`, `scripe new-validator`, `scripe new-dto` |
| Architecture reviews, ADRs, C4 boundaries | `scripe-architecture-review` | `scripe arch-check`, `scripe list modules` |
| Inter-module contracts, Outbox/Inbox sync | `scripe-contracts-integration` | `scripe new-contract`, `scripe db outbox status\|replay` |
| .NET 10 backend logic, handlers, AstraFlow | `scripe-backend` | `scripe build backend`, `scripe test backend` |
| Migrations, seeders, schema updates, multi-DB| `scripe-database` | `scripe db add-migration`, `scripe db update`, `scripe db status` |
| Next.js 16 UI, MVVM, Nexus tokens, `@core/ui`| `scripe-frontend` | `scripe new-component`, `scripe new-hook`, `scripe build frontend` |
| Flutter Coach App, offline sync, BLoC | `scripe-mobile-flutter` | `scripe build mobile`, `scripe new-screen`, `scripe new-bloc` |
| Technical docs portal sync (:3002) | `scripe-docs` | `scripe docs sync`, `scripe docs validate` |
| Verification, tests, linting, arch-check | `scripe-quality` | `scripe arch-check`, `scripe check`, `scripe test --all` |
| 5-Stage Verification Gate | `scripe-verification-loop` | `scripe check --quick`, `scripe test --all` |
| Security, PBAC permissions, AES encryption | `scripe-security-crypto` | `scripe crypto status\|rotate\|verify`, `scripe list permissions` |
| Tenant isolation audit, penetration check | `scripe-security-audit` | `scripe crypto verify`, `scripe audit` |
| Caching, zero-alloc queries, telemetry | `scripe-observability-performance` | `scripe cache stats`, `scripe cache clear`, `scripe logs` |
| Docker, environments, appsettings, packages | `scripe-devops-infra` | `scripe docker up`, `scripe env validate`, `scripe add-pkg`, `scripe health` |
| Multi-agent feature pipelines | `scripe-orchestrator` | `scripe new-feature`, `scripe arch-check` |
| Agent benchmarks & evaluation harness | `scripe-evals` | `scripe test`, `scripe doctor` |

---

## 3. Standard Autonomous Execution Sequence

```
1. DISCOVER     → Run `scripe skill find "<query>"` or `scripe list modules` to inspect state.
2. GENERATE     → Run `scripe <cmd>` to scaffold or mutate assets. Never write boilerplate manually.
3. IMPLEMENT    → Fill in domain logic, validators, and ViewModels following architecture invariants.
4. VERIFY       → Execute `scripe arch-check` and `scripe check`.
5. REPORT       → Report changed files, verification evidence, and any CLI improvements.
```

---

## 4. CLI Issue Escalation Rule

If ANY `scripe <cmd>` invocation fails, exits non-zero, or is missing a required flag:
1. Do NOT hide the failure or silently switch to manual hacks.
2. Report the incident using the schema in [cli-feedback-and-evolution.md](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/cli-feedback-and-evolution.md).
3. Apply a clean manual workaround to complete the primary user objective.
4. Brainstorm with the user on evolving the CLI command.
