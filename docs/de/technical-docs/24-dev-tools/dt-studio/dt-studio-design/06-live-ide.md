# Live Ide Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für liveIde im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für liveIde mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Preview]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Diff]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Canvas-Knoten"])
    node2(["Ast-Knoten"])
    node3{{"Monaco-Knoten"}}
    node4(["Disk-Knoten"])
    node1 -->|"Transform-Übergang"| node2
    node2 -->|"Stream-Übergang"| node3
    node3 -->|"Persist-Übergang"| node4
```

## Live Ide Dokumentation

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

### Live Ide Dokumentation

### Step 1: Live Ide Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für liveIde im SCRIPE-Ökosystem.

<!-- Step 1: Filter File Tree -->
```bash
Select Target Stack: Backend Only
```

### Step 2: Live Ide Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für liveIde im SCRIPE-Ökosystem.

<!-- Step 2: Jump to Entity Configuration -->
```bash
Press Ctrl+P and type 'Config'
```

### Step 3: Live Ide Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für liveIde im SCRIPE-Ökosystem.

<!-- Step 3: Inspect In-Memory Diff -->
```bash
Toggle AST Diff Mode
```

### Step 4: Live Ide Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für liveIde im SCRIPE-Ökosystem.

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
> **Live Ide Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für liveIde im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

