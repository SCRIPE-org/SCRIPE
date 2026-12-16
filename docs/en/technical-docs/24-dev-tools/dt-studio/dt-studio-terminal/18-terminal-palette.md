# Term Palette

Multi-tab Socket.io ANSI terminal and Ctrl+K Command Palette with 88 static shortcuts plus dynamic workspace modules.

Deep architectural dive and developer guide for termPalette, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Palette]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Macro]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Palette Node"])
    node2(["Hotkey Node"])
    node3{{"Fuzzy Node"}}
    node4(["Exec Node"])
    node1 -->|"Trigger Transition"| node2
    node2 -->|"Search Transition"| node3
    node3 -->|"Dispatch Transition"| node4
```

## Term Palette

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Command Palette Input | Ctrl + K / Cmd + K | Fuzzy Search | Instant fuzzy search across all studio views, generators, and CLI tools |
| Terminal Session Tabs | Click Tab (+ / -) | Shell 1 | Multiple concurrent shell sessions running directly within the studio interface |
| Command History Buffer | Up / Down Arrow | History Stack | Quickly recalls previously executed commands with parameter arguments |
| Quick Action Macros | Click Button | Pre-Configured | One-click macros for 'Rebuild Monorepo', 'Sync Locales', or 'Clear Cache' |

### Term Palette

### Step 1: Term Palette

Multi-tab Socket.io ANSI terminal and Ctrl+K Command Palette with 88 static shortcuts plus dynamic workspace modules.

<!-- Step 1: Open Command Palette -->
```bash
Press Ctrl+K
```

### Step 2: Term Palette

Multi-tab Socket.io ANSI terminal and Ctrl+K Command Palette with 88 static shortcuts plus dynamic workspace modules.

<!-- Step 2: Filter Actions -->
```bash
Type 'Generate Feature'
```

### Step 3: Term Palette

Multi-tab Socket.io ANSI terminal and Ctrl+K Command Palette with 88 static shortcuts plus dynamic workspace modules.

<!-- Step 3: Execute Selected Command -->
```bash
Press Enter
```

<!-- Domain/Entities/TERMPALETTESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TERMPALETTE.Domain.Entities;

public class SampleTermPaletteEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Term Palette**
> 
> Multi-tab Socket.io ANSI terminal and Ctrl+K Command Palette with 88 static shortcuts plus dynamic workspace modules.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

