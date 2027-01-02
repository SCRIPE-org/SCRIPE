---
name: scripe-architecture-review
description: C4 container analysis, modular boundary audits, ADR ledger enforcement, and cross-module independence checks.
---

# SCRIPE Architecture Review & Decision Ledger

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**  
> Architectural governance and boundary verification engine for the SCRIPE sovereign sports platform.

---

## 1. Core Architectural Mandates

SCRIPE is structured as a **Modular Monolith** uniting three operational pillars:
- **SCRIPE Venue:** Facility topology, resource scheduling, conflict engine, booking lifecycle.
- **SCRIPE Academy:** Multi-sport academy operations, athlete registration, rosters, term schedules.
- **SCRIPE Football Intelligence:** Football tactics, pitch builder, position trials, drills, evaluations.

### The 4 Non-Negotiable Invariants
1. **3-Project Module Boundary:**
   - `Scripe.Module.{Name}.Domain`: Pure domain entities (`AuditableEntity`), value objects, domain events (`INotification`). Zero external dependencies.
   - `Scripe.Module.{Name}.Application`: CQRS commands/queries via AstraFlow, validators (`FluentValidation`), DTOs, mappers. Handlers MUST return `Result<T>` or `Result`. Never throw business exceptions.
   - `Scripe.Module.{Name}.Infrastructure`: EF Core `DbContext`, multi-DB configurations (SQL Server, Oracle, PostgreSQL), repositories, background workers (`IAutoRegisteredJob`).
2. **Zero Cross-Module Physical Constraints:**
   - Cross-module EF navigation properties (`.HasOne()`, `.HasMany()`, `.HasForeignKey()`) are strictly prohibited.
   - Inter-module references must be logical IDs (`Guid`).
   - Use read-only interfaces in `Core.Application/Abstractions` and the shared ports in `Core.Application/DataExchange` or `Core.Application/Documents`. Keep implementations with the provider. Verify the actual provider in each host role, including fallback behavior. Verify which outbox events leave the process and test replay after a worker restart.
3. **Dual-Mode Enterprise Persistence:**
   - Single DB Mode: All modules connect to one physical database, but each module strictly operates under its own isolated schema (`venue.*`, `identity.*`, `analytics.*`). Tables are NEVER collapsed into `dbo`/`public`.
   - Multi DB Mode: Modules can point to independent connection strings (`Database:Modules:{Module}:ConnectionString`) with zero code refactoring.
4. **ADR Ledger Invariant:**
   - Every significant architectural decision must be recorded in an Architecture Decision Record under `docs/adr/ADR-XXX-<name>.md`.

---

## 2. Architectural Verification Commands

Run the deterministic architecture validation scanner:

```bash
# Validate Clean Architecture rules and module boundaries (must report 0 errors)
scripe arch-check

# Restrict architecture check to backend or frontend
scripe arch-check --target backend
scripe arch-check --target frontend

# Output structured JSON report for CI gates
scripe arch-check --json

# List registered modules and verify 3-project structure
scripe list modules
```

---

## 3. Review Checklist for New or Evolved Features

Before approving any architectural change, verify:
- [ ] Domain layer has 0 references to Infrastructure or Application.
- [ ] No cross-module EF navigation properties exist.
- [ ] All entities inherit from `AuditableEntity`.
- [ ] Handlers return `Result<T>` or `Result`, never throwing business exceptions.
- [ ] Schema isolation is preserved (`venue.*`, `academy.*`, etc.).
- [ ] Outbox pattern is utilized for cross-module notifications.
- [ ] Frontend sub-module follows `View → ViewModel → Repository → Service → IApiService → HTTP`.

## Extraction review

Evaluate [frontend ownership](../../../docs/adr/frontend-module-boundaries.md) separately from [backend deployment](../../../docs/adr/module-extraction-readiness.md). Distinguish source isolation from verified runtime independence. Exercise a disabled module, a missing provider, a tenant switch, a repeated event and a consumer restart. Identify which checks used real infrastructure. Keep the modular monolith until separate operation has evidence.
