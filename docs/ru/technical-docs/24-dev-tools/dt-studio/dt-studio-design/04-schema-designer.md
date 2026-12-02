# Документация Schema Designer

Полное архитектурное руководство и руководство по эксплуатации для schemaDesigner в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для schemaDesigner с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Erd]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Diff]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Canvas"])
    node2(["Узел Relations"])
    node3{{"Узел Codegen"}}
    node4(["Узел EfCore"])
    node1 -->|"Переход Card"| node2
    node2 -->|"Переход Ast"| node3
    node3 -->|"Переход Sync"| node4
```

## Документация Schema Designer

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Canvas Pan & Drag | Middle Click / Space + Drag | Infinite Canvas | Pans viewport across large entity diagrams smoothly |
| Zoom Controls (+, -, 100%, Fit) | Toolbar Buttons / Mouse Wheel | 100% | Zooms between 25% and 200% with crisp vector text rendering |
| Minimap Radar | Bottom-Right Widget | Visible | Displays global thumbnail of all module entities with draggable camera frame |
| Entity Node 4-Sided Ports | Hover on Node Edge | Top/Bottom/Left/Right | Interactive connection points for drawing non-overlapping relational lines |
| Add Entity CTA Button | Sidebar Button | Static | Spawns new entity card on canvas with AuditableEntity base inheritance |
| Auto-Layout Diagram | Shift + L / Toolbar Button | Manual | Reorganizes all entity cards using hierarchical directed acyclic graph layout |

### Документация Schema Designer

### Step 1: Документация Schema Designer

Полное архитектурное руководство и руководство по эксплуатации для schemaDesigner в экосистеме SCRIPE.

<!-- Step 1: Create Root Entity -->
```bash
Add Entity: Tournament
```

### Step 2: Документация Schema Designer

Полное архитектурное руководство и руководство по эксплуатации для schemaDesigner в экосистеме SCRIPE.

<!-- Step 2: Create Child Entity -->
```bash
Add Entity: Match
```

### Step 3: Документация Schema Designer

Полное архитектурное руководство и руководство по эксплуатации для schemaDesigner в экосистеме SCRIPE.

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
> **Документация Schema Designer**
> 
> Полное архитектурное руководство и руководство по эксплуатации для schemaDesigner в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

