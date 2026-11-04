# Schema Designer Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für schemaDesigner im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für schemaDesigner mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Erd]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Diff]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Canvas-Knoten"])
    node2(["Relations-Knoten"])
    node3{{"Codegen-Knoten"}}
    node4(["EfCore-Knoten"])
    node1 -->|"Card-Übergang"| node2
    node2 -->|"Ast-Übergang"| node3
    node3 -->|"Sync-Übergang"| node4
```

## Schema Designer Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Canvas Pan & Drag | Middle Click / Space + Drag | Infinite Canvas | Pans viewport across large entity diagrams smoothly |
| Zoom Controls (+, -, 100%, Fit) | Toolbar Buttons / Mouse Wheel | 100% | Zooms between 25% and 200% with crisp vector text rendering |
| Minimap Radar | Bottom-Right Widget | Visible | Displays global thumbnail of all module entities with draggable camera frame |
| Entity Node 4-Sided Ports | Hover on Node Edge | Top/Bottom/Left/Right | Interactive connection points for drawing non-overlapping relational lines |
| Add Entity CTA Button | Sidebar Button | Static | Spawns new entity card on canvas with AuditableEntity base inheritance |
| Auto-Layout Diagram | Shift + L / Toolbar Button | Manual | Reorganizes all entity cards using hierarchical directed acyclic graph layout |

### Schema Designer Dokumentation

### Step 1: Schema Designer Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für schemaDesigner im SCRIPE-Ökosystem.

<!-- Step 1: Create Root Entity -->
```bash
Add Entity: Tournament
```

### Step 2: Schema Designer Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für schemaDesigner im SCRIPE-Ökosystem.

<!-- Step 2: Create Child Entity -->
```bash
Add Entity: Match
```

### Step 3: Schema Designer Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für schemaDesigner im SCRIPE-Ökosystem.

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
> **Schema Designer Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für schemaDesigner im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

