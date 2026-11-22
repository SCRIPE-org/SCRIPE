# Quality Arch 架构指南

SCRIPE 平台生态中关于 qualityArch 的完整架构规格、参数参考与运维实战指南。

深入解析 qualityArch 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Ast] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Heat] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Rules 节点"])
    node2(["Parser 节点"])
    node3{{"Gate 节点"}}
    node4(["Report 节点"])
    node1 -->|"Lint 流转"| node2
    node2 -->|"Enforce 流转"| node3
    node3 -->|"Map 流转"| node4
```

## Quality Arch 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Clean Architecture Rule Visualizer | Inspect Grid | 5 Invariants | Enforces 4-layer dependency model: Domain -> App -> Infra -> WebAPI |
| Roslyn / Oxlint Diagnostics List | Click Violation | 0 Errors | Displays prohibited imports, direct DbContext queries, and unhandled throws |
| Architectural Health Gauge | Circular Meter | 100% Score | Real-time health metric calculated from code complexity and rule compliance |
| Auto-Fix All Violations CTA | Click Button | Automated | Applies automatic code refactoring to resolve formatting and namespace rules |

### Quality Arch 架构指南

### Step 1: Quality Arch 架构指南

SCRIPE 平台生态中关于 qualityArch 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Validate Clean Architecture -->
```bash
scripe arch-check
```

### Step 2: Quality Arch 架构指南

SCRIPE 平台生态中关于 qualityArch 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Run Monorepo Linter -->
```bash
scripe lint --fix
```

### Step 3: Quality Arch 架构指南

SCRIPE 平台生态中关于 qualityArch 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Verify Code Formatting -->
```bash
scripe format --check
```

<!-- Domain/Entities/QUALITYARCHSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.QUALITYARCH.Domain.Entities;

public class SampleQualityArchEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Quality Arch 架构指南**
> 
> SCRIPE 平台生态中关于 qualityArch 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

