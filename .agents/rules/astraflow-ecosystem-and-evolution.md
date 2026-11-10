---
trigger: always_on
description: "Mandatory AstraFlow Total Ecosystem Lock, complete migration protocol, and in-house framework defect reporting & evolution protocol."
---

# AstraFlow Total Ecosystem Lock & In-House Framework Evolution Protocol

> **CORE MANDATE: ASTRAFLOW-FIRST. TOTAL ECOSYSTEM LOCK. CONTINUOUS FRAMEWORK EVOLUTION.**  
> **AstraFlow** is our proprietary, flagship high-performance .NET 10 application framework and package family, designed and developed in-house to power the entire SCRIPE operating system.  
> It is our pride and core architectural differentiator. Every backend module, pipeline, query, command, and mapper must achieve **100% Total AstraFlow Ecosystem Lock**.  
> Whenever an agent encounters a limitation, edge case, compiler diagnostic, or bug in any `AstraFlow.*` package or CLI tool, the agent MUST NOT silently bypass or work around it — the agent must capture, report, and propose framework-level patches and innovations to make AstraFlow the most powerful package family and library in .NET history.

---

## 1. The AstraFlow 15-Package Family & Ecosystem Scope

All 15 packages are centrally managed at `2.3.0` in `SCRIPE-Backend/Directory.Packages.props`:

| Package | Purpose & Role | SCRIPE Implementation Mandate |
|---|---|---|
| `AstraFlow.Contracts` | Pure abstractions (`ICommand`, `IQuery`, `INotification`, `Result<T>`) | **100% Mandatory in Domain & Application.** Zero external dependencies in Domain. |
| `AstraFlow.Mediator` | High-throughput in-memory CQRS mediator & pipeline engine | **100% Mandatory in Application.** Executes all commands, queries, notifications, and stream handlers. |
| `AstraFlow.Generators` | Roslyn incremental source generator (`[AstraGenerateMapping]`) | **100% Mandatory for Mappings.** Direct unboxed property assignments at compile time. Zero reflection. |
| `AstraFlow.Mapper` | Core mapping infrastructure, resolution, and conventions | Used in conjunction with compile-time generated mappers and convention profiles. |
| `AstraFlow.Mapper.Conventions` | Convention-based mapping for complex graphs & custom resolvers | For complex projections and secure ID encoding with `options.RequireExplicitSensitiveMemberAllow = false`. |
| `AstraFlow.Mapper.EntityFrameworkCore` | Native zero-allocation LINQ `ProjectTo` projections | **Mandatory in Infrastructure & Queries.** Direct SQL query projection without in-memory entity materialization. |
| `AstraFlow.Security` | Field-level security (FLS), sensitive data redaction, masking | **Mandatory across Application DTOs & Logging.** Redacts PII, tokens, and credentials before serialization. |
| `AstraFlow.FluentValidation` | Automatic pipeline validation behavior for AstraFlow commands | **Mandatory in Application DI.** Auto-discovers and evaluates FluentValidation rules in mediator pipeline. |
| `AstraFlow.AspNetCore` | Controller action filters, endpoint result mapping, OpenAPI | **Mandatory in API Host.** Translates `Result<T>` to HTTP status codes, problem details, and OpenAPI schemas. |
| `AstraFlow.OpenTelemetry` | Distributed tracing, custom activity sources, diagnostic tags | **Mandatory in Host & Observability.** Emits trace spans for mediator handlers, mappers, and outbox workers. |
| `AstraFlow.Diagnostics` | In-process performance metrics, duration counters, event counters | Real-time handler latency and throughput instrumentation. |
| `AstraFlow.Analyzers` | Roslyn code analyzers for handler contracts, DI, and security | Compile-time enforcement of handler single-responsibility and mapping invariants. |
| `AstraFlow.Testing` | Test doubles, mediator fakes, and integration testing harnesses | **Mandatory in Backend Test Projects.** Fast in-memory pipeline mocking without heavy containers. |
| `AstraFlow` | Meta-package uniting all core AstraFlow capabilities | Meta-reference umbrella for standalone projects. |
| `AstraFlow.Cli` | CLI toolchain (`astraflow` / `scripe astraflow`) | Monorepo inspection, contract validation, report generation, architectural diffing, and baseline gates. |

---

## 2. Total Ecosystem Lock: Full Migration Strategy

### 2.1 Mappers: Total Migration to `[AstraGenerateMapping]`
- **The Problem:** While the mediator runs 100% on AstraFlow 2.3.0 (927 request handlers, 28 event handlers), only 2 modules (Venue `CourtMaps` and Identity `UserMaps`) utilize compile-time `[AstraGenerateMapping]`. The remaining ~37 mappers still rely on runtime reflection or convention profiles.
- **The Mandate:** Every feature DTO mapping (`{Entity}Response`, `{Entity}ListResponse`) must be migrated to static partial classes with `[AstraGenerateMapping]`, utilizing AstraFlow 2.3.0 features: compile-time source generation, zero-allocation collection projection, scalar converters (`[AstraValueConverter]`), and polymorphic derived mappings (`[AstraDerivedMapping]`):
  ```csharp
  [AstraGenerateMapping]
  public static partial class {Entity}Maps
  {
      [AstraGenerateMapping]
      public static partial {Entity}Response ToDto(this {Entity} entity);

      [AstraGenerateMapping]
      public static partial {Entity}ListResponse ToListDto(this {Entity} entity);
  }
  ```
- **Project Configuration:** Every Application `.csproj` declaring `[AstraGenerateMapping]` must include:
  ```xml
  <ItemGroup>
    <PackageReference Include="AstraFlow.Generators" OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all" />
  </ItemGroup>
  ```
- **Prohibition:** AutoMapper and manual reflection (`GetConstructors()`, `ctor.Invoke()`, `GetProperty()`) are strictly prohibited.

### 2.2 Adoption of Unused Packages
1. **`AstraFlow.Security`:**
   - Configure sensitive property redaction policies across module DTOs (`[AstraSensitive]`, `[AstraRedact]`).
   - Eliminate hardcoded string masking hacks in audit loggers and controllers.
2. **`AstraFlow.FluentValidation`:**
   - Register `services.AddAstraFlowFluentValidation()` in module application DI.
   - Automatically pipeline-validate all incoming `ICommand` and `IQuery` requests before reaching handlers.
3. **`AstraFlow.Mapper.EntityFrameworkCore`:**
   - Replace manual `Select(e => new DTO { ... })` and post-query in-memory mapping with `query.ProjectTo<{Entity}ListResponse>(mapper)`.
   - Generates minimal SQL SELECT column lists, reducing database network I/O and server memory allocation.
4. **`AstraFlow.AspNetCore`:**
   - Standardize API controller endpoints with `[AstraEndpoint]` and AstraFlow action filters that natively convert `Result<T>` to HTTP 200/400/404/422 without boilerplate `if (result.IsFailure) return ...`.

---

## 3. In-House Framework Defect & Evolution Reporting Protocol

Because AstraFlow is our own framework, we do not treat limitations as unchangeable third-party constraints. We patch, refine, and evolve AstraFlow directly.

### 3.1 When This Protocol Applies
Trigger this protocol whenever ANY of the following occur:
- An `AstraFlow.*` package throws an unhandled exception, compiler error, or generator crash (e.g. AFC004).
- A missing mapping capability forces a resort to manual boilerplate (e.g. nested collection projection, custom value converter in generator).
- A feature in `AstraFlow.Cli` fails to detect a valid pattern or reports a false positive in `scripe astraflow doctor` or `validate`.
- A performance bottleneck or excessive heap allocation is discovered in mediator pipeline or mapper dispatch.
- An opportunity arises to add a breakthrough capability to AstraFlow (e.g. source-generated validators, NativeAOT optimizations).

### 3.2 Mandatory 5-Point AstraFlow Issue & Evolution Schema

When an issue or evolution opportunity is detected, format the findings using this standard Markdown block:

```markdown
### ⚡ AstraFlow Framework Issue & Evolution Opportunity

- **AstraFlow Package & Version:** `AstraFlow.<Package> @ 2.3.0`
- **Observed Behavior / Diagnostic:**
  - *Diagnostic Code:* `<e.g. AFC004, CS0121, or Runtime Exception>`
  - *Stack / Output:* `<exact error or limitation snippet>`
- **Root Cause in Framework Engine:**
  - `<technical explanation of why AstraFlow's Roslyn generator, mediator pipeline, or mapper plan builder produced this result>`
- **Immediate Safe Workaround Applied in SCRIPE:**
  - `<exact clean configuration or code adjustment made to keep SCRIPE compiling and 100% healthy>`
- **Proposed AstraFlow Framework Patch / Enhancement:**
  - *Target Component:* `<e.g. AstraFlow.Generators / MappingRoslynGenerator.cs>`
  - *Proposed Framework Code / Logic:* `<exact code or logic to implement in the next AstraFlow release>`
  - *Impact on .NET Ecosystem:* `<how this makes AstraFlow faster, more expressive, or superior to MediatR/AutoMapper>`
```

---

## 4. AstraFlow Continuous Innovation Guidelines

Always seek opportunities to make AstraFlow the most powerful library family in .NET history:
1. **Compile-Time Everything:** Push runtime checks to Roslyn compile-time analyzers and source generators.
2. **Zero-Allocation Execution:** Use `ValueTask`, `ReadOnlySpan<char>`, unboxed struct enumerators, and static call sites.
3. **Deep Observability:** Auto-instrument every handler, notification, and mapping with native OpenTelemetry activity tags.
4. **Developer Experience (DX):** Deliver crystal-clear compiler error diagnostics with actionable "How to Fix" messages.
5. **Toolchain Integration:** Ensure the CLI (`scripe astraflow`) and Studio UI (`/astraflow`) provide instant, visual insight into the entire architecture.
