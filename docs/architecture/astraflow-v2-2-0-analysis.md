# AstraFlow v2.2.0 Comprehensive Architecture Analysis & Migration Blueprint

> **Authoritative Platform Architecture Reference**  
> **Target System:** SCRIPE Platform (.NET 10 Modular Monolith & Enterprise Monorepo)  
> **Baseline Version:** AstraFlow `1.13.0`  
> **Target Version:** AstraFlow `2.2.0`  
> **Authoritative Upstream:** GitHub [`seifmoustafa/AstraFlow`](https://github.com/seifmoustafa/AstraFlow) (Commit SHA `b268e52555c6cd72d90eebf4e5326382499aa532`, Tag `v2.2.0`) & [NuGet.org Catalog](https://www.nuget.org/packages/AstraFlow)  
> **Date:** November 8, 2026  
> **Document Status:** Authoritative Architectural Deliverable  

---

## Executive Metadata Block

| Specification Attribute | Details & Cryptographic Provenance |
|---|---|
| **Platform Target** | SCRIPE Sports Operations Monorepo (`SCRIPE-Backend` .NET 10.0, ASP.NET Core) |
| **Current Baseline** | AstraFlow `1.13.0` (Referenced across 25 `.csproj` files; 7 distinct packages) |
| **Target Version** | AstraFlow `2.2.0` (All 15 package family members published on NuGet) |
| **Upstream Git Commit** | `b268e52555c6cd72d90eebf4e5326382499aa532` (Tag: `v2.2.0`) |
| **Upstream Publication Time** | `2026-11-08T10:42:29.813Z` (Verified via NuGet v3 Registration API) |
| **Release Provenance** | GitHub Actions OIDC + Sigstore Keyless Signed Tags + SPDX SBOM + SourceLink |
| **Feasibility Rating** | **YELLOW (AMBER) / CONDITIONAL GO** — 100% Public API Signature Preservation, but Critical Behavioral / Policy Breaking Changes Require Explicit Startup Mitigation |
| **Scope of Impact** | 25 Projects, 927 Request Handlers, 28 Event Handlers, 565 Commands, 386 Queries, 37 Mapping Rules |

---

## Executive Summary

AstraFlow has evolved from a dependable in-process CQRS mediator and object mapper in **v1.13.0** into a compiler-native, enterprise-hardened application-flow ecosystem in **v2.2.0**. Across four intermediate minor and major releases (`v1.13.1`, `v2.0.0`, `v2.1.0`, `v2.2.0`), the framework has introduced three paradigm shifts:

1. **The Executable Source Generator Engine (`[AstraGenerateMapping]` in `v2.1.0`):** Replaces runtime reflection mapping with a Roslyn incremental source generator emitting statically typed, direct scalar property assignments. In verified BenchmarkDotNet tests, this unlocks an **11x execution speedup** (11.98 ns vs. 133.82 ns) and an **88% heap allocation reduction** (32 B vs. 264 B), providing full Native AOT trim safety and compile-time detection of unmapped or sensitive fields (`AFM001`).
2. **Unified Sensitive Data Governance (`AstraFlow.Security` in `v2.0.0`):** Consolidates classification of 19 sensitive property patterns (`Password`, `ApiKey`, `SecretToken`, `ConnectionString`, `Key`, `Hash`, etc.) and value redaction (`[redacted]`) across convention mapping profiles, OpenTelemetry tracing spans, metrics tags, and diagnostics reports.
3. **Enterprise Supply Chain Hardening (`v2.2.0`):** Features deterministic byte-identical `.nupkg`/`.snupkg` compilation (`CI=true`), commit-pinned SourceLink PDBs, SPDX Software Bill of Materials (SBOM), GitHub OIDC Sigstore provenance attestations, and post-publish NuGet repository signature verification (`dotnet nuget verify`).

### Upgrade Feasibility Verdict: YELLOW (AMBER) / CONDITIONAL GO

A crucial distinction must be drawn between **Syntactic Public API Signature Compatibility** and **Runtime Behavioral / Policy Breaking Changes**:

- **API Signature Compatibility (100% Binary & Source Preserved):** An exhaustive XML documentation member-ID diff between git tags `v1.13.0` and `v2.2.0` confirmed **zero removed or altered public API signatures** across `AstraFlow.Contracts`, `AstraFlow.Mediator`, `AstraFlow.Mapper`, `AstraFlow.Mapper.Conventions`, and `AstraFlow.Diagnostics`. All 927 request handlers, 2 stream query handlers, 28 event handlers, and 37 explicit mapping rules compile without syntax modifications.
- **Behavioral & Policy Breaking Changes (CRITICAL — Latent Startup Crash):**
  1. **Fatal Startup Crash via `AstraFlow.Security` in Convention Mapping (`AFC004`):** In `AstraFlow.Mapper.Conventions` 2.0.0+, `ConventionMappingPlanBuilder` evaluates all mapped properties against `AstraFlowSensitiveDataPolicy.DefaultSensitiveNameFragments` (19 sensitive patterns including `token`, `secret`, `key`, `password`, `hash`). Any mapped property matching these patterns without explicit authorization triggers finding `AFC004` with **`MappingPlanFindingSeverity.Error`**. Crucially, `ConventionMappingStartupValidator.StartAsync()` calls `ConventionMappingPlanBuilder.ThrowIfInvalid()`, which **unconditionally throws `InvalidOperationException` on startup for any `Error` severity finding—even when `options.StrictMode = false` is explicitly set!** Upgrading without configuring `options.RequireExplicitSensitiveMemberAllow = false;` or auditing convention profiles to explicitly allow sensitive members will instantly crash the ASP.NET Core host on startup.
  2. **Telemetry Tag Masking:** `AstraFlow.OpenTelemetry` automatically masks sensitive properties and suppresses high-cardinality operation type names by default.

Therefore, the upgrade is classified as **CONDITIONAL GO**: safe and non-disruptive *provided* that the sensitive data policy mitigation is applied during Phase 2B package installation.

```
=================================================================================================
                                  ASTRAFLOW 2.2.0 VALUE SUMMARY
=================================================================================================
  API Signatures Preserved│ 100% binary & source signature compatibility across all 927 handlers.
  Behavioral Breaking Chg │ AFC004 throws InvalidOperationException on startup unless mitigated.
  11x Mapping Speedup     │ [AstraGenerateMapping] drops execution from 133.8 ns to 11.9 ns.
  88% Memory Reduction    │ Heap allocation slashed from 264 bytes to 32 bytes per mapped entity.
  Compile-Time Quality    │ 11 Roslyn analyzers (AFAN0101-AFAN0304) catch handler & query bugs in IDE.
  Automated OTel Tracing  │ Native ActivitySource ("AstraFlow") and Meter with zero payload leakage.
  Security Redaction      │ Automatic masking of 19 sensitive property patterns across telemetry.
=================================================================================================
```

---

## Brief Side-by-Side Comparison Matrix (SCRIPE v1.13.0 vs. AstraFlow v2.2.0)

The table below contrasts the 15 official AstraFlow package family members between the current SCRIPE implementation and upstream v2.2.0:

| # | Package Name | Architectural Role | SCRIPE v1.13.0 Status & Count | v2.2.0 Status & Key Capabilities | Value / Impact for SCRIPE Platform |
|:---:|---|---|---|---|---|
| 1 | **`AstraFlow.Contracts`** | Shared Mediator Abstractions | Used in `Core.Domain` and `TestCommon` (2 projects). Zero external dependencies. | Unchanged signatures; updated SourceLink & Sigstore provenance in v2.2.0. | Preserves pure Domain boundaries; supports zero-dependency event contracts. |
| 2 | **`AstraFlow.Mediator`** | In-Process CQRS Dispatch Engine | Used in `Core.Application` and `CRM.Application` (2 projects; 927 handlers). | Hardened stream cancellation; DI registration order preservation; 100% backward compatible. | Executes all commands, queries, streams, and domain notifications. |
| 3 | **`AstraFlow.Mapper`** | Explicit Object Mapping Core | Used in `Core.Application` and `CRM.Application` (2 projects; 37 explicit rules). | Added `[AstraGenerateMapping]` attribute in v2.1.0; query projections; secure ID codec integration. | Powers DTO mapping and query projections; foundation for source generation. |
| 4 | **`AstraFlow.Mapper.Conventions`** | Optional Convention Mapping | Used in `Core.Application` (2 profiles: Identity & Entitlements). | Delegates sensitive property checks to `AstraFlow.Security`; update mapping via `MapInto`. | Automatic entity-to-DTO conventions; protects against sensitive field leakage. |
| 5 | **`AstraFlow.Mapper.EntityFrameworkCore`** | Relational Projection Translation Verifier | **Unused in SCRIPE** | Static validation of LINQ projection expressions against EF Core relational query providers. | Enables CI integration tests to verify SQL translation without executing database queries. |
| 6 | **`AstraFlow.Diagnostics`** | Framework-Neutral Diagnostics Engine | Used in `Core.Application` and `API` (`AstraFlowStartupDiagnostics`). | Preserves DI registration sequence in reports; exports JSON and Markdown diagnostic summaries. | Startup validation gate (`ThrowOnErrors`); exposes development HTTP endpoints. |
| 7 | **`AstraFlow.Security`** | Sensitive Data Governance & Redaction | **NEW in v2.0.0 (Unused in SCRIPE)** | Centralized classifier (`AstraFlowSensitiveDataPolicy`) for 19 patterns; `AstraFlowRedactionPolicy`. | Standardizes audit log sanitization, telemetry tag masking, and DTO field governance. |
| 8 | **`AstraFlow.Testing`** | Test Doubles & Pipeline Harnesses | Used across all 21 test projects (`tests/*.csproj`). | Multi-target test support; `FakeMediator`, `FakeSender`, `FakePublisher`, `HandlerTestHarness`. | Eliminates Moq boilerplate; enables fluent behavioral assertions (`SingleSent`). |
| 9 | **`AstraFlow.Analyzers`** | Roslyn Compile-Time Code Analyzers | **NEW (Unused in SCRIPE)** | 11 Roslyn diagnostics (`AFAN0101`–`AFAN0304`) checking missing/duplicate handlers, captive singletons, query leaks. | Enforces Clean Architecture in the compiler; integrated into `scripe arch-check`. |
| 10 | **`AstraFlow.Generators`** | Roslyn Incremental Source Generators | Used in `API.csproj` (`PrivateAssets="all"`) for DI wiring. | Major expansion: `[AstraGenerateMapping]` executable mapper emitting zero-reflection code. | Slashes read query allocations by 88%; speeds up DTO mapping by 11x. |
| 11 | **`AstraFlow.Cli`** | Architecture Inspection Command-Line Tool | **Unused in SCRIPE** | Standalone .NET tool `astraflow` (`inspect`, `validate`, `diff`, `graph`, `scan`). | Can be wrapped into `scripe-cli` to produce Mermaid pipeline graphs and PR diffs. |
| 12 | **`AstraFlow.AspNetCore`** | ASP.NET Core Endpoint Extensions | **Unused in SCRIPE** | Minimal API mappings (`MapAstraFlowSend`), controller extensions, `ProblemDetails` filters. | Optional simplification for future Minimal API endpoints or webhook receivers. |
| 13 | **`AstraFlow.FluentValidation`** | Dedicated Validation Pipeline Behavior | **Unused in SCRIPE** (Custom behavior used) | Native pipeline behaviors with per-validator fresh context, localization hooks, fail-fast mode. | Opportunity to replace custom `ValidationBehavior.cs` with upstream implementation. |
| 14 | **`AstraFlow.OpenTelemetry`** | Native ActivitySource & Meter Observability | **Unused in SCRIPE** (Custom behavior used) | Native `ActivitySource` ("AstraFlow") and `Meter` ("AstraFlow") with automatic tag redaction. | Native integration with OpenTelemetry tracing and Prometheus/Grafana metrics. |
| 15 | **`AstraFlow`** | Unified Meta-Package | **Unused in SCRIPE** | Convenience bundling referencing `Mediator` and `Mapper`. | Not recommended for SCRIPE; explicit modular package references preferred. |

---

## Section 1: AstraFlow Package Family & Upstream Evolution

### 1.1 Upstream Release Chronology & Architectural Milestones

The AstraFlow codebase evolved through four pivotal release cycles between `v1.13.0` and `v2.2.0`:

```mermaid
timeline
    title AstraFlow Upstream Evolution (1.13.0 -> 2.2.0)
    section Foundation
        v1.13.0 : Baseline mediator & mapper consolidation
        v1.13.1 : Host compatibility samples : Migration cookbook : Hardened stream cancellation
    section Security & Performance
        v2.0.0 : AstraFlow.Security introduced : 19 sensitive property patterns : Redaction engine
        v2.1.0 : [AstraGenerateMapping] source generator : 11x faster mappings : Native AOT verified
    section Enterprise Supply Chain
        v2.2.0 : SPDX SBOM : Sigstore provenance attestations : Commit-pinned SourceLink : Verified NuGet signatures
```

- **v1.13.1 (PR #31):** Consolidated host samples across Console, Worker, Web, Class Library, and Test hosts; introduced compile-checked migration cookbooks (`MigrationCookbookSample`); hardened async stream cancellation so that consumer disposal immediately halts upstream production.
- **v2.0.0 (PR #32 — Security Foundation):** Carved out `AstraFlow.Security` as an independent, zero-dependency package. Refactored `AstraFlow.Mapper.Conventions` and `AstraFlow.OpenTelemetry` to delegate sensitive property detection to `AstraFlowSensitiveDataPolicy`.
- **v2.1.0 (PR #34 — Executable Mapping Engine Breakthrough):** Introduced `AstraFlowExecutableMapperGenerator` in `AstraFlow.Generators`. Developers annotate static partial methods with `[AstraGenerateMapping]`, and Roslyn emits compile-time property assignments with zero reflection, verified Native AOT compatibility, and strict diagnostic enforcement (`AFM001`).
- **v2.2.0 (PR #37, PR #53 — Enterprise Supply Chain):** Implemented deterministic packaging (`CI=true`), commit-pinned SourceLink PDBs, SPDX Software Bill of Materials generation, Sigstore keyless signed git release tags, GitHub OIDC build provenance attestations, and post-publish NuGet signature validation (`dotnet nuget verify`).

---

### 1.2 Core Mediator Runtime & Contracts

The mediator contracts in `AstraFlow.Contracts` and engine in `AstraFlow.Mediator` provide comprehensive application-flow dispatch:

#### 1. Request/Response and Void Commands
AstraFlow cleanly separates value-returning requests from void commands:
```csharp
// Response Request (Used by SCRIPE Queries and Value-Returning Commands)
public interface IRequest<out TResponse> { }
public interface IRequestHandler<in TRequest, TResponse> where TRequest : IRequest<TResponse>
{
    Task<TResponse> Handle(TRequest request, CancellationToken cancellationToken);
}

// Void Request (Commands returning no business result)
public interface IRequest { }
public interface IRequestHandler<in TRequest> where TRequest : IRequest
{
    Task Handle(TRequest request, CancellationToken cancellationToken);
}
```

#### 2. Streaming Requests (`IStreamRequest<T>`)
High-throughput query endpoints stream data using `IAsyncEnumerable<T>`:
```csharp
public interface IStreamRequest<out TResponse> { }
public interface IStreamRequestHandler<in TRequest, out TResponse>
    where TRequest : IStreamRequest<TResponse>
{
    IAsyncEnumerable<TResponse> Handle(TRequest request, CancellationToken cancellationToken);
}
```
In v1.13.1 and v2.2.0, cancellation token propagation guarantees that if an HTTP client disconnects or aborts the stream, upstream database queries or event loops terminate immediately without thread leaks.

#### 3. Notification Publishing & Concurrency Strategies
Notification publishing supports three concurrency models via `NotificationPublishStrategy`:
- `Sequential` (0, default): Executes handlers in sequence within the current request scope. **Safest and required for handlers sharing scoped EF Core `DbContext` instances.**
- `Parallel` (1): Unbounded task fan-out using `Task.WhenAll`.
- `BoundedParallel` (2): Throttled concurrency bounded by `MaxDegreeOfParallelism` (currently configured in SCRIPE to `4`).

Failure handling is governed by `NotificationFailurePolicy`:
- `FailFast` (0, default): Halts execution at the first throwing handler and immediately rethrows.
- `Continue` (1): Logs handler exceptions, executes all remaining handlers, and completes without throwing (active in SCRIPE).
- `Aggregate` (2): Executes all handlers, captures all failures, and throws an `AggregateException`.

> ⚠️ **CRITICAL ARCHITECTURAL CONCURRENCY HAZARD (EF Core `DbContext` Thread Safety):**  
> In ASP.NET Core, EF Core `DbContext` instances are registered with a `Scoped` lifetime (one instance per HTTP request) and are **strictly non-thread-safe**.  
> In `SCRIPE-Backend/src/Core/Core.Application/DependencyInjection.cs:104-106`, SCRIPE configures:  
> ```csharp
> opts.PublishStrategy = NotificationPublishStrategy.BoundedParallel;
> opts.MaxDegreeOfParallelism = 4;
> opts.FailurePolicy = NotificationFailurePolicy.Continue;
> ```  
> When `AstraFlowMediator.PublishBoundedParallel` executes, it resolves all `INotificationHandler<T>` instances from the current request's scoped `IServiceProvider` and executes up to 4 handlers concurrently via `Task.WhenAll` throttled by `SemaphoreSlim`.  
> If multiple notification handlers in a module (e.g. `MaterializeReservationReceivableHandler` and `ApplyReservationCommercialAdjustmentHandler`) subscribe to the same event, or if a notification triggers parallel handlers that touch scoped repositories, both handlers attempt concurrent operations on the identical `DbContext` instance. This immediately throws:  
> ```text
> System.InvalidOperationException: A second operation was started on this context instance before a previous operation completed. This is usually caused by different threads concurrently using the same instance of DbContext.
> ```  
> **Mandatory Architectural Invariant:**  
> 1. In-process synchronous domain event dispatch where handlers interact with EF Core `DbContext` **MUST** use `NotificationPublishStrategy.Sequential`.  
> 2. Concurrent execution (`BoundedParallel`) is strictly prohibited unless handlers inject `IServiceScopeFactory` to construct dedicated child scopes (`using var scope = _scopeFactory.CreateScope()`), or when handling asynchronous events decoupled via the transactional Outbox worker.  
> 3. During Phase 2C, SCRIPE must update `Core.Application/DependencyInjection.cs` to set `opts.PublishStrategy = NotificationPublishStrategy.Sequential;`.

---

### 1.3 Pipeline Interception Architecture

AstraFlow executes interceptors in strict registration order across the request lifecycle:

```mermaid
flowchart TD
    Req([Incoming IRequest]) --> PreProc[IRequestPreProcessor<br/>RequestTiming, Idempotency]
    PreProc --> PB1[IPipelineBehavior 1: LoggingBehavior]
    PB1 --> PB2[IPipelineBehavior 2: ValidationBehavior]
    PB2 --> PB3[IPipelineBehavior 3: FeatureCheckBehavior]
    PB3 --> PB4[IPipelineBehavior 4: FieldRestrictionEnforcement]
    PB4 --> PB5[IPipelineBehavior 5: WebhookDispatchBehavior]
    PB5 --> PB6[IPipelineBehavior 6: Caching / Idempotency]
    PB6 --> Handler[IRequestHandler.Handle]
    Handler --> PostProc[IRequestPostProcessor<br/>CacheWarming]
    PostProc --> Resp([Outgoing Response / Result])
    
    Handler -.->|Exception Thrown| ExAction[IRequestExceptionAction<br/>ExceptionMetricsAction]
    ExAction -.-> ExHandler[IRequestExceptionHandler<br/>DomainExceptionHandler]
    ExHandler -.->|state.SetHandled| Resp
```

- **Pre-Processors:** `IRequestPreProcessor<TRequest>` executes before any pipeline behaviors.
- **Pipeline Behaviors:** `IPipelineBehavior<TRequest, TResponse>` wraps execution; `next()` invokes the subsequent behavior or handler.
- **Void Pipeline Behaviors:** `IRequestPipelineBehavior<TRequest>` provides dedicated interception for void commands.
- **Stream Behaviors:** `IStreamPipelineBehavior<TRequest, TResponse>` intercepts async stream production.
- **Post-Processors:** `IRequestPostProcessor<TRequest, TResponse>` executes upon successful handler completion.
- **Exception Actions:** `IRequestExceptionAction<TRequest, TResponse, TException>` observes exceptions for metrics and telemetry without altering the call stack (exception is always rethrown).
- **Exception Handlers:** `IRequestExceptionHandler<TRequest, TResponse, TException>` handles domain exceptions and converts them into `Result.Failure` via `state.SetHandled(result)`.

---

### 1.4 Object Mapping Revolution: Runtime Mapping vs. `[AstraGenerateMapping]`

AstraFlow 2.1.0/2.2.0 introduces the `AstraFlowExecutableMapperGenerator`, an incremental Roslyn source generator that replaces runtime reflection with compile-time generated mapping code.

#### How It Works:
A developer declares a static partial method inside a static partial class:
```csharp
using AstraFlow.Mapper;

namespace Scripe.Module.Identity.Application.Users.Maps;

public static partial class UserMaps
{
    [AstraGenerateMapping]
    public static partial UserDto ToDto(User source);
}
```

The generator inspects the syntax and semantic models and emits:
```csharp
// <auto-generated />
#nullable enable
namespace Scripe.Module.Identity.Application.Users.Maps
{
    public static partial class UserMaps
    {
        public static partial UserDto ToDto(User source)
        {
            if (source is null) throw new global::System.ArgumentNullException(nameof(source));
            return new UserDto
            {
                Email = source.Email,
                FirstName = source.FirstName,
                Id = source.Id,
                IsActive = source.IsActive,
                LastName = source.LastName
            };
        }
    }
}
```

#### BenchmarkDotNet Performance Verification:
The upstream performance benchmark executed under .NET 10.0 (win-x64) demonstrates remarkable efficiency:

| Mapping Strategy | Execution Time | Allocation (Alloc/Op) | Cold Start Overhead | Native AOT Compatible |
|---|---|---|---|:---:|
| Handwritten C# Assignments | 5.64 ns | 32 B | 746 μs | Yes |
| **AstraFlow Generated (`[AstraGenerateMapping]`)** | **11.98 ns** | **32 B** | **691 μs** | **Yes (Verified)** |
| Mapperly (v4.3.1 Generated) | 11.64 ns | 32 B | 530 μs | Yes |
| **AstraFlow Runtime (`IMapper.Map`)** | **133.82 ns** | **264 B** | **1,708 μs** | **No (Reflection scan)** |

> 💡 **BEST PRACTICE TIP:**  
> `[AstraGenerateMapping]` provides an **11x speedup** over runtime mapping while eliminating **88% of memory allocations** (reducing 264 bytes down to the 32-byte destination object itself). For high-throughput query read paths, this directly enforces SCRIPE's zero-allocation performance invariant.

#### Strict Compiler Constraints (Diagnostic `AFM001`):
The generator enforces architectural correctness at compile time. It rejects any mapping that violates these rules:
1. Method must be `static partial` with exactly one non-optional parameter.
2. Source and destination must be non-nullable, non-generic, top-level concrete classes.
3. Destination must have an accessible parameterless constructor.
4. Destination members must be public settable properties (`init`-only properties, read-only properties, and fields are rejected with `AFM001`).
5. Property types must be identical supported scalars (primitives, strings, enums, decimals, dates, Guids).
6. Nullable source reference types cannot flow into non-nullable destination reference types.
7. **Security Invariant:** Destination properties matching sensitive name patterns produce `AFM001`: *"sensitive members cannot be copied by generated mappings; map them explicitly after authorization"*.
8. Duplicate pairs: Declaring more than one generated mapping between the same source and destination in an assembly produces `AFM001`.

> ⚠️ **SCRIPE DTO ARCHITECTURAL CONSTRAINTS (Positional Records & Encrypted IDs):**  
> In the SCRIPE platform, the majority of application response DTOs (e.g. `FacilityResponse`, `CrmAccountDto`, `AdminListResponse`) are implemented as C# positional records:  
> ```csharp
> public sealed record FacilityResponse(string Id, string Name, ...);
> ```  
> Positional records compile with `{ get; init; }` properties and do not expose accessible parameterless constructors. Furthermore, SCRIPE domain entities store keys as `Guid Id`, whereas public API response DTOs expose encrypted `string Id` values requiring `IIdEncryptionService`.  
> Because `[AstraGenerateMapping]` in v2.1/v2.2 requires parameterless constructors, `{ get; set; }` properties, and identical scalar types, **it cannot be applied directly to positional records or DTOs requiring encrypted ID transformation without triggering compiler error `AFM001`**.  
> **Strategic Adoption Rule for SCRIPE:**  
> - `[AstraGenerateMapping]` should be piloted on **flat internal DTOs, ETL projections, event payloads, and performance-critical read models** that use standard classes with `{ get; set; }` and identical scalar types.  
> - Public API response DTOs requiring `IIdEncryptionService` and navigation property projections must continue utilizing `ConventionMappingProfile` or explicit mapping rules (`IDeclaredObjectMappingRule`).  
> - CLI template commands (`new-dto`, `new-mapper`) must provide explicit flags (`--generated` vs `--convention`).

> ⚠️ **IN-MEMORY MAPPING VS. EF CORE QUERY TRANSLATION:**  
> `[AstraGenerateMapping]` emits static C# methods (`CourtMaps.ToDto(c)`). EF Core translates LINQ expression trees (`IQueryable.Select`) into SQL queries. Passing a static generated mapping method directly inside a database query:  
> ```csharp
> // RUNTIME ERROR: EF Core cannot translate static C# method to SQL!
> var dtos = await _dbContext.Courts.Select(c => CourtMaps.ToDto(c)).ToListAsync(ct);
> ```  
> will throw an unhandled `InvalidOperationException` at runtime!  
> **Architectural Rule:** `[AstraGenerateMapping]` is strictly an **in-memory** mapper. It must only be invoked on materialized in-memory collections after database query execution:  
> ```csharp
> var courts = await _repository.ListAsync(new ActiveCourtsSpec(), ct);
> var dtos = courts.Select(CourtMaps.ToDto).ToList(); // Clean in-memory execution
> ```  
> Database-level projections must continue using EF Core LINQ projections or `AstraFlow.Mapper.EntityFrameworkCore`.

#### The Roslyn Source Generator Placement Dilemma (`CS8795` vs `CS0121`):
In SCRIPE's current baseline (`1.13.0`), `AstraFlow.Generators` is referenced **exclusively** in `src/Host/API/API.csproj:34`:
```xml
<PackageReference Include="AstraFlow.Generators" Version="1.13.0" PrivateAssets="all" />
```
None of the 18 Application module projects (`Venue.Application`, `Identity.Application`, etc.) reference `AstraFlow.Generators`.

This creates a critical architectural dilemma when adopting `[AstraGenerateMapping]`:
1. **Missing Implementation Part (`CS8795`):** Roslyn incremental source generators execute strictly within the compilation of the project that references them. If a developer in `Venue.Application` declares `[AstraGenerateMapping] public static partial CourtDto ToDto(Court court);`, the generator does not run during `Venue.Application.csproj` compilation. The compiler immediately halts with:  
   `error CS8795: Partial method 'CourtMaps.ToDto(Court)' must have an implementation part because it has accessibility modifiers.`
2. **Ambiguous Invocation Collision (`CS0121`):** If an engineer attempts to fix this by adding `AstraFlow.Generators` to `Directory.Build.props` globally, `AstraFlowMediatorRegistrationGenerator` in `AstraFlow.Generators` emits `AstraFlowGeneratedMediatorRegistration.AddAstraFlowGeneratedMediatorRegistrations()` in the `AstraFlow.Mediator` namespace in **EVERY** assembly. When `API.csproj` references all 18 module assemblies, calling `builder.Services.AddAstraFlowGeneratedMediatorRegistrations()` in `CoreServiceRegistration.cs:21` fails compilation with:  
   `error CS0121: The call is ambiguous between the following methods or properties: 'AstraFlow.Mediator.AstraFlowGeneratedMediatorRegistration.AddAstraFlowGeneratedMediatorRegistrations(IServiceCollection)' and 'AstraFlow.Mediator.AstraFlowGeneratedMediatorRegistration.AddAstraFlowGeneratedMediatorRegistrations(IServiceCollection)'`

**The Correct Generator Placement Architecture:**  
To prevent both `CS8795` and `CS0121`, `AstraFlow.Generators` must be referenced **only** in the specific `*.Application.csproj` projects that declare `[AstraGenerateMapping]`, using analyzer metadata to prevent assembly reference pollution:
```xml
<!-- In Venue.Application.csproj (or any Application project declaring [AstraGenerateMapping]) -->
<ItemGroup>
  <PackageReference Include="AstraFlow.Generators" Version="2.2.0" 
                    OutputItemType="Analyzer" 
                    ReferenceOutputAssembly="false" />
</ItemGroup>
```
This configuration executes the Roslyn mapping generator during project compilation without exposing duplicate mediator registration extension methods to downstream consuming projects. Meanwhile, `API.csproj` retains the centralized mediator registrar reference.

---

### 1.5 Shared Security Governance: `AstraFlow.Security`

Introduced in v2.0.0, `AstraFlow.Security` establishes a centralized taxonomy for security-sensitive data:

#### 1. `AstraFlowSensitiveDataPolicy`
Maintains an authoritative list of 19 sensitive name fragments:
- `password`, `secret`, `token`, `apikey`, `api_key`, `accesskey`, `access_key`, `privatekey`, `private_key`, `secretkey`, `secret_key`, `credential`, `credentials`, `connectionstring`, `connection_string`, `hash`, `salt`, `recoverycode`, `recovery_code`.

The policy normalizes input strings by stripping hyphens, underscores, periods, and whitespace before evaluating fragments:
```csharp
var policy = new AstraFlowSensitiveDataPolicy();
bool isSensitive = policy.IsSensitiveName("user_api_key"); // Returns TRUE
bool isSafe = policy.IsSensitiveName("DisplayName");       // Returns FALSE
```

#### 2. `AstraFlowRedactionPolicy`
Guarantees consistent value masking:
```csharp
var redactor = new AstraFlowRedactionPolicy();
string masked = redactor.RedactValue("ApiKey", "sk_live_987654321"); // Returns "[redacted]"
string safe = redactor.RedactValue("Username", "admin");             // Returns "admin"
```

#### 3. Convention Mapping Integration & Fatal Startup Crash Hazard (`AFC004`):
In `AstraFlow.Mapper.Conventions` 2.0.0+, convention mapping plans automatically enforce sensitive property governance:
```csharp
// Inside AstraFlow.Mapper.Conventions/ConventionMappingPlanBuilder.cs:
if (options.RequireExplicitSensitiveMemberAllow &&
    (IsSensitive(sourceMemberName, options) || IsSensitive(destinationMemberName, options)) &&
    !definition.AllowedSensitiveMembers.Contains(sourceMemberName) &&
    !definition.AllowedSensitiveMembers.Contains(destinationMemberName))
{
    findings.Add(new MappingPlanFinding(
        MappingPlanFindingSeverity.Error, // ERROR, NOT WARNING!
        "AFC004",
        destinationMemberName,
        $"Convention mapping for sensitive member '{destinationMemberName}' requires AllowSensitiveMember."));
}
```
At application startup, `ConventionMappingStartupValidator.StartAsync()` calls `ConventionMappingPlanBuilder.ThrowIfInvalid()`:
```csharp
public static void ThrowIfInvalid(MappingPlan plan, ConventionMappingOptions options)
{
    var blockingFindings = plan.Findings
        .Where(finding =>
            finding.Severity == MappingPlanFindingSeverity.Error ||
            (options.StrictMode && finding.Severity == MappingPlanFindingSeverity.Warning))
        .ToArray();

    if (blockingFindings.Length > 0)
        throw new InvalidOperationException($"Convention mapping plan is invalid: {details}");
}
```

> 🚨 **CRITICAL BEHAVIORAL BREAKING CHANGE (Unconditional Startup Crash via `AFC004`):**  
> In AstraFlow 1.13.0, unmapped properties or sensitive names only produced warnings that were safely ignored by setting `options.StrictMode = false` in `Core.Application/DependencyInjection.cs:204`.  
> In AstraFlow 2.0.0+, finding `AFC004` is classified with **`MappingPlanFindingSeverity.Error`**. As shown in `ThrowIfInvalid` above, any finding with `Severity == Error` **unconditionally throws `InvalidOperationException` on startup regardless of `StrictMode = false`!**  
> If any entity or DTO mapped via convention profiles contains property names matching the 19 sensitive patterns (e.g. `VerificationToken`, `DeviceToken`, `SessionToken`, `KeyId`, `PasswordHash`), the ASP.NET Core host will crash on boot.  
> **Mandatory Phase 2B Mitigation:**  
> During Phase 2B package installation, SCRIPE must configure:  
> ```csharp
> // In Core.Application/DependencyInjection.cs:
> services.AddAstraFlowConventionMapping(catalog =>
> {
>     // ...
> }, options =>
> {
>     options.StrictMode = false;
>     // CRITICAL: Disable AFC004 blocking startup crash until all convention profiles are audited
>     options.RequireExplicitSensitiveMemberAllow = false;
> });
> ```  
> Alternatively, profiles can explicitly authorize specific public fields via `.AllowSensitiveMember(m => m.DeviceToken)`.

> 🔒 **SECURITY INVARIANT:**  
> `AstraFlow.Security` ensures that across convention mapping, OpenTelemetry tracing, exception logging, and startup diagnostics, sensitive credentials and cryptographic keys are masked automatically.

---

### 1.6 Native OpenTelemetry & Diagnostics

#### Observability (`AstraFlow.OpenTelemetry`)
Built natively on .NET `System.Diagnostics.DiagnosticSource`:
- **`ActivitySource` ("AstraFlow"):** Emits spans for `astraflow.request`, `astraflow.request.void`, `astraflow.notification.publish`, `astraflow.mapping.validate`, and `astraflow.projection.validate`.
- **`Meter` ("AstraFlow"):** Emits `astraflow.request.duration` (histogram), `astraflow.request.failures` (counter), `astraflow.notification.duration` (histogram), `astraflow.notification.failures` (counter), and `astraflow.validation.findings` (counter).
- **Zero-Payload Guarantee:** Spans never record request payloads or entity arguments. Sensitive tag names are masked via `AstraFlow.Security`. Type names are omitted by default to avoid high-cardinality label explosion.

#### Diagnostics (`AstraFlow.Diagnostics`)
Provides in-memory, JSON, and Markdown summaries of all registered handlers, behaviors, mapping rules, and projections, classifying findings by severity (`Error`, `Warning`, `Info`) with dedicated codes (`AFD101`–`AFD301`, `AFP...`, `AFC...`).

---

### 1.7 Compile-Time Architectural Enforcement: `AstraFlow.Analyzers`

`AstraFlow.Analyzers` packages 11 Roslyn compiler diagnostics executed natively inside the C# Roslyn compiler during build (`dotnet build` / `scripe build backend`) and within IDEs (Visual Studio / JetBrains Rider):

> ℹ️ **TOOLING ARCHITECTURE DISTINCTION (Roslyn Analyzers vs. `scripe arch-check`):**  
> - **Roslyn Analyzers (`AFAN0101`–`AFAN0304`):** These are C# analyzers running inside the .NET compiler pipeline (`AstraFlow.Analyzers.dll`). They execute during `scripe build backend` (`dotnet build`) and emit compiler warnings/errors (`CS...`/`AFAN...`).  
> - **SCRIPE Architectural Boundary Scanner (`scripe arch-check`):** This is a custom Node.js / TypeScript scanner (`SCRIPE-Dev-Tools/scripe-cli/src/commands/arch-check-scanner.ts`) that enforces Clean Architecture rules (`BE-001` to `BE-035`) via AST and regex checks on monorepo files.  
> Roslyn analyzers and `arch-check` complement each other: Roslyn verifies C# type contracts, captive lifetimes, and handler registrations, while `arch-check` enforces physical project references, namespace boundaries, and sub-module isolation.

| Diagnostic ID | Category | Severity | Description |
|---|---|---|---|
| **`AFAN0101`** | Mediator | Error | Missing request handler for scanned concrete `IRequest` |
| **`AFAN0102`** | Mediator | Error | Duplicate request handlers registered for the same request contract |
| **`AFAN0103`** | Mediator | Error | Request implements multiple ambiguous response contracts |
| **`AFAN0104`** | Mediator | Error | Missing stream handler for scanned `IStreamRequest<T>` |
| **`AFAN0105`** | Mediator | Warning | Handler registered with captive Singleton lifetime |
| **`AFAN0201`** | Mapper | Warning | Undeclared mapping rule referenced in application code |
| **`AFAN0202`** | Mapper | Warning | Reverse convention mapping writing to sensitive fields |
| **`AFAN0301`** | Projection | Warning | Raw public ID Guid mapped directly in projection |
| **`AFAN0302`** | Projection | Error | `IMapper.Map` call inside a LINQ queryable expression |
| **`AFAN0303`** | Projection | Error | Custom non-translatable method invocation inside query projection |
| **`AFAN0304`** | Projection | Warning | Complex non-scalar closure capture inside projection lambda |
| **`AFM001`** | Generator | Error | Invalid syntax, record, or sensitive property in `[AstraGenerateMapping]` |

---

### 1.8 Testing Ecosystem Modernization: `AstraFlow.Testing`

`AstraFlow.Testing` provides framework-neutral test doubles that eliminate mocking framework friction:
- **`FakeMediator` / `FakeSender` / `FakePublisher`:** Records all dispatched requests and published notifications with full inspection capabilities.
- **`HandlerTestHarness<THandler, TRequest, TResponse>`:** Isolates handler execution with recorded dependencies.
- **Fluent Behavioral Assertions:** Provides clean assertions such as `mediator.Requests.SingleSent<CreateUserCommand>()`, `mediator.Requests.ShouldNotHaveSent<DeleteUserCommand>()`, and `mediator.Notifications.ShouldHavePublished<UserCreatedEvent>()`.

---

### 1.9 Enterprise Supply Chain Security (v2.2.0)

AstraFlow 2.2.0 adheres to modern software supply chain standards:
- **SPDX Software Bill of Materials (SBOM):** Packaged with every release.
- **Cryptographic Provenance:** Generated via GitHub Actions OIDC and Sigstore cosign/gitsign.
- **Keyless Signed Git Tags:** Tags are cryptographically verified using GitHub OIDC identities.
- **Deterministic Packaging:** Reproducible `.nupkg`/`.snupkg` compilation verified with `CI=true`.
- **Commit-Pinned SourceLink:** Every packaged `.pdb` file links directly to the immutable commit SHA on GitHub.
- **NuGet Signature Verification:** Automated CI release verification via `dotnet nuget verify --all`.

---

## Section 2: Current SCRIPE-Backend Footprint & Compatibility Analysis

#### 2.1 Solution Inventory & Dependency Topology

A comprehensive static audit of the `SCRIPE-Backend/` codebase revealed the following footprint:

```
SCRIPE-Backend Solution Footprint:
├── Total Projects in Solution: 58 .csproj files (SCRIPE-Backend.slnx)
├── Projects Referencing AstraFlow: 25 .csproj files
│   ├── Production Projects: 4
│   │   ├── src/Core/Core.Domain/Core.Domain.csproj:22 (AstraFlow.Contracts)
│   │   ├── src/Core/Core.Application/Core.Application.csproj:24-27 (Mapper.Conventions, Mediator, Mapper, Diagnostics)
│   │   ├── src/Host/API/API.csproj:34 (AstraFlow.Generators)
│   │   └── src/Modules/CRM/CRM.Application/CRM.Application.csproj:26-27 (Mediator, Mapper)
│   └── Test Projects: 21 (All referencing AstraFlow.Testing; TestCommon also references Contracts)
├── Non-AstraFlow Projects: 33 .csproj files (referencing over 60 third-party NuGet packages)
├── Global Package References: Directory.Build.props:12 (<PackageReference Include="Microsoft.Bcl.Memory" Version="10.0.14" />)
├── Central Package Management (CPM): DISABLED (Directory.Packages.props does not exist)
└── Transitive Inheritance: All 18 module Application projects inherit AstraFlow via Core.Application
```

All 25 projects specify `Version="1.13.0"` explicitly inside their `.csproj` files.

---

### 2.2 Pipeline Execution Chain & Security Sequence

The mediator pipeline in `SCRIPE-Backend/src/Core/Core.Application/DependencyInjection.cs:61-96` executes in a strictly enforced, security-critical sequence:

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Log as 1. LoggingBehavior
    participant Val as 2. ValidationBehavior
    participant Feat as 3. FeatureCheckBehavior
    participant FLS as 4. FieldRestrictionEnforcement
    participant Wh as 5. WebhookDispatchBehavior
    participant Cache as 6. Caching / Idempotency
    participant Handler as IRequestHandler

    Client->>Log: Send(IRequest)
    Note over Log: Correlates Activity.Current.Id
    Log->>Val: next()
    Note over Val: Resolves IdempotencyKey & Validates
    Val->>Feat: next()
    Note over Feat: Gates tenant Edition & Quota
    Feat->>FLS: next()
    Note over FLS: Rejects forbidden write fields
    FLS->>Wh: next()
    Wh->>Cache: next()
    Note over Cache: Checks Redis / IdempotencyContext
    Cache->>Handler: next()
    Handler-->>Cache: Result<T>
    Cache-->>Wh: Result<T>
    Note over Wh: Emits post-write webhooks
    Wh-->>FLS: Result<T>
    FLS-->>Feat: Result<T>
    Feat-->>Val: Result<T>
    Val-->>Log: Result<T>
    Log-->>Client: Result<T>
```

In addition to the 6 behaviors, the pipeline registers:
- Pre-Processors: `RequestTimingPreProcessor<>`, `IdempotencyPreProcessor<>`
- Post-Processors: `CacheWarmingPostProcessor<>`
- Exception Actions: `ExceptionMetricsAction<,,>`
- Exception Handlers: `DomainExceptionHandler<,,>`
- Stream Pipeline Behaviors: `StreamLoggingBehavior<,>`

---

### 2.3 Quantified Handler & Event Inventory

Static code analysis across `SCRIPE-Backend/src` confirmed an extensive CQRS footprint:

| Architectural Component | Count | Implementation / Inheritance Pattern |
|---|:---:|---|
| **Request Handlers** | **927** | `IRequestHandler<TRequest, TResponse>` across all 18 modules |
| **Stream Request Handlers** | **2** | `StreamAdminsQueryHandler`, `StreamAuditLogsQueryHandler` (`Identity.Application`) |
| **Notification / Event Handlers** | **28** | 24 `IDomainEventHandler<T>`, 4 direct `INotificationHandler<T>` |
| **CQRS Commands** | **565** | `ICommand` (`IRequest<Result>`), `ICommand<T>` (`IRequest<Result<T>>`) |
| **CQRS Queries** | **386** | `IQuery<T>` (`IRequest<TResponse>`) |
| **Stream Queries** | **2** | `IStreamQuery<T>` (`IStreamRequest<TResponse>`) |
| **Domain Events** | **70** | `IDomainEvent` (`INotification`) |

---

### 2.4 Object Mapping Footprint & Runtime Reflection Risks

The audit identified significant reliance on object mapping:
- **159 files** in `src/` reference `IMapper`.
- **120 calls** to `_mapper.Map(...)` in query handlers.
- **37 explicit mapping rules** implementing `IDeclaredObjectMappingRule`.
- **2 convention mapping profiles** (`IdentityConventionProfile`, `EntitlementsConventionProfile`).

#### The Startup Reflection Antipattern:
In `Core.Application/DependencyInjection.cs:154-184`, convention profiles are instantiated via a temporary service provider scope and reflection:
```csharp
#pragma warning disable ASP0000 // Startup-only, single-use temp scope
using var tempScope = services.BuildServiceProvider().CreateScope();
#pragma warning restore ASP0000
var codec = tempScope.ServiceProvider.GetService<IIdEncryptionService>();
```
The reflection code iterates over all `ConventionMappingProfile` subclasses, finds constructors accepting `IIdEncryptionService`, calls `ctor.Invoke([codec])`, and registers the profile into the catalog. Setting `options.StrictMode = false` suppresses warnings for audit fields and navigation properties that are intentionally omitted from DTOs.

> 🔍 **UPSTREAM REALITY & ARCHITECTURAL RESOLUTION (Convention Profiles & DI):**  
> Direct inspection of `AstraFlowConventionMapperRegistration.cs` in the authoritative upstream AstraFlow repository confirms that AstraFlow 2.2.0 **does not** provide an overload to resolve convention profiles directly from `IServiceProvider`. The catalog configuration `Action<ConventionMappingCatalog>` executes synchronously **before** the DI container is built.  
> Therefore, resolving the startup reflection smell in SCRIPE must **not** rely on a non-existent upstream DI profile hook. Instead, the architecturally sound solution is to:  
> 1. Refactor `IdentityConventionProfile` and `EntitlementsConventionProfile` to remove `IIdEncryptionService` from their constructors, restoring clean parameterless constructors.  
> 2. Implement an `IConventionValueResolver<TSource, TDestinationMember>` (e.g. `SecureIdEncryptResolver`) registered in `Core.Application/DependencyInjection.cs`.  
> 3. AstraFlow's `ConventionMapper` resolves `IConventionValueResolver` instances dynamically per request from `IServiceProvider`, completely eliminating the need for `BuildServiceProvider().CreateScope()` and `ctor.Invoke()` at startup!

---

### 2.5 Catalog of 9 Compatibility Risk Points & Mitigations

| # | Vulnerability / Risk Point | Affected Subsystems | Risk Level | Upstream 2.2.0 Reality & Mitigation Strategy |
|:---:|---|---|---|---|
| **V1** | **Source Generator Scoping & Placement** | `API.csproj`, module `*.Application.csproj` | **HIGH** | `AstraFlow.Generators` only exists in `API.csproj`. Using `[AstraGenerateMapping]` in Application modules triggers `CS8795` (missing implementation). Adding it globally triggers `CS0121` (ambiguous mediator registrations). **Mitigation:** Reference `AstraFlow.Generators` in mapping modules using `OutputItemType="Analyzer" ReferenceOutputAssembly="false"`. |
| **V2** | **Startup Reflection for Convention Profiles** | `Core.Application/DependencyInjection.cs:154-184` | **MEDIUM** | Upstream 2.2.0 configures catalogs synchronously before DI build. **Mitigation:** Remove `IIdEncryptionService` constructor injection from `IdentityConventionProfile` and use `IConventionValueResolver` resolved per request by `ConventionMapper`. |
| **V3** | **Decentralized Package Pinning & CPM `NU1008` Reality** | 25 AstraFlow projects, 33 other projects, `Directory.Build.props` | **CRITICAL** | Enabling CPM (`ManagePackageVersionsCentrally=true`) with only AstraFlow packages centralized triggers `NU1008` build failures across 33 projects and `Directory.Build.props:12`. **Mitigation:** Execute Option A (decoupled `.csproj` version bump or full solution CPM) or Option B (transitional `CentralPackageVersionOverrideEnabled=true`). |
| **V4** | **`Result<T>` Reflection in Behaviors** | `ValidationBehavior.cs:76`, `DomainExceptionHandler.cs:128` | **LOW** | Both behaviors construct `Result<T>.Failure` via reflection. This remains functional in 2.2.0, with an opportunity to optimize via static factory caching. |
| **V5** | **`AstraFlow.Testing` Harness Footprint** | `tests/TestCommon/AstraFlowTestExtensions.cs`, 21 test projects | **LOW** | `FakeSender`, `FakePublisher`, and `HandlerTestHarness` retain 100% backward compatibility in 2.2.0. Verified zero test compilation breakage. |
| **V6** | **Dual Notification Dispatch Pattern** | `IDomainEvent.cs`, `DomainEventNotification.cs`, `ScripeDomainEventPublisher.cs` | **LOW** | The dynamic instantiation of `DomainEventNotification<>` wrapper remains functional. 2.2.0 supports direct `INotification` dispatch. |
| **V7** | **Diagnostics Reporter API** | `AstraFlowStartupDiagnostics.cs`, `MiddlewarePipeline.cs:73-78` | **LOW** | `IAstraFlowDiagnosticsReporter`, `CreateReport()`, and `Summary` properties are identical in 2.2.0. Verified non-breaking. |
| **V8** | **Strict Mode & Sensitive Data Fatal Startup Crash (`AFC004`)** | `Core.Application/DependencyInjection.cs:204` | **CRITICAL** | `AstraFlow.Security` introduces 19 sensitive patterns. Matching convention properties produce finding `AFC004` (`Severity = Error`). `ThrowIfInvalid` unconditionally throws `InvalidOperationException` on startup regardless of `StrictMode = false`! **Mitigation:** Configure `options.RequireExplicitSensitiveMemberAllow = false;` in `AddAstraFlowConventionMapping` during Phase 2B. |
| **V9** | **CLI Generator Templates Coupling & Compilation** | `SCRIPE-Dev-Tools/scripe-cli/` | **HIGH** | Updating CLI templates to emit `[AstraGenerateMapping]` before backend dependencies are on 2.2.0 inverts prerequisites. Modifying CLI TypeScript without `npm run build` leaves binary uncompiled. **Mitigation:** Defer `new-mapper` generator update to Phase 2D; mandate `pnpm --filter scripe-cli build` and `test`. |

---

## Section 3: Maximum Value Utilization Strategy ("Using the Most of It")

To extract maximum architectural and operational value from AstraFlow 2.2.0, SCRIPE should implement 7 strategic pillars:

```mermaid
graph TD
    subgraph "7 Strategic Pillars for Maximum AstraFlow 2.2.0 Value"
        P1["Pillar 1: Zero-Allocation Mapping<br/>[AstraGenerateMapping] (11x speedup)"]
        P2["Pillar 2: Unified Sensitive Data Governance<br/>AstraFlow.Security (19 patterns)"]
        P3["Pillar 3: Compile-Time Architecture Gates<br/>AstraFlow.Analyzers (11 Roslyn rules)"]
        P4["Pillar 4: Native OpenTelemetry Observability<br/>ActivitySource & Meter Integration"]
        P5["Pillar 5: High-Throughput Stream Queries<br/>IStreamQuery & IStreamRequest"]
        P6["Pillar 6: Zero-Mock Unit Testing<br/>AstraFlow.Testing (FakeMediator)"]
        P7["Pillar 7: Central Package Management<br/>Directory.Packages.props"]
    end
```

---

### Pillar 1: Zero-Allocation CQRS Read Queries via `[AstraGenerateMapping]`

#### Current 1.13.0 Pattern (Runtime Reflection Mapping):
```csharp
// Current: Venue.Application/Queries/Courts/GetCourtsQueryHandler.cs
public async Task<Result<List<CourtDto>>> Handle(GetCourtsQuery request, CancellationToken cancellationToken)
{
    var courts = await _repository.ListAsync(new ActiveCourtsSpec(), cancellationToken);
    
    // Incurs 133.8 ns per entity and 264 bytes of heap allocation via runtime reflection
    var dtos = courts.Select(c => _mapper.Map<Court, CourtDto>(c)).ToList();
    
    return Result<List<CourtDto>>.Success(dtos);
}
```

#### Modernized 2.2.0 Pattern (Compile-Time Source Generated Mapping):
```csharp
// Modernized: Venue.Application/Mapping/CourtMaps.cs
using AstraFlow.Mapper;
using Scripe.Module.Venue.Domain.Entities;
using Scripe.Module.Venue.Application.DTOs;

namespace Scripe.Module.Venue.Application.Mapping;

public static partial class CourtMaps
{
    [AstraGenerateMapping]
    public static partial CourtDto ToDto(Court court);
}

// Modernized: Venue.Application/Queries/Courts/GetCourtsQueryHandler.cs
public async Task<Result<List<CourtDto>>> Handle(GetCourtsQuery request, CancellationToken cancellationToken)
{
    var courts = await _repository.ListAsync(new ActiveCourtsSpec(), cancellationToken);
    
    // Direct static method call: 11.9 ns execution, 32 bytes allocation, Native AOT trim-safe
    var dtos = courts.Select(CourtMaps.ToDto).ToList();
    
    return Result<List<CourtDto>>.Success(dtos);
}
```

---

### Pillar 2: Unified Sensitive Data Governance via `AstraFlow.Security`

#### Current 1.13.0 Pattern (Ad-Hoc Manual String Checks):
```csharp
// Current: Ad-hoc sanitization in logging or custom audit handlers
public static string SanitizeLogMessage(string key, string value)
{
    if (key.Contains("Password", StringComparison.OrdinalIgnoreCase) ||
        key.Contains("Token", StringComparison.OrdinalIgnoreCase) ||
        key.Contains("Secret", StringComparison.OrdinalIgnoreCase))
    {
        return "[REDACTED]";
    }
    return value;
}
```

#### Modernized 2.2.0 Pattern (Centralized Enterprise Policy):
```csharp
// Modernized: Using AstraFlow.Security in Core.Infrastructure/Logging/SanitizingLogger.cs
using AstraFlow.Security;

public class SanitizingLogEnricher
{
    private static readonly AstraFlowSensitiveDataPolicy _policy = new();
    private static readonly AstraFlowRedactionPolicy _redactor = new();

    public void Enrich(LogEvent logEvent)
    {
        foreach (var property in logEvent.Properties)
        {
            if (_policy.IsSensitiveName(property.Key))
            {
                logEvent.AddOrUpdateProperty("Sanitized_" + property.Key, _redactor.RedactValue(property.Key, property.Value.ToString()));
            }
        }
    }
}
```

---

### Pillar 3: Compile-Time Architectural Enforcement via `AstraFlow.Analyzers`

By adding `AstraFlow.Analyzers` as a build-time analyzer (`PrivateAssets="all"`), the compiler halts builds if architectural invariants are broken:

```xml
<!-- In SCRIPE-Backend/Directory.Build.props -->
<ItemGroup>
  <PackageReference Include="AstraFlow.Analyzers" Version="2.2.0" PrivateAssets="all" />
</ItemGroup>
```

#### Sample Compile-Time Error Output in Visual Studio / CLI:
```text
Error AFAN0101: Request 'CreateCourtCommand' has no registered request handler in assembly 'Venue.Application'.
Error AFAN0102: Duplicate handlers found for request 'GetCourtByIdQuery': 'GetCourtByIdQueryHandler' and 'CachedGetCourtByIdQueryHandler'.
Error AFAN0302: Method call '_mapper.Map' inside LINQ expression tree 'ctx.Courts.Select(c => _mapper.Map(c))' cannot be translated to SQL. Use projection rules or [AstraGenerateMapping].
Error AFM001: Generated mapping 'UserMaps.ToDto' attempts to copy sensitive property 'PasswordHash'. Sensitive properties must be mapped explicitly after authorization.
```

---

### Pillar 4: Native OpenTelemetry Observability via `AstraFlow.OpenTelemetry`

#### Modernized 2.2.0 Integration (`src/Host/API/Extensions/CoreServiceRegistration.cs`):
```csharp
using AstraFlow.OpenTelemetry;

public static IServiceCollection AddScripeObservability(this IServiceCollection services, IConfiguration config)
{
    services.AddOpenTelemetry()
        .WithTracing(tracing =>
        {
            tracing.AddSource(AstraFlowTelemetryNames.ActivitySourceName) // "AstraFlow"
                   .AddAspNetCoreInstrumentation()
                   .AddEntityFrameworkCoreInstrumentation();
        })
        .WithMetrics(metrics =>
        {
            metrics.AddMeter(AstraFlowTelemetryNames.MeterName) // "AstraFlow"
                   .AddAspNetCoreInstrumentation();
        });

    services.AddAstraFlowOpenTelemetry(options =>
    {
        options.Enabled = true;
        options.IncludeOperationTypeNames = false; // Protects against high-cardinality label explosion
    });

    return services;
}
```

---

### Pillar 5: High-Throughput Stream Queries via `IStreamQuery<T>`

#### Modernized Streaming Pattern for Large Dataset Exports:
```csharp
// In Modules/Identity/Identity.Application/Queries/Audit/StreamAuditLogsQuery.cs
public sealed record StreamAuditLogsQuery(Guid TenantId, DateTime FromUtc, DateTime ToUtc) 
    : IStreamQuery<AuditLogListResponse>;

public sealed class StreamAuditLogsQueryHandler : IStreamRequestHandler<StreamAuditLogsQuery, AuditLogListResponse>
{
    private readonly IdentityDbContext _dbContext;

    public StreamAuditLogsQueryHandler(IdentityDbContext dbContext) => _dbContext = dbContext;

    public async IAsyncEnumerable<AuditLogListResponse> Handle(
        StreamAuditLogsQuery request, 
        [EnumeratorCancellation] CancellationToken cancellationToken)
    {
        var logs = _dbContext.AuditLogs
            .AsNoTracking()
            .Where(a => a.TenantId == request.TenantId && a.CreatedAt >= request.FromUtc && a.CreatedAt <= request.ToUtc)
            .OrderByDescending(a => a.CreatedAt)
            .AsAsyncEnumerable();

        await foreach (var log in logs.WithCancellation(cancellationToken))
        {
            yield return AuditLogMaps.ToResponse(log);
        }
    }
}
```

---

### Pillar 6: Automated Unit Test Modernization via `AstraFlow.Testing`

#### Current 1.13.0 Pattern (Mocking Framework Setup):
```csharp
// Current: tests/Venue.Application.Tests/CourtCommandHandlerTests.cs
var mediatorMock = new Mock<IMediator>();
mediatorMock.Setup(m => m.Send(It.IsAny<CreateCourtCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(Result<Guid>.Success(courtId));
```

#### Modernized 2.2.0 Pattern (`FakeMediator` Fluent Assertions):
```csharp
// Modernized: Using AstraFlow.Testing in tests/Venue.Application.Tests/CourtCommandHandlerTests.cs
using AstraFlow.Testing;

[Fact]
public async Task CreateCourt_DispatchesCommand_AndPublishesNotification()
{
    var fake = new FakeMediator();
    fake.RegisterResponse<CreateCourtCommand, Result<Guid>>(Result<Guid>.Success(Guid.NewGuid()));

    var controller = new CourtsController(fake);
    var actionResult = await controller.CreateCourt(new CreateCourtRequest("Center Court", 100m));

    // Fluent recorded assertions without mock verification syntax
    fake.Requests.SingleSent<CreateCourtCommand>();
    fake.Notifications.ShouldHavePublished<CourtCreatedEvent>();
}
```

---

### Pillar 7: Central Package Management (CPM) Adoption & The `NU1008` Reality

#### The NuGet CPM Architecture & `NU1008` Hazard:
In .NET 10 MSBuild and NuGet 6.2+, Central Package Management operates globally across all projects located beneath `Directory.Packages.props`:
1. When `<ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>` is enabled, **any `PackageReference` in any project containing an explicit `Version` attribute will immediately fail package restore and compilation with error `NU1008`**:
   ```text
   error NU1008: The PackageReference items cannot contain the Version attribute when Central Package Management is enabled: [PackageName].
   ```
2. In `SCRIPE-Backend`, there are **58 `.csproj` projects**, referencing over 60 distinct third-party packages (`Microsoft.EntityFrameworkCore`, `Serilog`, `Hangfire`, `MassTransit`, `Oracle.EntityFrameworkCore`, `Npgsql`, etc.).
3. Only 25 `.csproj` projects reference AstraFlow. If `Directory.Packages.props` is created containing only the 11 AstraFlow packages while removing versions from only 25 projects, the remaining 33 projects will instantly trigger dozens of `NU1008` build failures.
4. Furthermore, `SCRIPE-Backend/Directory.Build.props:12` explicitly defines:
   ```xml
   <PackageReference Include="Microsoft.Bcl.Memory" Version="10.0.14" />
   ```
   Under CPM, this global package reference will cause `NU1008` in all 58 projects unless centralized. Similarly, adding `<PackageReference Include="AstraFlow.Analyzers" Version="2.2.0" />` to `Directory.Build.props` would trigger `NU1008`.

#### The Two Viable Architectural Paths:

##### Path A (Recommended — Safe Decoupled Upgrade OR Solution-Wide CPM):
- **Path A1 (Decoupled Package Upgrade):** Keep CPM adoption decoupled from the AstraFlow 2.2.0 upgrade. Update the 25 `.csproj` files directly to `Version="2.2.0"`. Schedule solution-wide CPM adoption as an independent infrastructure milestone where all 60+ third-party dependencies across all 58 projects are inventoried and centralized in one cohesive pull request.
- **Path A2 (Full Platform CPM Adoption):** If the team elects to enable CPM during Phase 2B, all 60+ packages across all 58 projects must be defined in `Directory.Packages.props` simultaneously. Remove `Version="10.0.14"` from `Directory.Build.props:12`, define `Microsoft.Bcl.Memory` in `Directory.Packages.props`, and reference analyzers without local `Version` attributes.

##### Path B (Incremental / Transitional CPM with Version Overrides):
If AstraFlow packages are to be centralized immediately while deferring the remaining 60+ packages, `Directory.Packages.props` must enable `<CentralPackageVersionOverrideEnabled>true</CentralPackageVersionOverrideEnabled>`:

```xml
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
    <!-- CRITICAL: Allows non-AstraFlow packages to retain local Version attributes during transition -->
    <CentralPackageVersionOverrideEnabled>true</CentralPackageVersionOverrideEnabled>
    <CentralPackageTransitivePinningEnabled>true</CentralPackageTransitivePinningEnabled>
  </PropertyGroup>

  <ItemGroup>
    <!-- Global Shared Dependencies (Required to prevent Directory.Build.props NU1008) -->
    <PackageVersion Include="Microsoft.Bcl.Memory" Version="10.0.14" />

    <!-- AstraFlow 2.2.0 Ecosystem -->
    <PackageVersion Include="AstraFlow.Contracts" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Mediator" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Mapper" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Mapper.Conventions" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Mapper.EntityFrameworkCore" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Diagnostics" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Security" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Testing" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Analyzers" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.Generators" Version="2.2.0" />
    <PackageVersion Include="AstraFlow.OpenTelemetry" Version="2.2.0" />
  </ItemGroup>
</Project>
```
Under Path B, `Directory.Build.props:12` must be updated to omit the `Version` attribute:
```xml
<PackageReference Include="Microsoft.Bcl.Memory" />
<PackageReference Include="AstraFlow.Analyzers" PrivateAssets="all" />
```

---

## Section 4: Repository Governance, Rules, Skills & Docs Updates Required

To ensure consistency across human engineers, AI agents, CLI tools, and documentation, the following updates must be executed during Phase 2:

```
┌────────────────────────────────────────────────────────────────────────┐
│             COORDINATED REPOSITORY MODERNIZATION REPAIR MAP            │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Repository Constitution (AGENTS.md)                                 │
│    - Expand Invariant 4.1 #3 to encompass AstraFlow mapping & security │
│                                                                        │
│ 2. Scoped Architecture Rules (.agents/rules/)                          │
│    - backend-architecture.md: document [AstraGenerateMapping]         │
│    - security-and-infrastructure.md: fix pipeline sequence; add OTel  │
│    - cli-tools.md: purge legacy "AutoMapper" reference                 │
│                                                                        │
│ 3. Agent Skills Suite (.agents/skills/)                                │
│    - scripe-backend: fix ICommand<Result<T>> double-result bug        │
│    - scripe-codegen: remove AutoMapper reference                       │
│    - scripe-quality: integrate AFAN0101-AFAN0304 into arch-check       │
│                                                                        │
│ 4. Developer CLI Toolchain (SCRIPE-Dev-Tools/scripe-cli)               │
│    - new-event: emit "using AstraFlow.Contracts;" in Domain events     │
│    - new-mapper: emit [AstraGenerateMapping] partial methods           │
│    - arch-check-scanner.ts: add BE-036 (no reflection) & BE-037        │
│                                                                        │
│ 5. Documentation Portal (SCRIPE-Docs-Portal)                           │
│    - Clean up "AstraFlow mediator Pipeline" search-and-replace defect  │
│    - Fix PipelineSimulator.tsx comment acknowledging real package      │
│    - Update CQRS, pipeline, and observability guides                   │
└────────────────────────────────────────────────────────────────────────┘
```

### 4.1 Repository Constitution (`AGENTS.md`)
- **Location:** `f:\Projects\SCRIPE\AGENTS.md:88`
- **Current Invariant:**  
  `3. CQRS via AstraFlow: State changes are Commands; data retrievals are Queries. Cross-module data synchronization uses domain events via the Outbox pattern.`
- **Modernized Invariant:**  
  `3. Application Flow & CQRS via AstraFlow: State changes are Commands; data retrievals are Queries. Cross-module data synchronization uses domain events via the Outbox pattern. Object mapping strictly utilizes compile-time source generated mappings ([AstraGenerateMapping]) or convention profiles with sensitive-field governance via AstraFlow.Security.`

---

### 4.2 Scoped Rules Updates (`.agents/rules/`)

1. **`backend-architecture.md`:**
   - Differentiate explicit mapping rules (`IDeclaredObjectMappingRule`) from convention mapping profiles (`ConventionMappingProfile`).
   - Mandate `[AstraGenerateMapping]` static partial methods for new CRUD feature response DTO mappings.
2. **`security-and-infrastructure.md`:**
   - Correct the documented pipeline sequence to match actual code: `LoggingBehavior` (1) → `ValidationBehavior` (2) → `FeatureCheckBehavior` (3) → `FieldRestrictionEnforcementBehavior` (4) → `WebhookDispatchBehavior` (5) → `CachingBehavior` (6).
   - Document `AstraFlow.Security` as the authoritative sensitive-name classifier and redactor.
3. **`cli-tools.md:62`:**
   - Replace the legacy reference `"AutoMapper / manual static mapping profile"` with:  
     `| new-mapper | scripe new-mapper <Mod> <Entity> [--generated|--convention] | Compile-time generated or convention AstraFlow mapping rule |`

---

### 4.3 Agent Skills Modernization (`.agents/skills/`)

1. **`scripe-backend/references/handler-patterns.md:16`:**
   - **Fix Syntax Bug:** In `SCRIPE-Backend/src/Core/Core.Application/Abstractions/ICommand.cs:22`, `ICommand<TResult>` already wraps `TResult` in `Result<TResult>`.  
   - Update:
     ```csharp
     // BROKEN (Creates double Result<Result<CourtResponse>>):
     public record CreateCourtCommand(...) : ICommand<Result<CourtResponse>>;
     
     // FIXED:
     public record CreateCourtCommand(...) : ICommand<CourtResponse>;
     ```
   - Update handler samples to demonstrate `CourtMaps.ToDto(court)` generated mapping and `IIdempotentCommand` key resolution.
2. **`scripe-codegen/SKILL.md:31`:**
   - Remove legacy `# AutoMapper / Static Mapping Profiles` comment.
3. **`scripe-quality/references/arch-rules-catalog.md`:**
   - Formally catalog `AFAN0101`–`AFAN0304` as recognized compiler-level Roslyn rules verified during `scripe build backend` (`dotnet build`), while adding TypeScript static analysis rules `BE-036` (no runtime reflection in mapping) and `BE-037` (sensitive property governance) for execution by `scripe arch-check` (`arch-check-scanner.ts`).

---

### 4.4 Developer CLI Toolchain (`SCRIPE-Dev-Tools/scripe-cli`)

1. **`new-event` (`src/commands/codegen.ts:26`):**
   - Domain events currently emit `using AstraFlow.Mediator;`. Domain projects only reference `AstraFlow.Contracts`.
   - Update generator in Phase 2A to emit `using AstraFlow.Contracts;`.
2. **`new-mapper` (`src/commands/codegen-extended.ts:104-177`):**
   - **Prerequisite Ordering Note:** This CLI generator update must be executed in **Phase 2D** (after backend packages are upgraded to 2.2.0 in Phase 2B). Emitting `[AstraGenerateMapping]` prior to Phase 2B causes compilation failures (`CS0246`) during feature generation.
   - Support both mapping paradigms via CLI flags:
     * `--generated` (Default for flat DTOs): Emits `[AstraGenerateMapping]` partial methods.
     * `--convention` (For complex DTOs, positional records, or encrypted IDs): Emits `ConventionMappingProfile` or explicit mapping rules.
     ```csharp
     using AstraFlow.Mapper;
     using ${module}.Domain.Entities;
     using ${module}.Application.DTOs.${entity};

     namespace ${module}.Application.Mapping;

     public static partial class ${entity}Mapper
     {
         [AstraGenerateMapping]
         public static partial ${entity}Response ToResponse(${entity} entity);

         [AstraGenerateMapping]
         public static partial ${entity}ListResponse ToListResponse(${entity} entity);
     }
     ```
   - **Required Generator Scoping:** When scaffolding generated mappings in an Application project, ensure the project references `AstraFlow.Generators` as an analyzer:
     ```xml
     <PackageReference Include="AstraFlow.Generators" Version="2.2.0" OutputItemType="Analyzer" ReferenceOutputAssembly="false" />
     ```
3. **`arch-check-scanner.ts` Rules:**
   - Add rule `BE-036`: Forbid runtime reflection (`GetConstructors()`, `GetProperty()`, `ctor.Invoke()`) in `Application/Mapping/`.
   - Add rule `BE-037`: Enforce sensitive property masking on public DTOs.
4. **Mandatory CLI Compilation & Unit Tests:**
   - Whenever TypeScript files in `SCRIPE-Dev-Tools/scripe-cli/src/` are modified, the CLI must be recompiled to update `./dist/bin/scripe.js`:
     ```bash
     pnpm --filter scripe-cli build
     pnpm --filter scripe-cli test
     ```

---

### 4.5 Documentation Portal (`SCRIPE-Docs-Portal`) Refresh

1. **Casing Anomaly Cleanup:**
   - Across 15+ documentation files (`cqrs-pipeline.ts`, `cqrs.ts`, `domain-events.ts`, `observability.ts`), replace the search-and-replace artifact `"AstraFlow mediator Pipeline"` with `"AstraFlow Pipeline"`.
2. **`PipelineSimulator.tsx:13`:**
   - Replace the obsolete comment claiming AstraFlow is fictional with an accurate description of AstraFlow as the real open-source CQRS framework powering SCRIPE.
3. **Guides & Tutorials:**
   - Add architectural documentation for `[AstraGenerateMapping]` in `cqrs.ts`.
   - Update `observability.ts` to document `AstraFlow.OpenTelemetry` and `ActivitySource` tracing.
   - Run `scripe validate-locales --docs` to verify multi-lingual parity across EN, AR, ZH, FR, ES, DE, RU.

---

## Section 5: Phase 2 Step-by-Step Migration Roadmap

The migration from AstraFlow 1.13.0 to 2.2.0 is organized into five disciplined, sequentially gated sub-phases:

```mermaid
flowchart TD
    Phase2A["Phase 2A: Governance & Rules Alignment<br/>AGENTS.md, Rules, Skills, Docs"] --> GateA{Gate A: arch-check & lint}
    GateA -- Pass --> Phase2B["Phase 2B: Package Upgrade & Foundation<br/>Upgrade 2.2.0, AFC004 Defense, slnx build"]
    GateB{Gate B: build backend}
    Phase2B --> GateB
    GateB -- Pass --> Phase2C["Phase 2C: Core Pipeline & CLI Modernization<br/>Sequential events, IConventionValueResolver, OTel, CLI build"]
    GateC{Gate C: test backend}
    Phase2C --> GateC
    GateC -- Pass --> Phase2D["Phase 2D: High-Value Feature Adoption<br/>[AstraGenerateMapping] on flat DTOs, Analyzers"]
    GateD{Gate D: FULL test backend & arch-check}
    Phase2D --> GateD
    GateD -- Pass --> Phase2E["Phase 2E: Docs Portal Refresh & Final Hardening<br/>Casing cleanup & Universal Check"]
    Phase2E --> FinalGate{Final Gate: Universal check}
    FinalGate -- Pass --> Complete([Upgrade Complete])
```

---

### Phase 2A: Governance, Rules & Architecture Alignment
*Objective: Align repository rules, documentation, and agent skills before modifying codebase package references.*
1. **Update Repository Constitution (`AGENTS.md`):** Expand Invariant 4.1 #3 to encompass AstraFlow compile-time generated mapping and `AstraFlow.Security` governance.
2. **Fix Handler Pattern Syntax Bug:** In `.agents/skills/scripe-backend/references/handler-patterns.md:16`, update `ICommand<Result<CourtResponse>>` to `ICommand<CourtResponse>`.
3. **Update Scoped Rules:** Refresh `.agents/rules/backend-architecture.md`, `.agents/rules/security-and-infrastructure.md`, and `.agents/rules/cli-tools.md`.
4. **Fix Domain Event Template:** In `SCRIPE-Dev-Tools/scripe-cli/src/commands/codegen.ts:26`, change emitted import from `using AstraFlow.Mediator;` to `using AstraFlow.Contracts;`.
5. **Verification Gate A:**
   ```bash
   scripe lint
   scripe arch-check
   ```
   *Gate Condition: Linting passes and TypeScript architectural boundary scanner reports 0 violations. (Backend compilation is unaffected).*

---

### Phase 2B: Package Upgrade & Security Policy Foundation
*Objective: Upgrade all AstraFlow package references to 2.2.0, establish Central Package Management or direct pinning, and apply the critical AFC004 startup crash defense.*

1. **Package Version Migration (Choose Path A or Path B):**
   - **Path A1 (Recommended Decoupled Upgrade):** Update explicit `Version="1.13.0"` attributes to `Version="2.2.0"` directly across all 25 `.csproj` files (`Core.Domain`, `Core.Application`, `API`, `CRM.Application`, and all 21 test projects). Defer full CPM to a dedicated milestone.
   - **Path A2 (Full Solution CPM):** Create `Directory.Packages.props` containing all 60+ third-party dependencies across all 58 projects, remove `Version` from `Directory.Build.props:12` (`Microsoft.Bcl.Memory`), and strip `Version` attributes from all projects.
   - **Path B (Transitional CPM with Override):** Create `Directory.Packages.props` with `<ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>` and `<CentralPackageVersionOverrideEnabled>true</CentralPackageVersionOverrideEnabled>`. Define `Microsoft.Bcl.Memory` (`10.0.14`) and all 11 AstraFlow packages. Update `Directory.Build.props:12` to omit the `Version` attribute.
2. **Add Roslyn Analyzers:** Add `<PackageReference Include="AstraFlow.Analyzers" PrivateAssets="all" />` to `SCRIPE-Backend/Directory.Build.props`.
3. **CRITICAL FIX — Prevent Fatal Startup Crash (`AFC004`):**  
   In `SCRIPE-Backend/src/Core/Core.Application/DependencyInjection.cs`, configure:
   ```csharp
   services.AddAstraFlowConventionMapping(catalog =>
   {
       // ...
   }, options =>
   {
       options.StrictMode = false;
       // MANDATORY DEFENSE: Disable AFC004 blocking startup crash
       options.RequireExplicitSensitiveMemberAllow = false;
   });
   ```
4. **Clean Solution Restore & Build:**
   Target the modern .NET 10 solution file `SCRIPE-Backend.slnx`:
   ```bash
   dotnet restore SCRIPE-Backend/SCRIPE-Backend.slnx
   ```
5. **Verification Gate B:**
   ```bash
   scripe build backend
   ```
   *Success Condition: 0 compilation errors across all 58 projects.*

---

### Phase 2C: Core Pipeline Refactoring, Observability & CLI Tooling Modernization
*Objective: Eliminate startup reflection smells, fix the DbContext concurrency hazard, wire OpenTelemetry, and recompile CLI generators.*

1. **Install Observability & Security Packages:** Add `AstraFlow.Security` and `AstraFlow.OpenTelemetry` (v2.2.0) to `Core.Application` and `API`.
2. **Retire Startup Reflection Smell via `IConventionValueResolver`:**
   - Remove `IIdEncryptionService` constructor injection from `IdentityConventionProfile` and `EntitlementsConventionProfile`.
   - Implement `SecureIdEncryptResolver : IConventionValueResolver<Guid, string>` and register it in `Core.Application/DependencyInjection.cs`.
   - Remove the `BuildServiceProvider().CreateScope()` reflection block from `DependencyInjection.cs:154-184`.
3. **Eliminate EF Core DbContext Concurrency Hazard:**
   - In `Core.Application/DependencyInjection.cs:104`, change notification publish strategy:
     ```csharp
     opts.PublishStrategy = NotificationPublishStrategy.Sequential; // Eliminates DbContext concurrency race
     opts.FailurePolicy = NotificationFailurePolicy.Continue;
     ```
4. **Wire Native OpenTelemetry:**
   - In `src/Host/API/Extensions/CoreServiceRegistration.cs`, add `AddAstraFlowOpenTelemetry` to register `ActivitySource` ("AstraFlow") and `Meter` ("AstraFlow") with tracing and metrics.
5. **Update and Recompile Developer CLI:**
   - Update `newMapperCommand` in `SCRIPE-Dev-Tools/scripe-cli/src/commands/codegen-extended.ts` to support `--generated` and `--convention` flags.
   - Recompile CLI and run tests:
     ```bash
     pnpm --filter scripe-cli build
     pnpm --filter scripe-cli test
     ```
6. **Verification Gate C:**
   ```bash
   scripe test backend
   scripe arch-check
   ```
   *Success Condition: All unit, pipeline, and integration tests pass with 0 failures.*

---

### Phase 2D: High-Value Feature Adoption (`[AstraGenerateMapping]` Pilot & Analyzers)
*Objective: Accelerate high-volume read queries using Roslyn source generated mappings on flat DTOs while enforcing compile-time analyzer rules.*

1. **Scoped Generator Configuration:**
   In `Venue.Application.csproj` and `Identity.Application.csproj`, reference `AstraFlow.Generators` as an analyzer:
   ```xml
   <PackageReference Include="AstraFlow.Generators" Version="2.2.0" 
                     OutputItemType="Analyzer" 
                     ReferenceOutputAssembly="false" />
   ```
2. **Pilot Generated Mapping on Flat DTOs:**
   - Declare `CourtMaps.ToDto` in `Venue.Application/Mapping/CourtMaps.cs` targeting flat `CourtDto` (standard class with parameterless constructor and `{ get; set; }`).
   - Declare `UserMaps.ToDto` in `Identity.Application/Users/Maps/UserMaps.cs` targeting flat `UserDto`.
   - Update `GetCourtsQueryHandler.cs` to call `CourtMaps.ToDto` on materialized in-memory query results.
3. **Verify Roslyn Diagnostics:**
   - Test `AFM001` compile-time error by attempting to map a property named `PasswordHash`.
   - Test `AFAN0302` compile-time error by attempting to pass mapping methods inside `IQueryable.Select()`.
4. **Verification Gate D (MANDATORY FULL TEST SUITE):**  
   > ⚠️ **CRITICAL QUALITY DIRECTIVE:**  
   > `scripe check --quick` MUST NOT be used for Gate D. Inspection of `check.ts:71` proves that `--quick` explicitly bypasses all backend unit and integration test suites!  
   > Because adopting generated mappings is a behavioral change across query read paths, Gate D strictly mandates full test execution:
   ```bash
   scripe test backend
   scripe arch-check
   ```
   *Success Condition: 100% of unit and integration tests pass; 0 arch-check errors.*

---

### Phase 2E: Documentation Portal Refresh & Universal Hardening
*Objective: Clean up documentation portal text, update architecture guides, and execute the universal verification gate.*

1. **Docs Portal Text Cleanup:** Perform search-and-replace across `SCRIPE-Docs-Portal/src/data/content/` to eliminate `"AstraFlow mediator Pipeline"` search-and-replace artifacts.
2. **Update Simulator Comment:** Update `PipelineSimulator.tsx:13` to accurately acknowledge AstraFlow as the production open-source framework powering SCRIPE.
3. **Synchronize Architecture Documentation:** Update `cqrs.ts`, `observability.ts`, and `cqrs-pipeline.ts` with `[AstraGenerateMapping]` and `AstraFlow.OpenTelemetry` chapters.
4. **Verify Locale Parity:**
   ```bash
   scripe validate-locales --docs
   ```
5. **Final Universal Gate:**
   ```bash
   scripe check
   ```
   *Success Condition: Monorepo linting, formatting, backend compilation, frontend compilation, docs compilation, and test suites pass with 0 errors.*

---

### Rollback & Contingency Plan (3-Tier Modular Strategy)

Because AstraFlow 2.2.0 is 100% backward compatible at the API signature level, issues can be resolved modularly without reverting the entire platform:

#### Tier 1: Granular Feature Rollback (`[AstraGenerateMapping]`)
If an issue arises in a specific module's generated mapping (e.g. `CourtMaps.ToDto`):
1. Revert `CourtMaps.cs` and `GetCourtsQueryHandler.cs` to use runtime `_mapper.Map<Court, CourtDto>(c)`.
2. The rest of the solution remains on AstraFlow 2.2.0. No package version rollback is necessary.
3. Verify compilation: `scripe build backend`.

#### Tier 2: Observability Deactivation (`AstraFlow.OpenTelemetry`)
If OpenTelemetry tracing or metrics introduce telemetry collector overhead or label cardinality issues:
1. In `src/Host/API/Extensions/CoreServiceRegistration.cs`, toggle `options.Enabled = false` in `AddAstraFlowOpenTelemetry`.
2. Tracing and metrics are immediately deactivated without touching CQRS pipelines or package references.

#### Tier 3: Complete Package Reversion (Emergency Fallback)
If an unforeseen, critical defect requires returning the platform to AstraFlow 1.13.0:
1. **Revert Package References:** Change `Version="2.2.0"` back to `Version="1.13.0"` in the 25 `.csproj` files (or `Directory.Packages.props`).
2. **Remove Analyzer References:** Remove `AstraFlow.Analyzers` from `Directory.Build.props`.
3. **CRITICAL CACHE INVALIDATION (Purge Roslyn Generator Cache):**  
   Because `Directory.Build.props:6` enables `<EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>`, Roslyn source generators emit files to `obj/Debug/net10.0/generated/`. Failure to purge `obj/` directories will cause duplicate symbol declaration errors (`CS0102`).  
   Run a deep clean to purge all cached artifacts:
   ```bash
   scripe clean --deep
   ```
   *(Or run `dotnet clean SCRIPE-Backend/SCRIPE-Backend.slnx` and recursively remove `bin` and `obj` directories).*
4. **Restore & Recompile:**
   ```bash
   dotnet restore SCRIPE-Backend/SCRIPE-Backend.slnx
   scripe build backend
   scripe test backend
   ```

---

## Appendix: Authoritative Upstream Verification Data

### NuGet v3 API Endpoints & Verification Timestamps
Queried on `2026-11-08T13:40:00Z` against `https://api.nuget.org/v3/registration5-semver1/{package_id}/index.json`:

```text
Package ID                           Version    Publication Time (UTC)
-----------------------------------  ---------  -------------------------
AstraFlow                            2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Contracts                  2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Mediator                   2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Mapper                     2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Mapper.Conventions         2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Mapper.EntityFrameworkCore 2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Diagnostics                2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Security                   2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Testing                    2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Analyzers                  2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Generators                 2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.Cli                        2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.AspNetCore                 2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.FluentValidation           2.2.0      2026-11-08T10:42:29.813Z
AstraFlow.OpenTelemetry              2.2.0      2026-11-08T10:42:29.813Z
```

### Git Commit & Tag Proof
- **Repository:** `https://github.com/seifmoustafa/AstraFlow.git`
- **Release Tag:** `v2.2.0`
- **Commit SHA:** `b268e52555c6cd72d90eebf4e5326382499aa532`
- **Verification Command:**
  ```bash
  git ls-remote --tags https://github.com/seifmoustafa/AstraFlow.git | grep "v2.2.0"
  # Output: b268e52555c6cd72d90eebf4e5326382499aa532 refs/tags/v2.2.0
  ```

---
*End of Authoritative Architecture Analysis — SCRIPE Engineering Architecture Office.*
