# Live Ide 架构指南

SCRIPE 平台生态中关于 liveIde 的完整架构规格、参数参考与运维实战指南。

深入解析 liveIde 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Preview] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Diff] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Canvas 节点"])
    node2(["Ast 节点"])
    node3{{"Monaco 节点"}}
    node4(["Disk 节点"])
    node1 -->|"Transform 流转"| node2
    node2 -->|"Stream 流转"| node3
    node3 -->|"Persist 流转"| node4
```

## Live Ide 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Target Stack Filter Tabs | Click Full / BE / FE | Full Stack | Filters file tree to show all files, backend C# only, or frontend TypeScript only |
| Diff Mode Toggle | Click 'AST Diff' | Live Preview | Switches from full file rendering to side-by-side on-disk diff inspection |
| Fuzzy File Search Input | Ctrl + P / Focus Input | All Files | Filters file tree dynamically by typing file path substrings |
| Status Badge: + NEW | Visual Tag | Green | Indicates file does not exist on disk and will be newly scaffolded |
| Status Badge: MOD | Visual Tag | Yellow | Indicates existing file will be modified with new registrations or methods |
| Status Badge: ON DISK | Visual Tag | Neutral | Indicates file already exists on physical disk and is unmodified in this session |
| Mermaid ERD Toolbar (+, -, 100%, Reset) | Toolbar Buttons | Interactive | Allows zooming and panning across the visual entity-relationship diagram |
| Copy Mermaid Markdown | Click Copy Button | Copies to Clipboard | Copies raw Mermaid markdown block for immediate pasting into PRs or docs |

### Live Ide 架构指南

### Step 1: Live Ide 架构指南

SCRIPE 平台生态中关于 liveIde 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Filter File Tree -->
```bash
Select Target Stack: Backend Only
```

### Step 2: Live Ide 架构指南

SCRIPE 平台生态中关于 liveIde 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Jump to Entity Configuration -->
```bash
Press Ctrl+P and type 'Config'
```

### Step 3: Live Ide 架构指南

SCRIPE 平台生态中关于 liveIde 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Inspect In-Memory Diff -->
```bash
Toggle AST Diff Mode
```

### Step 4: Live Ide 架构指南

SCRIPE 平台生态中关于 liveIde 的完整架构规格、参数参考与运维实战指南。

<!-- Step 4: Review Visual Relational Map -->
```bash
Click 'View ERD' Modal
```

<!-- Domain/Entities/LIVEIDESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.LIVEIDE.Domain.Entities;

public class SampleLiveIdeEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Live Ide 架构指南**
> 
> SCRIPE 平台生态中关于 liveIde 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

