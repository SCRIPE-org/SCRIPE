# AstraFlow 2.2.1 Master Ecosystem Evolution & Unified Patch Report
**Proprietary High-Performance .NET 10 Framework Architecture & Toolchain Specification**  
**Document Reference:** `AF-REV-2026-11-09-V2.2.1`  
**Target Milestone:** AstraFlow 2.2.1 Framework & CLI Release  
**Author:** SCRIPE Core Architecture & Developer Tools Team  

---

```
  ========================================================================================
     ASTRAFLOW 2.2.1: TOTAL ECOSYSTEM LOCK • RELATIONAL GRAPH • CANVAS INTELLIGENCE
  ========================================================================================
   From flat text-based CQRS analyzer to the world's first architectural intelligence
   framework with native 2D Bento flows, 5-stage pipelines, and zero-allocation mappings.
  ========================================================================================
```

---

## 1. Executive Summary & Ecosystem Audit

AstraFlow is our flagship, proprietary high-performance .NET 10 application framework. In SCRIPE, the mediator core is already running on **AstraFlow 2.2.0** across **84 projects** with 0 hardcoded versions, powering **962 request handlers**, **18 event handlers**, and **2 stream handlers**.

During extensive load testing, visual studio integration, and real-browser stress tests, we executed a forensic deep-dive into the entire 15-package family and CLI toolchain.

### 1.1 State of the 15-Package Family in Production
| Package | Pinned Version | Active in Solution | Status & Gap Analysis |
|---|---|---|---|
| `AstraFlow.Contracts` | `2.2.0` | **Yes** (84 projects) | Clean, zero external dependencies in Domain. Pure interfaces (`ICommand`, `IQuery`, `INotification`, `Result<T>`). |
| `AstraFlow.Mediator` | `2.2.0` | **Yes** (84 projects) | High-throughput in-memory CQRS mediator. Handles 962 request handlers with zero runtime exceptions. |
| `AstraFlow.Generators` | `2.2.0` | **Partial** (2 modules) | Pilot in Venue (`CourtMaps`) and Identity (`UserMaps`). 37 mappers blocked by collection projection limitations. |
| `AstraFlow.Mapper` | `2.2.0` | **Yes** (9 modules) | Core convention profile resolver. Reliable but incurs reflection overhead. |
| `AstraFlow.Mapper.Conventions` | `2.2.0` | **Yes** (3 modules) | Handles complex ID masking. |
| `AstraFlow.OpenTelemetry` | `2.2.0` | **Yes** (Host & Core) | Distributed tracing tags and activity sources wired cleanly. |
| `AstraFlow.Diagnostics` | `2.2.0` | **Yes** (Host) | In-process execution metrics and duration counters active. |
| `AstraFlow.Analyzers` | `2.2.0` | **Yes** (Solution) | Roslyn analyzer active. Fast build diagnostics. |
| `AstraFlow.Testing` | `2.2.0` | **Yes** (21 test suites) | Test doubles and mediator fakes active. |
| `AstraFlow.Cli` | `2.2.0` | **Yes** (Global tool) | Operational. Graph topology and serialization bugs identified below. |
| `AstraFlow.Security` | `2.2.0` | **Unused** (0 projects) | Field-level security and sensitive data redaction not yet wired into DTO pipelines. |
| `AstraFlow.FluentValidation` | `2.2.0` | **Unused** (0 projects) | Pinned but not auto-registered in module DI. |
| `AstraFlow.Mapper.EntityFrameworkCore` | `2.2.0` | **Unused** (0 projects) | Pinned; LINQ `ProjectTo` queries currently use manual projections. |
| `AstraFlow.AspNetCore` | `2.2.0` | **Unused** (0 projects) | Pinned; API controllers still use manual `if (result.IsFailure)` boilerplates. |
| `AstraFlow` (Meta) | `2.2.0` | N/A | Umbrella meta-package. |

---

## 2. Comprehensive Defect & Bug Register (AstraFlow 2.2.0)

We identified **7 critical defects and structural limitations** in `AstraFlow.Cli 2.2.0` and `AstraFlow.Generators 2.2.0`. Each defect is cataloged below with observed behavior, technical root cause, and immediate workaround.

---

### Defect 1: Untyped Flat Star Topology Causing 100,000px Single-Line Squashing (`AFC-CLI-001`)
- **Component:** `AstraFlow.Cli / Commands / GraphCommand.cs`
- **Severity:** High (Destroys visual comprehension in all graph viewers)
- **Observed Behavior:**
  Running `astraflow graph --format mermaid` emits:
  ```mermaid
  graph LR
    subgraph handlers
      handlers --> AbandonSignupSessionCommandHandler_cs_18_request_handler[...]
      handlers --> ActivateAccountCommandHandler_cs_18_request_handler[...]
      ... [962 sibling edges originating from one parent]
    end
  ```
- **Root Cause:**
  `GraphCommand` generates an untyped star graph where every handler is an immediate child of the category root node `handlers`. In layout engines (Mermaid Dagre, Graphviz Dot), all siblings of a single parent node are placed at the **same topological rank depth**. In `LR` direction, this forces 962 nodes side-by-side into **one single horizontal ribbon measuring over 100,000 pixels wide** (the "barcode" bug).
- **Workaround in SCRIPE Studio 5.1.0:**
  SCRIPE Studio intercepts the output, parses generic signatures from `report -o json`, and synthesizes a 2D Bento grid (`generateSmartMermaidGraph()`) and a Native Node Board.
- **Required Fix in AstraFlow 2.2.1:**
  `GraphCommand` must implement relational edge synthesis: `TRequest --> THandler --> TResponse`.

---

### Defect 2: Mermaid v11 Subgraph Cycle Crash (`AFC-CLI-002`)
- **Component:** `AstraFlow.Cli / Formatters / GraphMermaidFormatter.cs`
- **Severity:** High (Renders graph completely broken)
- **Observed Behavior:**
  When generating graphs containing projections or mappings, Mermaid 11 throws:
  `Setting projections as parent of projections would create a cycle. Syntax error in text.`
- **Root Cause:**
  The CLI generates:
  ```mermaid
  graph TB
    subgraph projections
      projections --> projections
    end
  ```
  Mermaid v11 strictly enforces acyclic parent-child graphs. Having a subgraph identifier match an inner node identifier causes an unrecoverable parser crash.
- **Workaround in SCRIPE Studio 5.1.0:**
  Prefix all subgraph IDs with `cluster_` (`subgraph cluster_projections["Projections"]`).
- **Required Fix in AstraFlow 2.2.1:**
  Update `GraphMermaidFormatter.cs` to namespace all subgraphs with unique cluster identifiers (`cluster_sec_${sectionName}`).

---

### Defect 3: Unicode Escapes and Markdown Table Pipe Destruction (`AFC-CLI-003`)
- **Component:** `AstraFlow.Cli / Formatters / JsonReportFormatter.cs` & `MarkdownReportFormatter.cs`
- **Severity:** Medium (Data corruption in web viewers and CI logs)
- **Observed Behavior:**
  1. JSON strings output HTML-escaped unicode: `"detail": ": IRequestHandler\u003CActivateAccountCommand, Result\u003CActivateAccountResult\u003E\u003E"`.
  2. Markdown report tables output raw unescaped generic brackets and pipes:
     `| Item | Detail |`
     `| UserHandler | IRequestHandler<T, Result<T>> |`
     Any pipe `|` in custom types splits markdown table cells, corrupting columns.
- **Root Cause:**
  1. System.Text.Json default encoder escapes `<` and `>` to `\u003C` and `\u003E` for HTML safety.
  2. Markdown serializer does not escape pipes (`\|`) or wrap signatures in backticks (`` `...` ``).
- **Workaround in SCRIPE Studio 5.1.0:**
  Implemented `decodeAstraFlowString()` in TypeScript to unescape `\u003C` and `\u003E`.
- **Required Fix in AstraFlow 2.2.1:**
  Configure `JsonSerializerOptions.Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping` for non-HTML CLI targets, and wrap all C# signatures in markdown backticks.

---

### Defect 4: Missing Generic Contract Relationships in Graph Output (`AFC-CLI-004`)
- **Component:** `AstraFlow.Cli / Models / GraphNode.cs`
- **Severity:** Medium (Prevents native architectural mapping)
- **Observed Behavior:**
  The graph output includes only file names and line numbers (`CourtMaps_cs_18_mapping_rule`), completely omitting:
  - Inbound request type (`ConfirmReservationCommand`)
  - Outbound return type (`Result<ConfirmReservationResult>`)
  - Target entity mapped (`Court` ──► `CourtResponse`)
- **Root Cause:**
  `GraphCommand` extracts Roslyn symbol names but does not project generic interface type arguments into the graph node model.
- **Workaround in SCRIPE Studio 5.1.0:**
  Studio must invoke both `astraflow graph` and `astraflow report -o json` concurrently and perform in-memory cross-joining.
- **Required Fix in AstraFlow 2.2.1:**
  Add `InboundType`, `HandlerType`, and `OutboundType` directly to `GraphNode`.

---

### Defect 5: Lack of Structured Canvas JSON Export (`AFC-CLI-005`)
- **Component:** `AstraFlow.Cli / Commands / GraphCommand.cs`
- **Severity:** Medium (DX barrier for IDEs and web canvases)
- **Observed Behavior:**
  CLI only supports `--format mermaid` and `--format dot`. Modern developer tooling (React Flow, Studio, Cytoscape) requires a JSON graph representation with explicit nodes, edges, ports, and clusters.
- **Workaround in SCRIPE Studio 5.1.0:**
  SCRIPE Studio parses ASCII Mermaid text using regular expressions to build the interactive canvas.
- **Required Fix in AstraFlow 2.2.1:**
  Add `--format canvas-json` to `astraflow graph`.

---

### Defect 6: Generator Limitations Blocking 100% Mapper Migration (`AFC-GEN-001`)
- **Component:** `AstraFlow.Generators / MappingRoslynGenerator.cs`
- **Severity:** High (Blocks full adoption of zero-allocation compile-time mappers)
- **Observed Behavior:**
  37 out of 39 mappers in SCRIPE still use runtime reflection or convention profiles because `[AstraGenerateMapping]` throws compile errors when encountering:
  1. Collection property mapping (`IEnumerable<CourtSlot>` ──► `IReadOnlyList<CourtSlotResponse>`).
  2. Value converters or custom ID resolvers (e.g. converting `Guid` to obfuscated hashids).
  3. Polymorphic child classes.
- **Workaround in SCRIPE:**
  Modules fall back to `ConventionMappingProfile`.
- **Required Fix in AstraFlow 2.2.1:**
  Enhance `MappingRoslynGenerator` with collection projection synthesis (`.Select(ToDto).ToList()`) and `[AstraValueConverter]` hooks.

---

### Defect 7: Pinned but Unadopted Satellite Packages (`AFC-PKG-001`)
- **Component:** `AstraFlow.Security`, `AstraFlow.FluentValidation`, `AstraFlow.Mapper.EntityFrameworkCore`, `AstraFlow.AspNetCore`
- **Severity:** Medium (Architectural value left on the table)
- **Root Cause:**
  Lack of standardized scaffolding templates in `scripe-cli` and lack of convention-based registration in module DI extensions.

---

## 3. The Ultimate Graph Engine Specification (AstraFlow 2.2.1)

AstraFlow 2.2.1 must ship with a **next-generation, multi-perspective Graph Engine** that natively generates four distinct architectural representations.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        ASTRAFLOW 2.2.1 GRAPH ENGINE MODES                              │
├─────────────────────┬──────────────────────────────────────────────────────────────────┤
│ 1. Relational 2D    │ Inbound Request ──► CQRS Handler ──► Return DTO                  │
│    `--style bento`  │ Nested within Module and Feature 2D Bento clusters               │
├─────────────────────┼──────────────────────────────────────────────────────────────────┤
│ 2. Pipeline Flow    │ 5-Stage Execution Flow:                                          │
│    `--style pipe`   │ Dispatch ──► Middleware Behaviors ──► Handler ──► Events ──► Read│
├─────────────────────┼──────────────────────────────────────────────────────────────────┤
│ 3. Domain Outbox    │ Event Publisher ──► Outbox Queue ──► External Subscribers        │
│    `--style events` │ Async domain decoupling across bounded contexts                  │
├─────────────────────┼──────────────────────────────────────────────────────────────────┤
│ 4. Canvas JSON      │ Native JSON Schema with Nodes, Edges, Ports, Clusters, Metrics    │
│    `-f canvas-json` │ Instant, zero-parsing web canvas integration                     │
└─────────────────────┴──────────────────────────────────────────────────────────────────┘
```

---

### 3.1 CLI Command Syntax Enhancements
```bash
# Generate 2D Relational Bento Graph in Mermaid format
astraflow graph --style relational --group-by feature --format mermaid

# Generate 5-Stage CQRS Execution Pipeline
astraflow graph --style pipeline --format mermaid

# Generate Web-Ready Canvas JSON for Studio & Visual IDEs
astraflow graph --style relational --format canvas-json -o ./graph.json

# Isolate a specific module with cycle prevention
astraflow graph SCRIPE-Backend/src/Modules/Venue --style relational --format mermaid
```

---

### 3.2 Mode 1: Relational 2D Bento Graph (`--style relational`)
Generates clear 2D clusters where requests flow through their handler to their outcome DTO:

```mermaid
flowchart TB
  subgraph cluster_Venue["🏢 Venue Module"]
    direction TB
    subgraph cluster_Venue_Reservation["📦 Reservation Operations"]
      direction LR
      cmd1["⚡ CMD: ConfirmReservationCommand"] --> h1["⚙️ ConfirmReservationCommandHandler"] --> res1["📄 ConfirmReservationResult"]
      cmd2["⚡ CMD: CancelReservationCommand"] --> h2["⚙️ CancelReservationCommandHandler"] --> res2["📄 CancelReservationResult"]
      qry1["🔍 QRY: GetReservationsQuery"] --> h3["⚙️ GetReservationsQueryHandler"] --> res3["📄 PagedResult<ReservationListResponse>"]
    end
    subgraph cluster_Venue_Court["📦 Court Operations"]
      direction LR
      cmd3["⚡ CMD: CreateCourtCommand"] --> h4["⚙️ CreateCourtCommandHandler"] --> res4["📄 CourtResponse"]
      qry2["🔍 QRY: GetCourtByIdQuery"] --> h5["⚙️ GetCourtByIdQueryHandler"] --> res5["📄 CourtResponse"]
    end
  end
```

---

### 3.3 Mode 2: 5-Stage CQRS Execution Pipeline (`--style pipeline`)
Visualizes the end-to-end request lifecycle through mediator behaviors, core execution, outbox events, and projections:

```mermaid
flowchart LR
  subgraph Stage1["1. Inbound Dispatch"]
    direction TB
    req["⚡ ConfirmReservationCommand"]
  end

  subgraph Stage2["2. Pipeline Behaviors"]
    direction TB
    b1["🛡️ FluentValidationBehavior"]
    b2["🔒 SecurityRedactionBehavior"]
    b3["📊 OpenTelemetryTracingBehavior"]
    b1 --> b2 --> b3
  end

  subgraph Stage3["3. Core Execution"]
    direction TB
    handler["⚙️ ConfirmReservationCommandHandler"]
  end

  subgraph Stage4["4. Domain Events / Outbox"]
    direction TB
    ev["📢 ReservationConfirmedDomainEvent"]
  end

  subgraph Stage5["5. Projections & Mappers"]
    direction TB
    proj["🔄 CourtScheduleProjection"]
  end

  req --> b1
  b3 --> handler
  handler --> ev
  handler --> proj
```

---

### 3.4 Mode 3: Native Canvas JSON Schema (`--format canvas-json`)
Provides web tools and IDE extensions with a clean, structured JSON payload:

```json
{
  "version": "2.2.1",
  "generatedAt": "2026-11-09T18:45:00Z",
  "scope": "SCRIPE-Backend/src/Modules/Venue",
  "stats": {
    "modules": 1,
    "features": 3,
    "chains": 18,
    "handlers": 18,
    "events": 2,
    "mappings": 1
  },
  "clusters": [
    {
      "id": "cluster_Venue",
      "label": "Venue Module",
      "type": "module",
      "icon": "🏟️",
      "clusters": [
        {
          "id": "cluster_Venue_Reservation",
          "label": "Reservation Operations",
          "type": "feature",
          "icon": "📦"
        }
      ]
    }
  ],
  "nodes": [
    {
      "id": "cmd_ConfirmReservationCommand",
      "clusterId": "cluster_Venue_Reservation",
      "type": "command",
      "label": "ConfirmReservationCommand",
      "module": "Venue",
      "feature": "Reservation",
      "source": "Commands/Reservation/ConfirmReservationCommand.cs",
      "ports": { "out": ["port_cmd_out"] }
    },
    {
      "id": "h_ConfirmReservationCommandHandler",
      "clusterId": "cluster_Venue_Reservation",
      "type": "handler",
      "label": "ConfirmReservationCommandHandler",
      "module": "Venue",
      "feature": "Reservation",
      "line": 43,
      "source": "Commands/Reservation/ConfirmReservationCommandHandler.cs",
      "signature": "IRequestHandler<ConfirmReservationCommand, Result<ConfirmReservationResult>>",
      "ports": { "in": ["port_h_in"], "out": ["port_h_out"] }
    },
    {
      "id": "res_ConfirmReservationResult",
      "clusterId": "cluster_Venue_Reservation",
      "type": "response",
      "label": "ConfirmReservationResult",
      "returnType": "Result<T>",
      "ports": { "in": ["port_res_in"] }
    }
  ],
  "edges": [
    {
      "id": "edge_cmd_h",
      "from": "cmd_ConfirmReservationCommand",
      "fromPort": "port_cmd_out",
      "to": "h_ConfirmReservationCommandHandler",
      "toPort": "port_h_in",
      "kind": "dispatch"
    },
    {
      "id": "edge_h_res",
      "from": "h_ConfirmReservationCommandHandler",
      "fromPort": "port_h_out",
      "to": "res_ConfirmReservationResult",
      "toPort": "port_res_in",
      "kind": "outcome"
    }
  ]
}
```

---

## 4. Proposed Framework Code & Patches (C# Implementation)

Below are the exact C# implementations ready for integration into the AstraFlow repository.

### 4.1 `GraphRelationalBuilder.cs` (New Component in `AstraFlow.Cli`)
```csharp
namespace AstraFlow.Cli.Graph;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using AstraFlow.Cli.Models;

public sealed class GraphRelationalBuilder
{
    private static readonly Regex GenericHandlerPattern = new(
        @"IRequestHandler<(?<request>[^,>]+),\s*(?:Result(?:<(?<response>[^>]+)>)?|(?<rawResponse>[^>]+))>",
        RegexOptions.Compiled | RegexOptions.CultureInvariant);

    public RelationalGraph Build(ReportData report, GraphOptions options)
    {
        var chains = new List<RelationalChain>();

        var handlerSection = report.Sections.FirstOrDefault(s => s.Name.Contains("handler", StringComparison.OrdinalIgnoreCase));
        if (handlerSection == null) return new RelationalGraph(Array.Empty<RelationalChain>());

        foreach (var item in handlerSection.Items)
        {
            var match = GenericHandlerPattern.Match(item.Detail ?? string.Empty);
            var reqName = match.Success ? match.Groups["request"].Value.Trim() : StripHandlerSuffix(item.Id);
            var resName = match.Success 
                ? (match.Groups["response"].Success ? match.Groups["response"].Value.Trim() : match.Groups["rawResponse"].Value.Trim())
                : "Result";

            var isQuery = reqName.EndsWith("Query", StringComparison.OrdinalIgnoreCase);
            var feature = DeriveFeature(reqName);
            var module = ExtractModule(item.Source);

            chains.Add(new RelationalChain(
                Id: item.Id,
                Module: module,
                Feature: feature,
                Request: new RequestNode(reqName, isQuery ? RequestKind.Query : RequestKind.Command),
                Handler: new HandlerNode(item.Id, item.Source, ExtractLineNumber(item.Id), item.Detail),
                Response: new ResponseNode(resName)
            ));
        }

        return new RelationalGraph(chains);
    }

    private static string DeriveFeature(string name)
    {
        var clean = Regex.Replace(name, @"(Command|Query|Handler|Event)$", "");
        var match = Regex.Match(clean, @"^(Reservation|Court|Availability|User|Auth|Account|Tenant|Pipeline|Lead|Invoice|Payment)");
        return match.Success ? match.Value : "General";
    }

    private static string ExtractModule(string path)
    {
        var match = Regex.Match(path.Replace('\\', '/'), @"/Modules/([^/]+)/");
        return match.Success ? match.Groups[1].Value : "Core";
    }

    private static int? ExtractLineNumber(string id)
    {
        var match = Regex.Match(id, @":(\d+):");
        return match.Success && int.TryParse(match.Groups[1].Value, out var line) ? line : null;
    }

    private static string StripHandlerSuffix(string id) =>
        Regex.Replace(id.Split(':')[0].Split('.')[0], @"Handler$", "");
}
```

---

### 4.2 `GraphMermaidRelationalFormatter.cs` (Cycle-Free Bento Formatter)
```csharp
namespace AstraFlow.Cli.Formatters;

using System.Text;
using AstraFlow.Cli.Graph;

public sealed class GraphMermaidRelationalFormatter
{
    public string Format(RelationalGraph graph, int maxItems = 50)
    {
        var sb = new StringBuilder();
        sb.AppendLine("flowchart TB");

        var chains = graph.Chains.Take(maxItems).ToList();
        var byModule = chains.GroupBy(c => c.Module);

        int counter = 0;
        foreach (var modGroup in byModule)
        {
            var modId = $"cluster_{modGroup.Key}";
            sb.AppendLine($"  subgraph {modId}[\"🏢 {modGroup.Key} Module\"]");
            sb.AppendLine("    direction TB");

            var byFeature = modGroup.GroupBy(c => c.Feature);
            foreach (var featGroup in byFeature)
            {
                var featId = $"cluster_{modGroup.Key}_{featGroup.Key}";
                sb.AppendLine($"    subgraph {featId}[\"📦 {featGroup.Key} Operations\"]");
                sb.AppendLine("      direction LR");

                foreach (var chain in featGroup)
                {
                    counter++;
                    var reqId = $"req_{counter}";
                    var hId = $"h_{counter}";
                    var resId = $"res_{counter}";

                    var reqIcon = chain.Request.Kind == RequestKind.Command ? "⚡ CMD" : "🔍 QRY";
                    sb.AppendLine($"      {reqId}[\"{reqIcon}: {chain.Request.Name}\"] --> {hId}[\"⚙️ {chain.Handler.Name}\"] --> {resId}[\"📄 {chain.Response.Name}\"]");
                }

                sb.AppendLine("    end");
            }

            sb.AppendLine("  end");
        }

        return sb.ToString();
    }
}
```

---

### 4.3 `MappingRoslynGenerator.cs` (Collection Mapping Patch)
```csharp
// Patch in AstraFlow.Generators to support IEnumerable -> IReadOnlyList automatic mapping
if (memberType.IsCollection && targetMemberType.IsCollection)
{
    var sourceElementType = memberType.GetCollectionElementType();
    var targetElementType = targetMemberType.GetCollectionElementType();

    // Check if an existing mapping method exists for the element type
    if (HasMapping(sourceElementType, targetElementType))
    {
        emitter.AppendLine($"entity.{memberName}?.Select(item => item.ToDto()).ToList() ?? new List<{targetElementType}>()");
    }
}
```

---

## 5. AstraFlow 2.2.1 Evolution & Rollout Plan

```
  ========================================================================================
     4-PHASE IMPLEMENTATION ROADMAP FOR ASTRAFLOW 2.2.1
  ========================================================================================

   Phase 1: AstraFlow.Cli 2.2.1 Engine Upgrade
   ├── Add GraphRelationalBuilder and cycle-free Mermaid subgraphs
   ├── Add Canvas JSON Schema (--format canvas-json)
   ├── Add JavaScriptEncoder.UnsafeRelaxedJsonEscaping for clean JSON/Markdown
   └── Release AstraFlow.Cli @ 2.2.1 to NuGet / internal feed

   Phase 2: AstraFlow.Generators 2.2.1 Upgrade
   ├── Implement collection projection synthesis (.Select(ToDto).ToList())
   ├── Support custom ID encoder/hashid converters
   └── Migrate remaining 37 convention mappers in SCRIPE to [AstraGenerateMapping]

   Phase 3: Satellite Package Activation across SCRIPE Monorepo
   ├── Wire AstraFlow.Security ([AstraSensitive]) into Application DTOs
   ├── Wire AstraFlow.FluentValidation in ApplicationDI
   ├── Wire AstraFlow.Mapper.EntityFrameworkCore (ProjectTo) in Queries
   └── Standardize API Controllers with AstraFlow.AspNetCore action filters

   Phase 4: Toolchain Lock & Verification Gate
   ├── Update Directory.Packages.props to 2.2.1
   ├── Verify `scripe astraflow doctor` (100% pass)
   └── Run Playwright acceptance suite across SCRIPE Studio
  ========================================================================================
```

---

## 6. Conclusion & Handoff Recommendation

SCRIPE Studio 5.1.0 has proven that the AstraFlow architecture can power world-class visual intelligence. By adopting the **Relational 2D Bento Graph Engine**, **Canvas JSON Schema**, and **Generator Collection Projections** specified in this report, **AstraFlow 2.2.1 will establish itself as the premier CQRS and architectural library family in .NET history.**

*Report approved by SCRIPE Core Platform Architecture.*  
*Ready for immediate transmission to the AstraFlow Framework Engineering Team.*
