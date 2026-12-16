# Documentation Overview

Référence architecturale et manuel opérationnel complet pour overview au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour overview, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Start]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Daemon]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Ui"])
    node2(["Nœud Ipc"])
    node3{{"Nœud Engine"}}
    node4(["Nœud Monorepo"])
    node1 -->|"Transition Ws"| node2
    node2 -->|"Transition Rpc"| node3
    node3 -->|"Transition Fs"| node4
```

## Documentation Overview

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Global Command Palette | Ctrl + K / Cmd + K | Hidden | Fuzzy search across 88 static commands, generators, blueprints, and dynamic workspace modules |
| Live IDE File Search | Ctrl + P / Cmd + P | Focused | Filters AST preview file tree by relative path with nearest substring matching |
| Target Stack Tabs | Tab Click (Full/BE/FE) | Full Stack | Filters file tree to show both, backend-only (.cs), or frontend-only (.ts/.tsx) |
| Mermaid ERD Modal | Click 'View ERD' | Closed | Opens interactive zoomable entity-relationship diagram with markdown copy button |
| Auto-Layout Canvas | Shift + L | Manual | Executes Dagre layout algorithm to organize entity nodes without overlapping edges |
| Apply Changes to Disk | Click 'Apply Changes' | Safety Guarded | Flushes sandboxed in-memory AST modifications to disk with automatic git staging |

### Documentation Overview

### Step 1: Documentation Overview

Référence architecturale et manuel opérationnel complet pour overview au sein de l'écosystème SCRIPE.

<!-- Step 1: Launch Studio Daemon & UI -->
```bash
scripe studio --dev
```

### Step 2: Documentation Overview

Référence architecturale et manuel opérationnel complet pour overview au sein de l'écosystème SCRIPE.

<!-- Step 2: Scaffold Initial Domain Module -->
```bash
scripe new-module Logistics --workspace logistics
```

### Step 3: Documentation Overview

Référence architecturale et manuel opérationnel complet pour overview au sein de l'écosystème SCRIPE.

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
> **Documentation Overview**
> 
> Référence architecturale et manuel opérationnel complet pour overview au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

