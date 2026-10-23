---
name: scripe-orchestrator
description: SCRIPE Multi-Agent Feature Orchestration, Phased Pipeline, and Role Specialization
---

# SCRIPE Multi-Agent Feature Orchestration Engine

> Orchestration playbook for dispatching specialized agent swarms across the full SCRIPE monorepo.

---

## 1. The 4-Phase Swarm Pipeline

Every significant feature, refactor, or multi-tenant capability progresses through four sequential or concurrent subagent phases:

```mermaid
flowchart LR
    P1[Phase 1: Architecture & Contracts] --> P2[Phase 2: Backend TDD & Persistence]
    P2 --> P3[Phase 3: Frontend Sub-Module & MVVM]
    P3 --> P4[Phase 4: Iron Verification Gate]
```

### Phase 1: Architecture & Specification
- **Agent Role:** `scripe-architect` (Senior Enterprise Architect)
- **Deliverables:**
  - C4 container boundaries and module impact analysis.
  - Domain entity attributes, soft-delete rules, and `AuditableEntity` configuration.
  - AstraFlow CQRS command/query contracts and payload schemas.
  - API endpoint routes and HTTP method contracts (`Result<T>`).
  - Frontend sub-module routing and permission keys (`permissions.ts`).

### Phase 2: Backend Implementation & TDD
- **Agent Role:** `scripe-backend-lead` (Principal .NET & EF Core Engineer)
- **Deliverables:**
  - Write domain tests first (`Scripe.Module.{Name}.Domain.Tests`).
  - Implement Domain entities, value objects, and events.
  - Implement Application CQRS handlers and FluentValidation rules.
  - Implement Infrastructure DbContext mappings, indexes, and repositories.
  - Generate multi-DB migrations: `node SCRIPE-Dev-Tools/scripe.js db add-migration`.

### Phase 3: Frontend Sub-Module & Presentation
- **Agent Role:** `scripe-frontend-lead` (Principal Next.js & React 19 Engineer)
- **Deliverables:**
  - Scaffold sub-module folder inside `src/modules/{module}/{sub-module}/`.
  - Implement Service endpoints, DTO models, Domain entities, and Mappers.
  - Wire Repository into `src/modules/{module}/di.ts`.
  - Create Presentation ViewModel hook using `useCrudViewModel`.
  - Build UI using mandatory `@core/ui/*` primitives.
  - Add bilingual locale files (`.en.ts` and `.ar.ts`) with 100% key parity.

### Phase 4: Zero-Defect Verification & Hardening
- **Agent Role:** `scripe-qa-guardian` (Staff QA & Automation Engineer)
- **Deliverables:**
  - Run full backend compilation: `dotnet build SCRIPE-Backend.slnx`.
  - Run full frontend compilation: `pnpm --dir SCRIPE-Frontend build`.
  - Verify migration status: `node SCRIPE-Dev-Tools/scripe.js db status --all`.
  - Execute test suites: `dotnet test` and `pnpm test`.
  - Run the universal repository gate: `node SCRIPE-Dev-Tools/scripe.js check`.

---

## 2. Subagent Invocation Guidance

When dispatching parallel tasks via `invoke_subagent`:
- Pass exact file paths, explicit contracts, and strict scope boundaries.
- Instruct subagents to follow their specialized role persona.
- Keep subagent contexts focused on their specific layer to eliminate token bloat and hallucination.
