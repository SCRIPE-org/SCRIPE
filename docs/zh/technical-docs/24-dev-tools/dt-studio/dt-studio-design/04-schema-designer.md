# Schema Designer 架构指南

SCRIPE 平台生态中关于 schemaDesigner 的完整架构规格、参数参考与运维实战指南。

深入解析 schemaDesigner 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Erd] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Diff] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Canvas 节点"])
    node2(["Relations 节点"])
    node3{{"Codegen 节点"}}
    node4(["EfCore 节点"])
    node1 -->|"Card 流转"| node2
    node2 -->|"Ast 流转"| node3
    node3 -->|"Sync 流转"| node4
```

## Schema Designer 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Canvas Pan & Drag | Middle Click / Space + Drag | Infinite Canvas | Pans viewport across large entity diagrams smoothly |
| Zoom Controls (+, -, 100%, Fit) | Toolbar Buttons / Mouse Wheel | 100% | Zooms between 25% and 200% with crisp vector text rendering |
| Minimap Radar | Bottom-Right Widget | Visible | Displays global thumbnail of all module entities with draggable camera frame |
| Entity Node 4-Sided Ports | Hover on Node Edge | Top/Bottom/Left/Right | Interactive connection points for drawing non-overlapping relational lines |
| Add Entity CTA Button | Sidebar Button | Static | Spawns new entity card on canvas with AuditableEntity base inheritance |
| Auto-Layout Diagram | Shift + L / Toolbar Button | Manual | Reorganizes all entity cards using hierarchical directed acyclic graph layout |

### Schema Designer 架构指南

### Step 1: Schema Designer 架构指南

SCRIPE 平台生态中关于 schemaDesigner 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Create Root Entity -->
```bash
Add Entity: Tournament
```

### Step 2: Schema Designer 架构指南

SCRIPE 平台生态中关于 schemaDesigner 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Create Child Entity -->
```bash
Add Entity: Match
```

### Step 3: Schema Designer 架构指南

SCRIPE 平台生态中关于 schemaDesigner 的完整架构规格、参数参考与运维实战指南。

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
> **Schema Designer 架构指南**
> 
> SCRIPE 平台生态中关于 schemaDesigner 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

