# Live Ide

Real-time code preview pane powered by @scripe/codegen showing generated C#, TypeScript, SQL DDL, and Mermaid diagrams before disk apply.

Deep architectural dive and developer guide for liveIde, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Preview]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Diff]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Canvas Node"])
    node2(["Ast Node"])
    node3{{"Monaco Node"}}
    node4(["Disk Node"])
    node1 -->|"Transform Transition"| node2
    node2 -->|"Stream Transition"| node3
    node3 -->|"Persist Transition"| node4
```

## Live Ide

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Target Stack Filter Tabs | Click Full / BE / FE | Full Stack | Filters file tree to show all files, backend C# only, or frontend TypeScript only |
| Diff Mode Toggle | Click 'AST Diff' | Live Preview | Switches from full file rendering to side-by-side on-disk diff inspection |
| Fuzzy File Search Input | Ctrl + P / Focus Input | All Files | Filters file tree dynamically by typing file path substrings |
| Status Badge: + NEW | Visual Tag | Green | Indicates file does not exist on disk and will be newly scaffolded |
| Status Badge: MOD | Visual Tag | Yellow | Indicates existing file will be modified with new registrations or methods |
| Status Badge: ON DISK | Visual Tag | Neutral | Indicates file already exists on physical disk and is unmodified in this session |
| Mermaid ERD Toolbar (+, -, 100%, Reset) | Toolbar Buttons | Interactive | Allows zooming and panning across the visual entity-relationship diagram |
| Copy Mermaid Markdown | Click Copy Button | Copies to Clipboard | Copies raw Mermaid markdown block for immediate pasting into PRs or docs |

### Live Ide

### Step 1: Live Ide

Real-time code preview pane powered by @scripe/codegen showing generated C#, TypeScript, SQL DDL, and Mermaid diagrams before disk apply.

<!-- Step 1: Filter File Tree -->
```bash
Select Target Stack: Backend Only
```

### Step 2: Live Ide

Real-time code preview pane powered by @scripe/codegen showing generated C#, TypeScript, SQL DDL, and Mermaid diagrams before disk apply.

<!-- Step 2: Jump to Entity Configuration -->
```bash
Press Ctrl+P and type 'Config'
```

### Step 3: Live Ide

Real-time code preview pane powered by @scripe/codegen showing generated C#, TypeScript, SQL DDL, and Mermaid diagrams before disk apply.

<!-- Step 3: Inspect In-Memory Diff -->
```bash
Toggle AST Diff Mode
```

### Step 4: Live Ide

Real-time code preview pane powered by @scripe/codegen showing generated C#, TypeScript, SQL DDL, and Mermaid diagrams before disk apply.

<!-- Step 4: Review Visual Relational Map -->
```bash
Click 'View ERD' Modal
```

<!-- Domain/Entities/LIVEIDESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.LIVEIDE.Domain.Entities;

public class SampleLiveIdeEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Live Ide**
> 
> Real-time code preview pane powered by @scripe/codegen showing generated C#, TypeScript, SQL DDL, and Mermaid diagrams before disk apply.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

