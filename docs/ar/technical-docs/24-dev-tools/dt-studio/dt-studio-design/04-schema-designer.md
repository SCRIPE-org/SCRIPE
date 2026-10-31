# توثيق Schema Designer

مرجع معماري ودليل تشغيلي شامل لـ schemaDesigner ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ schemaDesigner، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
محرك SCRIPE: تم التنفيذ بنجاح لـ [Erd]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Diff]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

```mermaid
graph TD
    node1(["عقدة Canvas"])
    node2(["عقدة Relations"])
    node3{{"عقدة Codegen"}}
    node4(["عقدة EfCore"])
    node1 -->|"انتقال Card"| node2
    node2 -->|"انتقال Ast"| node3
    node3 -->|"انتقال Sync"| node4
```

## توثيق Schema Designer

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Canvas Pan & Drag | Middle Click / Space + Drag | Infinite Canvas | Pans viewport across large entity diagrams smoothly |
| Zoom Controls (+, -, 100%, Fit) | Toolbar Buttons / Mouse Wheel | 100% | Zooms between 25% and 200% with crisp vector text rendering |
| Minimap Radar | Bottom-Right Widget | Visible | Displays global thumbnail of all module entities with draggable camera frame |
| Entity Node 4-Sided Ports | Hover on Node Edge | Top/Bottom/Left/Right | Interactive connection points for drawing non-overlapping relational lines |
| Add Entity CTA Button | Sidebar Button | Static | Spawns new entity card on canvas with AuditableEntity base inheritance |
| Auto-Layout Diagram | Shift + L / Toolbar Button | Manual | Reorganizes all entity cards using hierarchical directed acyclic graph layout |

### توثيق Schema Designer

### Step 1: توثيق Schema Designer

مرجع معماري ودليل تشغيلي شامل لـ schemaDesigner ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 1: Create Root Entity -->
```bash
Add Entity: Tournament
```

### Step 2: توثيق Schema Designer

مرجع معماري ودليل تشغيلي شامل لـ schemaDesigner ضمن بيئة منصة SCRIPE المتكاملة.

<!-- Step 2: Create Child Entity -->
```bash
Add Entity: Match
```

### Step 3: توثيق Schema Designer

مرجع معماري ودليل تشغيلي شامل لـ schemaDesigner ضمن بيئة منصة SCRIPE المتكاملة.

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
> **توثيق Schema Designer**
> 
> مرجع معماري ودليل تشغيلي شامل لـ schemaDesigner ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

