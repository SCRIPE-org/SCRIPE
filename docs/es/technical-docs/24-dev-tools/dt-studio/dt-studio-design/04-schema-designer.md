# Documentación de Schema Designer

Referencia arquitectónica y manual operativo completo para schemaDesigner dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para schemaDesigner, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Erd]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Diff]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Canvas"])
    node2(["Nodo Relations"])
    node3{{"Nodo Codegen"}}
    node4(["Nodo EfCore"])
    node1 -->|"Transición Card"| node2
    node2 -->|"Transición Ast"| node3
    node3 -->|"Transición Sync"| node4
```

## Documentación de Schema Designer

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Canvas Pan & Drag | Middle Click / Space + Drag | Infinite Canvas | Pans viewport across large entity diagrams smoothly |
| Zoom Controls (+, -, 100%, Fit) | Toolbar Buttons / Mouse Wheel | 100% | Zooms between 25% and 200% with crisp vector text rendering |
| Minimap Radar | Bottom-Right Widget | Visible | Displays global thumbnail of all module entities with draggable camera frame |
| Entity Node 4-Sided Ports | Hover on Node Edge | Top/Bottom/Left/Right | Interactive connection points for drawing non-overlapping relational lines |
| Add Entity CTA Button | Sidebar Button | Static | Spawns new entity card on canvas with AuditableEntity base inheritance |
| Auto-Layout Diagram | Shift + L / Toolbar Button | Manual | Reorganizes all entity cards using hierarchical directed acyclic graph layout |

### Documentación de Schema Designer

### Step 1: Documentación de Schema Designer

Referencia arquitectónica y manual operativo completo para schemaDesigner dentro del ecosistema SCRIPE.

<!-- Step 1: Create Root Entity -->
```bash
Add Entity: Tournament
```

### Step 2: Documentación de Schema Designer

Referencia arquitectónica y manual operativo completo para schemaDesigner dentro del ecosistema SCRIPE.

<!-- Step 2: Create Child Entity -->
```bash
Add Entity: Match
```

### Step 3: Documentación de Schema Designer

Referencia arquitectónica y manual operativo completo para schemaDesigner dentro del ecosistema SCRIPE.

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
> **Documentación de Schema Designer**
> 
> Referencia arquitectónica y manual operativo completo para schemaDesigner dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

