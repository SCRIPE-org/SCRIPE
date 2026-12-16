# Generators 架构指南

SCRIPE 平台生态中关于 generators 的完整架构规格、参数参考与运维实战指南。

深入解析 generators 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Catalog] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Evolve] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Wizard 节点"])
    node2(["Templates 节点"])
    node3{{"Generator 节点"}}
    node4(["Artifacts 节点"])
    node1 -->|"Select 流转"| node2
    node2 -->|"Compile 流转"| node3
    node3 -->|"Emit 流转"| node4
```

## Generators 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Generator Catalog Grid | Click Card | 26 Catalog Generators | Split-screen live preview (/api/generators/catalog, /preview, /run) via @scripe/codegen across Backend, Frontend, and Quality |
| Interactive Wizard Form | Input Fields | Default Form | Provides field validation and auto-generates CLI command preview in real-time |
| CLI Command Mirror | Select / Copy | Read-Only Preview | Displays the exact scripe command that will execute for complete auditability |
| Dry-Run Safety Toggle | Click Switch | Enabled | Runs generator in virtual AST memory to inspect preview before committing to disk |
| Execute Generator CTA | Click Button | Armed | Executes generator via Studio Engine daemon and displays terminal output stream |

### Generators 架构指南

### Step 1: Generators 架构指南

SCRIPE 平台生态中关于 generators 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Pick Generator Template -->
```bash
Select 'CRUD Slice' Generator
```

### Step 2: Generators 架构指南

SCRIPE 平台生态中关于 generators 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Specify Domain Details -->
```bash
Fill Module: Venue, Entity: Court
```

### Step 3: Generators 架构指南

SCRIPE 平台生态中关于 generators 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Review In-Memory AST -->
```bash
Click 'Dry Run Preview'
```

<!-- Domain/Entities/GENERATORSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.GENERATORS.Domain.Entities;

public class SampleGeneratorsEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Generators 架构指南**
> 
> SCRIPE 平台生态中关于 generators 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

