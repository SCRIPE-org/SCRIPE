# Monitoring 架构指南

SCRIPE 平台生态中关于 monitoring 的完整架构规格、参数参考与运维实战指南。

深入解析 monitoring 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Trace] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Metrics] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Service 节点"])
    node2(["Collector 节点"])
    node3{{"Otel 节点"}}
    node4(["Dashboard 节点"])
    node1 -->|"Emit 流转"| node2
    node2 -->|"Export 流转"| node3
    node3 -->|"Render 流转"| node4
```

## Monitoring 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Health Probe Status | Live Indicator | /health (200 OK) | Displays liveness and readiness probe status for API, DB, and cache |
| OpenTelemetry Waterfall Viewer | Click Trace | Distributed Trace | Visualizes request spans across API gateway, AstraFlow handlers, and SQL queries |
| Response Latency Histograms | Hover Graph | p95: 22ms | Plots p50, p95, and p99 response time percentiles over 1-minute windows |
| Transactional Outbox Queue | Inspect Table | 0 Pending | Monitors AstraFlow domain events queued in outbox for asynchronous dispatch |

### Monitoring 架构指南

### Step 1: Monitoring 架构指南

SCRIPE 平台生态中关于 monitoring 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Probe Readiness Status -->
```bash
scripe health --ready
```

### Step 2: Monitoring 架构指南

SCRIPE 平台生态中关于 monitoring 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Stream Structured Logs -->
```bash
scripe logs backend --follow
```

### Step 3: Monitoring 架构指南

SCRIPE 平台生态中关于 monitoring 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Inspect Outbox Queue -->
```bash
scripe outbox status
```

<!-- Domain/Entities/MONITORINGSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.MONITORING.Domain.Entities;

public class SampleMonitoringEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Monitoring 架构指南**
> 
> SCRIPE 平台生态中关于 monitoring 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

