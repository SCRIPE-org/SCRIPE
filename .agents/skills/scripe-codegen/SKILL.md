---
name: scripe-codegen
description: Generates tactical DDD primitives, CQRS commands/queries, validators, specifications, state machines, DTOs, and hooks via SCRIPE-Dev-Tools.
---

# SCRIPE Tactical Code Generation Skill

> **CLI-FIRST MANDATE:** Always use `scripe new-*` commands to generate domain events, specifications, validators, DTOs, CQRS handlers, and hooks. Never hand-code boilerplate files.

---

## 1. Quick Command Dispatch

### Backend Domain & Application Codegen
```bash
# Domain Events (INotification)
scripe new-event <Mod> <EventName> -p "<props>"

# Ardalis Specification Query Filters
scripe new-spec <Mod> <Entity> --filter "<field1,field2>"

# FluentValidation Rule Set
scripe new-validator <Mod> <CommandOrDto> -p "<rules>"

# Domain Enums (Explicit Integer Mappings)
scripe new-enum <Mod> <EnumName> "<Val1,Val2,Val3>"

# Application Request/Response DTOs
scripe new-dto <Mod> <DtoName> -p "<props>"

# AutoMapper / Static Mapping Profiles
scripe new-mapper <Mod> <Entity>

# Stateless Workflow State Machine
scripe new-state-machine <Mod> <Entity> -p "<Draft,Submitted,Approved,Rejected>"

# Inter-Module Synchronous Contracts
scripe new-contract <Mod> <IContractInterface>

# AstraFlow CQRS Handler Pair
scripe new-cqrs <Mod> <Name> --type cmd
scripe new-cqrs <Mod> <Name> --type query

# Background Job Worker (IAutoRegisteredJob)
scripe new-job <Mod> <JobName> --cron "0 */2 * * *"
```

### Frontend Presentation Codegen
```bash
# TanStack Query React Hook (React 19 Safe)
scripe new-hook <Mod> <useFeatureName>

# UI Component using @core/ui/* Primitives
scripe new-component <Mod> <ComponentName> [--type view|comp]

# Next.js Protected Route Page with PBAC Gate
scripe new-page <routePath> --permission "<ModuleName>.<Resource>.Read"

# Generate Client API, TypeScript Types & Zod Schemas
scripe sync-api <swaggerOrSchemaUrl> -m <Mod>
```

For property DSL syntax and constraints, see [property-dsl.md](file:///d:/01_PROJECTS/SCRIPE/.agents/skills/scripe-codegen/references/property-dsl.md).

---

## 2. Mandatory Codegen Invariants

1. **Result<T> Pattern:** Every generated command/query handler must return `Result<T>` or `Result`. Never throw business exceptions.
2. **Entity Isolation:** Domain events must live in `{Mod}.Domain/Events/`. CQRS handlers must live in `{Mod}.Application/Commands/` or `{Mod}.Application/Queries/`.
3. **No Direct HTTP in Hooks:** Generated React hooks must consume the sub-module Repository, never `IApiService` directly.
4. **Design System Mandate:** Generated components must use `@core/ui/*` primitives, never raw HTML input/button tags.
