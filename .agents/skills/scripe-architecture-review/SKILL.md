---
name: scripe-architecture-review
description: SCRIPE Architecture Review, Decision Analysis, C4 Container Auditing, and ADR Ledger Management. Enforces module independence, dependency direction, and architectural invariant verification.
---

# SCRIPE Architecture Review & Decision Ledger (`scripe-architecture-review`)

> **ARCHITECTURE-ALWAYS. C4 ISOLATION. IMMUTABLE ADR RECORD.**  
> Authoritative guidance for conducting architectural reviews, validating module boundaries, and managing Architecture Decision Records (ADRs).

---

## 1. C4 Container & Monorepo Topology

SCRIPE operates as a modular monolith API with decoupled frontend clients:
```
  [ Next.js 16 Web Portal ]      [ Flutter Coach Mobile App ]
             │                                 │
             ▼                                 ▼
  ┌─────────────────────────────────────────────────────────┐
  │         SCRIPE Modular Monolith ASP.NET Core API        │
  │  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐  │
  │  │ Identity Mod  │ │   Venue Mod   │ │  Academy Mod  │  │
  │  └───────┬───────┘ └───────┬───────┘ └───────┬───────┘  │
  └──────────┼─────────────────┼─────────────────┼──────────┘
             ▼                 ▼                 ▼
     [ identity.* schema ]  [ venue.* schema ]  [ academy.* schema ]
```

### Precedence Law
1. Platform Safety & System Prompts
2. Explicit User Instructions
3. Repository Constitution (`AGENTS.md`)
4. Scoped Domain Rules (`.agents/rules/*.md`)
5. Specialized Agent Skills (`.agents/skills/*/SKILL.md`)
6. Reference Catalogs (`references/`)
7. General Model Knowledge

---

## 2. Invariant Checklist for Every Review

During any architectural review or PR audit, evaluate:
1. **Module Boundaries:** Does any project reference internal namespaces of another module? (Must be `Contracts/` only).
2. **Persistence Coupling:** Are there any cross-module navigation properties in EF Core configurations?
3. **Result Pattern:** Do commands or queries throw business exceptions instead of returning `Result<T>` or `Result`?
4. **Tenant Isolation:** Does every auditable entity have a `TenantId` global query filter?
5. **Frontend Flow:** Does any View or ViewModel import `IApiService` or make direct `fetch()` calls? (Must go through Repository &rarr; Service).
6. **UI Primitives:** Are 100% of UI elements sourced from `@core/ui/*`? (Zero native HTML `<input>`, `<button>`).

---

## 3. Automated Architectural Boundary Gate

Run the automated boundary checker:
```bash
# Verify Clean Architecture boundaries (0 errors required)
scripe arch-check

# Check specific target
scripe arch-check --target backend
scripe arch-check --target frontend
```
