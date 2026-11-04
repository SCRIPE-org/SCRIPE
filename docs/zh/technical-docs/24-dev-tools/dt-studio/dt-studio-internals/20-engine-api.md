# Engine Api 架构指南

SCRIPE 平台生态中关于 engineApi 的完整架构规格、参数参考与运维实战指南。

深入解析 engineApi 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Rest] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Ws] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Client 节点"])
    node2(["Rest 节点"])
    node3{{"Ws 节点"}}
    node4(["Dispatcher 节点"])
    node1 -->|"Http 流转"| node2
    node2 -->|"Bidirectional 流转"| node3
    node3 -->|"Handle 流转"| node4
```

## Engine Api 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| REST API Endpoints Table | Inspect Specs | GET/POST/PUT | Documents /api/workspace, /api/scaffold, /api/diff, and /api/process |
| WebSocket JSON-RPC 2.0 Bus | Inspect Protocol | ws://:4201/rpc | Details real-time terminal streaming, process exits, and file change events |
| X-Studio-Token Security Header | Inspect Header | Single-Use Secret | Secures local daemon communication against unauthorized browser requests |
| Virtual Filesystem Sandbox | Inspect Layer | In-Memory AST | Documents the in-memory compiler isolating changes until explicit user apply |

### Engine Api 架构指南

### Step 1: Engine Api 架构指南

SCRIPE 平台生态中关于 engineApi 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Query Workspace State -->
```bash
curl http://localhost:4201/api/workspace
```

### Step 2: Engine Api 架构指南

SCRIPE 平台生态中关于 engineApi 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Connect WebSocket RPC -->
```bash
wscat -c ws://localhost:4201/rpc
```

### Step 3: Engine Api 架构指南

SCRIPE 平台生态中关于 engineApi 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Compute AST Diff -->
```bash
curl -X POST http://localhost:4201/api/diff
```

<!-- Domain/Entities/ENGINEAPISample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.ENGINEAPI.Domain.Entities;

public class SampleEngineApiEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Engine Api 架构指南**
> 
> SCRIPE 平台生态中关于 engineApi 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

