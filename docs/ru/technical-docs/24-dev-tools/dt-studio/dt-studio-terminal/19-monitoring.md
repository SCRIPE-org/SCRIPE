# Документация Monitoring

Полное архитектурное руководство и руководство по эксплуатации для monitoring в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для monitoring с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Trace]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Metrics]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Service"])
    node2(["Узел Collector"])
    node3{{"Узел Otel"}}
    node4(["Узел Dashboard"])
    node1 -->|"Переход Emit"| node2
    node2 -->|"Переход Export"| node3
    node3 -->|"Переход Render"| node4
```

## Документация Monitoring

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Health Probe Status | Live Indicator | /health (200 OK) | Displays liveness and readiness probe status for API, DB, and cache |
| OpenTelemetry Waterfall Viewer | Click Trace | Distributed Trace | Visualizes request spans across API gateway, AstraFlow handlers, and SQL queries |
| Response Latency Histograms | Hover Graph | p95: 22ms | Plots p50, p95, and p99 response time percentiles over 1-minute windows |
| Transactional Outbox Queue | Inspect Table | 0 Pending | Monitors AstraFlow domain events queued in outbox for asynchronous dispatch |

### Документация Monitoring

### Step 1: Документация Monitoring

Полное архитектурное руководство и руководство по эксплуатации для monitoring в экосистеме SCRIPE.

<!-- Step 1: Probe Readiness Status -->
```bash
scripe health --ready
```

### Step 2: Документация Monitoring

Полное архитектурное руководство и руководство по эксплуатации для monitoring в экосистеме SCRIPE.

<!-- Step 2: Stream Structured Logs -->
```bash
scripe logs backend --follow
```

### Step 3: Документация Monitoring

Полное архитектурное руководство и руководство по эксплуатации для monitoring в экосистеме SCRIPE.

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
> **Документация Monitoring**
> 
> Полное архитектурное руководство и руководство по эксплуатации для monitoring в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

