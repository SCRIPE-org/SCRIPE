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

Always use the CLI runner first to search the 176-command catalog and 19 specialized skills:

```bash
# Search skills, commands, and rules by keyword or natural language query
scripe skill find "<query>"

# Filter search results by maximum count
scripe skill find "<query>" --limit 5

# Emit structured JSON output for machine parsing
scripe skill find "<query>" --json

# List all 19 SCRIPE skills categorized by architectural domain
scripe skill list

# Filter skills by architectural domain
scripe skill list --domain "Frontend & Mobile Clients"
```

---

## 3. The 6 SCRIPE Architectural Domains

All platform capabilities are partitioned into 6 distinct domains with progressive disclosure:

```
========================================================================================
1. Core Orchestration & Discovery
   - scripe-hub                       Universal entry point and fast intent router (<50 lines)
   - scripe-find-skills               Contextual search and capability routing engine
   - scripe-orchestrator              Phased multi-agent pipeline for focused full-stack features
   - scripe-swarm                     Enterprise 11-department multi-agent swarm organization

2. Architecture & Tactical DDD
   - scripe-architecture-review       C4 container analysis, modular boundaries, ADR ledger
   - scripe-scaffolding               Full-stack module, feature, and entity evolution
   - scripe-codegen                   CQRS handlers, domain events, Ardalis specs, validators
   - scripe-contracts-integration     Synchronous contracts, Outbox/Inbox asynchronous events

3. Backend & Database Operations
   - scripe-backend                   .NET 10 Clean Architecture, AstraFlow, Result<T> pattern
   - scripe-database                  Multi-DB migrations (SQL Server, Oracle, PG), seeders
   - scripe-security-crypto           PBAC authorization, tenant isolation, AES-GCM encryption

4. Frontend & Mobile Clients
   - scripe-frontend                  Next.js 16 MVVM, Nexus tokens, 100% @core/ui/* mandate
   - scripe-mobile-flutter            Flutter Coach App, pitch-side offline sync, tactical board
   - scripe-docs                      Documentation portal synchronization (:3002)

5. Quality, Reliability & Observability
   - scripe-quality                   Clean Architecture AST gate (arch-check), lint, format
   - scripe-verification-loop         Mandatory 5-stage verification gate
   - scripe-security-audit            Tenant leakage scanner, FLS audit, PBAC coverage
   - scripe-observability-performance Redis cache tuning, AsNoTracking query optimization

6. Continuous Evolution & Evaluation
   - scripe-evals                     Synthetic agent evaluation harness, benchmarks & scorecards
========================================================================================
```

---

## 4. Query Routing Heuristics

When searching for capabilities, match your intent to the primary skill:

| Requirement / Query Pattern | Primary Skill | Canonical Command |
|---|---|---|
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
