# Schema Designer

Interactive @xyflow/react Crow's Foot Relations Canvas and Entity Builder synced live with BlueprintV1 and Mermaid ERD.

Deep architectural dive and developer guide for schemaDesigner, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Erd]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Diff]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Canvas Node"])
    node2(["Relations Node"])
    node3{{"Codegen Node"}}
    node4(["EfCore Node"])
    node1 -->|"Card Transition"| node2
    node2 -->|"Ast Transition"| node3
    node3 -->|"Sync Transition"| node4
```

## Schema Designer

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Canvas Pan & Drag | Middle Click / Space + Drag | Infinite Canvas | Pans viewport across large entity diagrams smoothly |
| Zoom Controls (+, -, 100%, Fit) | Toolbar Buttons / Mouse Wheel | 100% | Zooms between 25% and 200% with crisp vector text rendering |
| Minimap Radar | Bottom-Right Widget | Visible | Displays global thumbnail of all module entities with draggable camera frame |
| Entity Node 4-Sided Ports | Hover on Node Edge | Top/Bottom/Left/Right | Interactive connection points for drawing non-overlapping relational lines |
| Add Entity CTA Button | Sidebar Button | Static | Spawns new entity card on canvas with AuditableEntity base inheritance |
| Auto-Layout Diagram | Shift + L / Toolbar Button | Manual | Reorganizes all entity cards using hierarchical directed acyclic graph layout |

### Schema Designer

### Step 1: Schema Designer

Interactive @xyflow/react Crow's Foot Relations Canvas and Entity Builder synced live with BlueprintV1 and Mermaid ERD.

<!-- Step 1: Create Root Entity -->
```bash
Add Entity: Tournament
```

### Step 2: Schema Designer

Interactive @xyflow/react Crow's Foot Relations Canvas and Entity Builder synced live with BlueprintV1 and Mermaid ERD.

<!-- Step 2: Create Child Entity -->
```bash
Add Entity: Match
```

### Step 3: Schema Designer

Interactive @xyflow/react Crow's Foot Relations Canvas and Entity Builder synced live with BlueprintV1 and Mermaid ERD.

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
> **Schema Designer**
> 
> Interactive @xyflow/react Crow's Foot Relations Canvas and Entity Builder synced live with BlueprintV1 and Mermaid ERD.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

