# Term Palette 架构指南

SCRIPE 平台生态中关于 termPalette 的完整架构规格、参数参考与运维实战指南。

深入解析 termPalette 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Palette] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Macro] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Palette 节点"])
    node2(["Hotkey 节点"])
    node3{{"Fuzzy 节点"}}
    node4(["Exec 节点"])
    node1 -->|"Trigger 流转"| node2
    node2 -->|"Search 流转"| node3
    node3 -->|"Dispatch 流转"| node4
```

## Term Palette 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Command Palette Input | Ctrl + K / Cmd + K | Fuzzy Search | Instant fuzzy search across all studio views, generators, and CLI tools |
| Terminal Session Tabs | Click Tab (+ / -) | Shell 1 | Multiple concurrent shell sessions running directly within the studio interface |
| Command History Buffer | Up / Down Arrow | History Stack | Quickly recalls previously executed commands with parameter arguments |
| Quick Action Macros | Click Button | Pre-Configured | One-click macros for 'Rebuild Monorepo', 'Sync Locales', or 'Clear Cache' |

### Term Palette 架构指南

### Step 1: Term Palette 架构指南

SCRIPE 平台生态中关于 termPalette 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Open Command Palette -->
```bash
Press Ctrl+K
```

### Step 2: Term Palette 架构指南

SCRIPE 平台生态中关于 termPalette 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Filter Actions -->
```bash
Type 'Generate Feature'
```

### Step 3: Term Palette 架构指南

SCRIPE 平台生态中关于 termPalette 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Execute Selected Command -->
```bash
Press Enter
```

<!-- Domain/Entities/TERMPALETTESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TERMPALETTE.Domain.Entities;

public class SampleTermPaletteEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Term Palette 架构指南**
> 
> SCRIPE 平台生态中关于 termPalette 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

