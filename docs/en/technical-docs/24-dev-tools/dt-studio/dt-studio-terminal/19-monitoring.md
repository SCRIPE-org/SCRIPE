# Monitoring

Health endpoint probes (/health, /health/ready), Serilog and Docker log streaming, Redis stats, and OpenTelemetry tracing.

Deep architectural dive and developer guide for monitoring, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Trace]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Metrics]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Service Node"])
    node2(["Collector Node"])
    node3{{"Otel Node"}}
    node4(["Dashboard Node"])
    node1 -->|"Emit Transition"| node2
    node2 -->|"Export Transition"| node3
    node3 -->|"Render Transition"| node4
```

## Monitoring

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Health Probe Status | Live Indicator | /health (200 OK) | Displays liveness and readiness probe status for API, DB, and cache |
| OpenTelemetry Waterfall Viewer | Click Trace | Distributed Trace | Visualizes request spans across API gateway, AstraFlow handlers, and SQL queries |
| Response Latency Histograms | Hover Graph | p95: 22ms | Plots p50, p95, and p99 response time percentiles over 1-minute windows |
| Transactional Outbox Queue | Inspect Table | 0 Pending | Monitors AstraFlow domain events queued in outbox for asynchronous dispatch |

### Monitoring

### Step 1: Monitoring

Health endpoint probes (/health, /health/ready), Serilog and Docker log streaming, Redis stats, and OpenTelemetry tracing.

<!-- Step 1: Probe Readiness Status -->
```bash
scripe health --ready
```

### Step 2: Monitoring

Health endpoint probes (/health, /health/ready), Serilog and Docker log streaming, Redis stats, and OpenTelemetry tracing.

<!-- Step 2: Stream Structured Logs -->
```bash
scripe logs backend --follow
```

### Step 3: Monitoring

Health endpoint probes (/health, /health/ready), Serilog and Docker log streaming, Redis stats, and OpenTelemetry tracing.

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
> **Monitoring**
> 
> Health endpoint probes (/health, /health/ready), Serilog and Docker log streaming, Redis stats, and OpenTelemetry tracing.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

