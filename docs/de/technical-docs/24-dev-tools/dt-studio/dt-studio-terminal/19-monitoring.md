# Monitoring Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für monitoring im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für monitoring mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Trace]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Metrics]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Service-Knoten"])
    node2(["Collector-Knoten"])
    node3{{"Otel-Knoten"}}
    node4(["Dashboard-Knoten"])
    node1 -->|"Emit-Übergang"| node2
    node2 -->|"Export-Übergang"| node3
    node3 -->|"Render-Übergang"| node4
```

## Monitoring Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Health Probe Status | Live Indicator | /health (200 OK) | Displays liveness and readiness probe status for API, DB, and cache |
| OpenTelemetry Waterfall Viewer | Click Trace | Distributed Trace | Visualizes request spans across API gateway, AstraFlow handlers, and SQL queries |
| Response Latency Histograms | Hover Graph | p95: 22ms | Plots p50, p95, and p99 response time percentiles over 1-minute windows |
| Transactional Outbox Queue | Inspect Table | 0 Pending | Monitors AstraFlow domain events queued in outbox for asynchronous dispatch |

### Monitoring Dokumentation

### Step 1: Monitoring Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für monitoring im SCRIPE-Ökosystem.

<!-- Step 1: Probe Readiness Status -->
```bash
scripe health --ready
```

### Step 2: Monitoring Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für monitoring im SCRIPE-Ökosystem.

<!-- Step 2: Stream Structured Logs -->
```bash
scripe logs backend --follow
```

### Step 3: Monitoring Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für monitoring im SCRIPE-Ökosystem.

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
> **Monitoring Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für monitoring im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

