# Documentation Live Ide

Référence architecturale et manuel opérationnel complet pour liveIde au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour liveIde, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Preview]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Diff]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Canvas"])
    node2(["Nœud Ast"])
    node3{{"Nœud Monaco"}}
    node4(["Nœud Disk"])
    node1 -->|"Transition Transform"| node2
    node2 -->|"Transition Stream"| node3
    node3 -->|"Transition Persist"| node4
```

## Documentation Live Ide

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

### Documentation Live Ide

### Step 1: Documentation Live Ide

Référence architecturale et manuel opérationnel complet pour liveIde au sein de l'écosystème SCRIPE.

<!-- Step 1: Filter File Tree -->
```bash
Select Target Stack: Backend Only
```

### Step 2: Documentation Live Ide

Référence architecturale et manuel opérationnel complet pour liveIde au sein de l'écosystème SCRIPE.

<!-- Step 2: Jump to Entity Configuration -->
```bash
Press Ctrl+P and type 'Config'
```

### Step 3: Documentation Live Ide

Référence architecturale et manuel opérationnel complet pour liveIde au sein de l'écosystème SCRIPE.

<!-- Step 3: Inspect In-Memory Diff -->
```bash
Toggle AST Diff Mode
```

### Step 4: Documentation Live Ide

Référence architecturale et manuel opérationnel complet pour liveIde au sein de l'écosystème SCRIPE.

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
> **Documentation Live Ide**
> 
> Référence architecturale et manuel opérationnel complet pour liveIde au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

