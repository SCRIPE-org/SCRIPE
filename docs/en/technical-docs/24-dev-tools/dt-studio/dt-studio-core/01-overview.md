# Overview

Architecture and quick tour of SCRIPE Studio v5.1.0 (Next.js 16.4.5 UI on :4200 + Express 5 Engine on :4201 + @scripe/codegen).

Deep architectural dive and developer guide for overview, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Start]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Daemon]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Ui Node"])
    node2(["Ipc Node"])
    node3{{"Engine Node"}}
    node4(["Monorepo Node"])
    node1 -->|"Ws Transition"| node2
    node2 -->|"Rpc Transition"| node3
    node3 -->|"Fs Transition"| node4
```

## Overview

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Global Command Palette | Ctrl + K / Cmd + K | Hidden | Fuzzy search across 88 static commands, generators, blueprints, and dynamic workspace modules |
| Live IDE File Search | Ctrl + P / Cmd + P | Focused | Filters AST preview file tree by relative path with nearest substring matching |
| Target Stack Tabs | Tab Click (Full/BE/FE) | Full Stack | Filters file tree to show both, backend-only (.cs), or frontend-only (.ts/.tsx) |
| Mermaid ERD Modal | Click 'View ERD' | Closed | Opens interactive zoomable entity-relationship diagram with markdown copy button |
| Auto-Layout Canvas | Shift + L | Manual | Executes Dagre layout algorithm to organize entity nodes without overlapping edges |
| Apply Changes to Disk | Click 'Apply Changes' | Safety Guarded | Flushes sandboxed in-memory AST modifications to disk with automatic git staging |

### Overview

### Step 1: Overview

Architecture and quick tour of SCRIPE Studio v5.1.0 (Next.js 16.4.5 UI on :4200 + Express 5 Engine on :4201 + @scripe/codegen).

<!-- Step 1: Launch Studio Daemon & UI -->
```bash
scripe studio --dev
```

### Step 2: Overview

Architecture and quick tour of SCRIPE Studio v5.1.0 (Next.js 16.4.5 UI on :4200 + Express 5 Engine on :4201 + @scripe/codegen).

<!-- Step 2: Scaffold Initial Domain Module -->
```bash
scripe new-module Logistics --workspace logistics
```

### Step 3: Overview

Architecture and quick tour of SCRIPE Studio v5.1.0 (Next.js 16.4.5 UI on :4200 + Express 5 Engine on :4201 + @scripe/codegen).

<!-- Step 3: Universal Quality Gate Verification -->
```bash
scripe check --quick
```

<!-- Domain/Entities/OVERVIEWSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.OVERVIEW.Domain.Entities;

public class SampleOverviewEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Overview**
> 
> Architecture and quick tour of SCRIPE Studio v5.1.0 (Next.js 16.4.5 UI on :4200 + Express 5 Engine on :4201 + @scripe/codegen).

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

