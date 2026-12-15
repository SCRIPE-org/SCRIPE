---
name: scripe-find-skills
description: Contextual search and capability routing engine. Maps complex requirements to exact SCRIPE skills, commands, rules, and parameters.
---

# SCRIPE Skill & Capability Finder

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**  
> Deterministic capability discovery engine for the SCRIPE engineering platform. Discovers the exact skills, CLI commands, scoped rules, and parameter syntax needed for any task.

---

## 1. When to Use This Skill

Invoke this skill whenever:
- You are unsure which SCRIPE skill, CLI command, or architectural rule applies to a task.
- You encounter an unfamiliar domain (e.g., Flutter offline sync, Outbox event replay, AES key rewrapping).
- You need the exact property DSL syntax for `scripe new-feature` or `scripe evolve-entity`.
- You need to determine whether a capability is implemented in the CLI, governed by a rule, or requires manual scaffolding.

---

## 2. Deterministic CLI Discovery Commands

Always use the CLI runner first to search the 204-command catalog and 27 specialized skills:

```bash
# Search skills, commands, and rules by keyword or natural language query
scripe skill find "<query>"

# Filter search results by maximum count
scripe skill find "<query>" --limit 5

# Emit structured JSON output for machine parsing
scripe skill find "<query>" --json

# List all 27 SCRIPE skills categorized across 7 architectural domains
scripe skill list

# Filter skills by architectural domain
scripe skill list --domain "Delivery, Governance & Tracker Sync"
```

---

## 3. The 7 SCRIPE Architectural Domains

All platform capabilities are partitioned into 7 distinct domains with progressive disclosure:

```
========================================================================================
1. Core Orchestration & Discovery
   - scripe-hub                       Universal entry point and fast intent router (<50 lines)
   - scripe-find-skills               Contextual search and capability routing engine
   - scripe-superpowers               1% skill-activation discipline & anti-rationalization
   - scripe-orchestrator              Phased multi-agent pipeline for focused full-stack features
   - scripe-swarm                     Enterprise 11-department multi-agent swarm organization

2. Architecture & Tactical DDD
   - scripe-architecture-review       C4 container analysis, modular boundaries, ADR ledger
   - scripe-scaffolding               Full-stack module, feature, and entity evolution
   - scripe-codegen                   CQRS handlers, domain events, Ardalis specs, validators
   - scripe-contracts-integration     Synchronous contracts, Outbox/Inbox asynchronous events
   - scripe-egm-contracts             Living EGM.md module contracts & drift verification

3. Backend & Database Operations
   - scripe-backend                   .NET 10 Clean Architecture, AstraFlow, Result<T> pattern
   - scripe-database                  Multi-DB migrations (SQL Server, Oracle, PG), seeders
   - scripe-security-crypto           PBAC authorization, tenant isolation, AES-GCM encryption
   - scripe-devops-infra              Docker Compose services, env configs, secrets & probes

4. Frontend & Mobile Clients
   - scripe-frontend                  Next.js 16 MVVM, Nexus tokens, 100% @core/ui/* mandate
   - scripe-mobile-flutter            Flutter Coach App, pitch-side offline sync, tactical board
   - scripe-docs                      Documentation portal synchronization (:3002)

5. Quality, Reliability & Observability
   - scripe-quality                   Clean Architecture AST gate (arch-check), lint, format
   - scripe-verification-loop         Mandatory 5-stage verification gate
   - scripe-security-audit            Tenant leakage scanner, FLS audit, PBAC coverage
   - scripe-observability-performance Redis cache tuning, AsNoTracking query optimization
   - scripe-root-cause                Cross-layer debugging, root-cause proof & sibling sweep
   - scripe-uat-evidence              11-point UAT readiness, real browser captures & Evidence Pack

6. Continuous Evolution & Evaluation
   - scripe-evals                     Synthetic agent evaluation harness, benchmarks & scorecards

7. Delivery, Governance & Tracker Sync
   - scripe-git-pr                    Domain+issue branches, micro-commits & 12-part Gold PRs
   - scripe-issue-sync                Discovery-first Jira/Linear/GitHub sync (Code Review stop)
   - scripe-coderabbit-triage         Multi-round CodeRabbit, CodeQL & CI audit triage loop
========================================================================================
```

---

## 4. Query Routing Heuristics

When searching for capabilities, match your intent to the primary skill:

| Requirement / Query Pattern | Primary Skill | Canonical Command |
|---|---|---|
| "pull request", "micro commit", "branch naming" | `scripe-git-pr` | `validate_branch_and_commits.py`, `validate_pr_body.py` |
| "jira", "linear", "subtask status", "code review" | `scripe-issue-sync` | `twg jira workitem transitions query`, `check_tracker_transition_safety.py` |
| "coderabbit", "inline review threads", "ci triage" | `scripe-coderabbit-triage` | `audit_pr_threads.py`, `gh pr checks` |
| "using superpowers", "skill discipline", "red flags" | `scripe-superpowers` | `scripe skill find`, `scripe skill list` |
| "uat evidence", "founder handoff", "screenshots" | `scripe-uat-evidence` | `scripe db seed --verify-idempotent --dev`, `verify_evidence_pack.py` |
| "egm contract", "drift report", "EGM.md" | `scripe-egm-contracts` | `/egm-bootstrap`, `/egm-drift-report` |
| "root cause", "debug failure", "sibling sweep" | `scripe-root-cause` | `scripe test --all`, `scripe logs` |
| "super multi agents", "swarm setup", "enterprise initiative" | `scripe-swarm` | `/swarm`, `scripe arch-check`, `scripe check` |
| "scaffold full CRUD", "new entity" | `scripe-scaffolding` | `scripe new-feature <Mod> <Entity> -p "<props>"` |
| "domain event", "CQRS command", "spec" | `scripe-codegen` | `scripe new-cqrs`, `scripe new-event`, `scripe new-spec` |
| "cross-module call", "outbox replay" | `scripe-contracts-integration` | `scripe new-contract`, `scripe db outbox replay` |
| "EF migration", "seed database" | `scripe-database` | `scripe db add-migration`, `scripe db update` |
| "Flutter screen", "offline sync", "pitch" | `scripe-mobile-flutter` | `scripe new-screen`, `scripe build mobile` |
| "verify clean architecture", "check AST" | `scripe-quality` | `scripe arch-check`, `scripe check` |
| "crypto rotate", "tenant leakage" | `scripe-security-crypto` | `scripe crypto rotate`, `scripe crypto verify` |
| "performance profiling", "Redis cache" | `scripe-observability-performance` | `scripe cache stats`, `scripe logs` |
| "agent benchmark", "test agent" | `scripe-evals` | `scripe test`, `scripe doctor` |

---

## 5. Global Skills Bridging (Tier 2 Integration)

For deep language or framework mechanics, `scripe-find-skills` bridges SCRIPE tasks to global specialized skills:

| Framework / Pattern | Recommended Global Skill |
|---|---|
| Deep Flutter / Dart 3 mechanics | `flutter-expert` |
| Advanced Next.js App Router / Turbopack | `nextjs-best-practices` |
| Complex TanStack Query cache patterns | `tanstack-query-expert` |
| EF Core performance & zero-allocation | `efcore-patterns` |
| Docker Compose multi-stage builds | `docker-expert` |
| Refactoring imperative code to FP | `fp-refactor` |
