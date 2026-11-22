# Prop Builder 架构指南

SCRIPE 平台生态中关于 propBuilder 的完整架构规格、参数参考与运维实战指南。

深入解析 propBuilder 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Dsl] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Bitwise] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Input 节点"])
    node2(["Dsl 节点"])
    node3{{"Validators 节点"}}
    node4(["Entity 节点"])
    node1 -->|"Parse 流转"| node2
    node2 -->|"Infer 流转"| node3
    node3 -->|"Emit 流转"| node4
```

## Prop Builder 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Primitive Type Dropdown | Select string/int/decimal/etc. | string | Maps selected primitive to C# CLR type, TypeScript interface, and SQL data type |
| Required Modifier Checkbox | Click Checkbox | Unchecked | Emits FluentValidation .NotEmpty(), EF .IsRequired(), and non-null TS property |
| Max / Min Bound Inputs | Enter numeric values | Empty | Sets SQL nvarchar(max) length, decimal precision(18,2), or integer range bounds |
| Enum Mode: Single vs Flags | Toggle Segment | Single | Switches between sequential values (0, 1, 2) and [Flags] bitwise powers of two (1, 2, 4, 8) |
| Auto-Sequence Token Input | Enter token pattern | Empty | Supports tokens {YYYY}, {MM}, {DD}, and {SEQ:6} for automatic reference number generation |
| Composite SQL Index Builder | Multi-Select Columns | None | Creates composite index with optional SQL filter preset like [IsDeleted] = 0 |

### Prop Builder 架构指南

### Step 1: Prop Builder 架构指南

SCRIPE 平台生态中关于 propBuilder 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Add Constrained String -->
```bash
Title:string:required:max(120)
```

### Step 2: Prop Builder 架构指南

SCRIPE 平台生态中关于 propBuilder 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Add Financial Decimal -->
```bash
Amount:decimal:required
```

### Step 3: Prop Builder 架构指南

SCRIPE 平台生态中关于 propBuilder 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Add Strongly-Typed Enum -->
```bash
Status:enum(Draft=0,Sent=1,Paid=2)
```

<!-- Domain/Entities/PROPBUILDERSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.PROPBUILDER.Domain.Entities;

public class SamplePropBuilderEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Prop Builder 架构指南**
> 
> SCRIPE 平台生态中关于 propBuilder 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

