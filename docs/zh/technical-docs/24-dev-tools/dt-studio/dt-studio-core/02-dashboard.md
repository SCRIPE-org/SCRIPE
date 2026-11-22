# Dashboard 架构指南

SCRIPE 平台生态中关于 dashboard 的完整架构规格、参数参考与运维实战指南。

深入解析 dashboard 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Health] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Telemetry] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Hub 节点"])
    node2(["Metrics 节点"])
    node3{{"Workers 节点"}}
    node4(["Health 节点"])
    node1 -->|"Poll 流转"| node2
    node2 -->|"Stream 流转"| node3
    node3 -->|"Probe 流转"| node4
```

## Dashboard 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Total Modules Metric Card | Hover / Click | 14 Modules | Shows total registered modules; clicking jumps directly to Module Catalog |
| Pending Migrations Card | Hover / Click | 0 Pending (Green) | Highlights unapplied EF Core migrations; clicking opens Database Manager |
| Service Status Pill: API | Hover / Toggle | Port 5001 (Healthy) | Shows liveness status; provides quick restart and log streaming actions |
| Service Status Pill: Web | Hover / Toggle | Port 3000 (Healthy) | Shows Next.js dev server status; provides port collision detection |
| Recent Activity Stream | Scroll / Filter | Chronological | Audit log of all scaffolding events, migrations, and CLI executions |
| Quick Action Bar | Click Shortcut | Always Visible | One-click shortcuts to scaffold modules, run check, or launch migrations |

### Dashboard 架构指南

### Step 1: Dashboard 架构指南

SCRIPE 平台生态中关于 dashboard 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Run Environment Diagnostics -->
```bash
scripe doctor --full
```

### Step 2: Dashboard 架构指南

SCRIPE 平台生态中关于 dashboard 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Launch Full Development Stack -->
```bash
scripe dev all
```

### Step 3: Dashboard 架构指南

SCRIPE 平台生态中关于 dashboard 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Probe Readiness Endpoints -->
```bash
scripe health --ready
```

<!-- Domain/Entities/DASHBOARDSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.DASHBOARD.Domain.Entities;

public class SampleDashboardEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Dashboard 架构指南**
> 
> SCRIPE 平台生态中关于 dashboard 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

