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
| 17 DI Controllers (182 Routes) | Inspect Specs | GET/POST/PUT/DELETE | Documents /api/modules, /api/codegen, /api/catalog, /api/astraflow, /api/database, /api/docs, and /api/diagnostics |
| Socket.io Command Streamer | Inspect Protocol | ws://127.0.0.1:4201 | Streams real-time command:output, command:complete, command:error, and health:update events |
| Bearer Engine Token Auth | Inspect Header | .studio/token | Authorization: Bearer <token> via Next.js /api/token loopback guard on all 181 non-health endpoints |
| @scripe/codegen Live Engine | Inspect Layer | Zero-I/O SSOT | Renders BlueprintV1 files and Mermaid ERDs identically in browser and Node.js before disk apply |

### Engine Api 架构指南

### Step 1: Engine Api 架构指南

SCRIPE 平台生态中关于 engineApi 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Query Modules State -->
```bash
curl -H "Authorization: Bearer $STUDIO_TOKEN" http://127.0.0.1:4201/api/modules
```

### Step 2: Engine Api 架构指南

SCRIPE 平台生态中关于 engineApi 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Connect Studio UI & Socket.io -->
```bash
scripe studio --dev --port 4200 --engine-port 4201
```

### Step 3: Engine Api 架构指南

SCRIPE 平台生态中关于 engineApi 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Preview @scripe/codegen Blueprint -->
```bash
curl -X POST -H "Authorization: Bearer $STUDIO_TOKEN" -H "Content-Type: application/json" http://127.0.0.1:4201/api/codegen/preview -d '{}'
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

