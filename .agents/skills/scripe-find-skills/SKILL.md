---
name: scripe-find-skills
description: Contextual capability search and skill discovery engine. Maps complex requirements, ambiguous requests, and unfamiliar workflows to exact SCRIPE skills, CLI commands, and architectural rules.
---

# SCRIPE Skill & Capability Finder (`scripe-find-skills`)

> **CLI-FIRST. ZERO-HALLUCINATION. EVIDENCE-REQUIRED.**  
> When you are unsure which SCRIPE skill, CLI command, or architecture rule governs a task, run `scripe skill find <query>` or consult this skill.

---

## 1. When to Invoke This Skill

Invoke this skill whenever:
- A user request involves multiple domains (e.g. Flutter mobile offline sync + backend Outbox events).
- You are looking for the exact `scripe <command>` syntax or parameters DSL for an operation.
- You need to determine whether a capability is handled by an existing skill, rule, or CLI generator.
- An unfamiliar requirement appears (e.g., Redis caching, field-level security, tenant isolation).

---

## 2. Instant CLI Discovery Protocol

Do NOT guess command flags or search through dozens of Markdown files. Run:

```bash
# Formatted terminal view
scripe skill find "<keywords>"

# Machine-readable JSON output (for automated agent parsing)
scripe skill find "<keywords>" --json
```

### Examples
| User Requirement | Recommended CLI Command | Primary Discovered Skill |
|---|---|---|
| *"Add a screen to the mobile app"* | `scripe skill find "flutter screen"` | `scripe-mobile-flutter` (`scripe new-screen`) |
| *"Reset poisoned outbox events"* | `scripe skill find "outbox replay"` | `scripe-contracts-integration` (`scripe db outbox replay`) |
| *"Multi-DB schema migration for Oracle"* | `scripe skill find "oracle migration"` | `scripe-database` (`scripe db add-migration`) |
| *"Check cross-tenant data leakage"* | `scripe skill find "tenant isolation"` | `scripe-security-crypto` / `scripe-security-audit` |
| *"Profile slow queries and Redis cache"* | `scripe skill find "cache performance"` | `scripe-observability-performance` (`scripe cache stats`) |

---

## 3. The 18-Skill SCRIPE Suite Index

To view the complete categorized catalog of all 18 SCRIPE skills:
```bash
scripe skill list
scripe skill list --domain "Frontend & Mobile Clients"
```

### Domain Architecture
1. **Core Orchestration & Discovery:**
   - `scripe-hub`: Universal entry point and intent router.
   - `scripe-find-skills`: Contextual capability search and skill discovery.
   - `scripe-orchestrator`: Phased multi-agent pipeline for large features.
2. **Architecture & Tactical DDD:**
   - `scripe-architecture-review`: C4 containers, boundary audits & ADR ledger.
   - `scripe-scaffolding`: End-to-end full-stack feature and module generator.
   - `scripe-codegen`: Tactical DDD primitives (events, specs, validators, DTOs).
   - `scripe-contracts-integration`: Inter-module contracts & Outbox events.
3. **Backend & Database Operations:**
   - `scripe-backend`: .NET 10 Clean Architecture & Result<T> pattern.
   - `scripe-database`: Multi-DB migrations, schema isolation & seeders.
   - `scripe-security-crypto`: PBAC permissions, AES-GCM encryption & key lifecycle.
4. **Frontend & Mobile Clients:**
   - `scripe-frontend`: Next.js 16 MVVM, Nexus tokens & `@core/ui/*` library.
   - `scripe-mobile-flutter`: Flutter SCRIPE-Coach-App, offline sync & widget tree.
   - `scripe-docs`: Decoupled documentation portal synchronization (:3002).
5. **Quality, Reliability & Observability:**
   - `scripe-quality`: Linting, format, package audit, and `arch-check`.
   - `scripe-verification-loop`: Ironclad 5-stage verification gate.
   - `scripe-security-audit`: Tenant leakage audit & PBAC compliance.
   - `scripe-observability-performance`: Zero-alloc queries, Redis caching & metrics.
6. **Continuous Evolution & Evaluation:**
   - `scripe-evals`: Agent quality evaluation framework & regression tests.
