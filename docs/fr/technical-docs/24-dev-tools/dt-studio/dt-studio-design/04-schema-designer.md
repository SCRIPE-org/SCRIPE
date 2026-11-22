# Documentation Schema Designer

Référence architecturale et manuel opérationnel complet pour schemaDesigner au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour schemaDesigner, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Erd]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Diff]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Canvas"])
    node2(["Nœud Relations"])
    node3{{"Nœud Codegen"}}
    node4(["Nœud EfCore"])
    node1 -->|"Transition Card"| node2
    node2 -->|"Transition Ast"| node3
    node3 -->|"Transition Sync"| node4
```

## Documentation Schema Designer

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Canvas Pan & Drag | Middle Click / Space + Drag | Infinite Canvas | Pans viewport across large entity diagrams smoothly |
| Zoom Controls (+, -, 100%, Fit) | Toolbar Buttons / Mouse Wheel | 100% | Zooms between 25% and 200% with crisp vector text rendering |
| Minimap Radar | Bottom-Right Widget | Visible | Displays global thumbnail of all module entities with draggable camera frame |
| Entity Node 4-Sided Ports | Hover on Node Edge | Top/Bottom/Left/Right | Interactive connection points for drawing non-overlapping relational lines |
| Add Entity CTA Button | Sidebar Button | Static | Spawns new entity card on canvas with AuditableEntity base inheritance |
| Auto-Layout Diagram | Shift + L / Toolbar Button | Manual | Reorganizes all entity cards using hierarchical directed acyclic graph layout |

### Documentation Schema Designer

### Step 1: Documentation Schema Designer

Référence architecturale et manuel opérationnel complet pour schemaDesigner au sein de l'écosystème SCRIPE.

<!-- Step 1: Create Root Entity -->
```bash
Add Entity: Tournament
```

### Step 2: Documentation Schema Designer

Référence architecturale et manuel opérationnel complet pour schemaDesigner au sein de l'écosystème SCRIPE.

<!-- Step 2: Create Child Entity -->
```bash
Add Entity: Match
```

### Step 3: Documentation Schema Designer

Référence architecturale et manuel opérationnel complet pour schemaDesigner au sein de l'écosystème SCRIPE.

<!-- Step 3: Establish 1:N Relationship -->
```bash
Connect Ports: Top to Bottom
```

<!-- Domain/Entities/SCHEMADESIGNERSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.SCHEMADESIGNER.Domain.Entities;

public class SampleSchemaDesignerEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentation Schema Designer**
> 
> Référence architecturale et manuel opérationnel complet pour schemaDesigner au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

