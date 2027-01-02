---
name: scripe-codegen
description: Generates tactical DDD primitives, CQRS commands/queries, validators, specifications, state machines, DTOs, and hooks via SCRIPE-Dev-Tools.
---

# SCRIPE Tactical Code Generation Skill

> **CLI-FIRST MANDATE:** Always use `scripe new-*` commands to generate domain events, specifications, validators, DTOs, CQRS handlers, and hooks. Never hand-code boilerplate files.

---

Follow [Dependency upgrades](../../../AGENTS.md#dependency-upgrades). Generate versionless `PackageReference` entries that inherit `SCRIPE-Backend/Directory.Packages.props`. Read the matching AstraFlow CLI pin from the root `.config/dotnet-tools.json`.

## 1. Quick Command Dispatch

### Backend Domain & Application Codegen
```bash
# Domain Events (AstraFlow.Contracts.INotification in Domain; AstraFlow.Mediator handler in Application)
scripe new-event <Mod> <EventName> -p "<props>"

# Ardalis Specification Query Filters
scripe new-spec <Mod> <Entity> --filter "<field1,field2>"

# FluentValidation Rule Set
scripe new-validator <Mod> <CommandOrDto> -p "<rules>"

# Domain Enums (Explicit Integer Mappings)
scripe new-enum <Mod> <EnumName> "<Val1,Val2,Val3>"

# Application Request/Response DTOs
scripe new-dto <Mod> <DtoName> -p "<props>"

# AstraFlow Compile-Time Source Generated Mappings ([AstraGenerateMapping])
scripe new-mapper <Mod> <Entity> [--generated|--convention]

# Stateless Workflow State Machine
scripe new-state-machine <Mod> <Entity> -p "<Draft,Submitted,Approved,Rejected>"

# Inter-Module Synchronous Contracts
scripe new-contract <Mod> <IContractInterface>

# AstraFlow CQRS Handler Pair (with in-module idempotency policy)
scripe new-cqrs <Mod> <Name> --type cmd [--idempotent|--naturally-idempotent "<reason>"|--exempt "<reason>"]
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

# Vite + TanStack Router Protected Route Page with PBAC Gate
scripe new-page <routePath> --permission "<ModuleName>.<Resource>.Read"

# Generate Client API, TypeScript Types & Zod Schemas
scripe sync-api <swaggerOrSchemaUrl> -m <Mod>
```

For property DSL syntax and constraints, see [property-dsl.md](references/property-dsl.md).

---

## 2. Mandatory Codegen Invariants

1. **Result<T> Pattern:** Every generated command/query handler must return `Result<T>` or `Result`. Never throw business exceptions. Commands specifying return payloads must use `ICommand<TResponse>` directly—never double-wrap with `Result<TResponse>`.
2. **Entity Isolation & Event Decoupling:** Domain events must live in `{Mod}.Domain/Events/` and implement `AstraFlow.Contracts.INotification` with zero dependency on `AstraFlow.Mediator`. CQRS handlers live in `{Mod}.Application/Commands/` or `{Mod}.Application/Queries/`, and application event handlers live in `{Mod}.Application/EventHandlers/` implementing `AstraFlow.Mediator.INotificationHandler<T>`.
3. **Compile-Time Mappings (Zero Reflection):** Generated mappers must use `[AstraGenerateMapping]` static partial methods in `{Mod}.Application/Mapping/{Entity}Mapper.cs`. Runtime reflection (`IDeclaredObjectMappingRule`, `GetConstructors()`, `ctor.Invoke()`) is strictly prohibited.
4. **Roslyn Analyzer Scoping:** Application projects generating mappers automatically wire `AstraFlow.Generators` in `{Mod}.Application.csproj` with `OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all"` to avoid `CS0121` compiler ambiguity.
5. **Uniform CRUD Idempotency (ADR-040):** Mutating CRUD commands implement `IIdempotentCommand` with ambient key resolution (`IdempotencyContext.ResolveAmbientKey(IdempotencyKey)`).
6. **No Direct HTTP in Hooks:** Generated React hooks must consume the sub-module Repository, never `IApiService` directly.
7. **Design System Mandate:** Generated components must use `@core/ui/*` primitives, never raw HTML input/button tags.
