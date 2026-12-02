# Documentation Monitoring

Référence architecturale et manuel opérationnel complet pour monitoring au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour monitoring, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Trace]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Metrics]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Service"])
    node2(["Nœud Collector"])
    node3{{"Nœud Otel"}}
    node4(["Nœud Dashboard"])
    node1 -->|"Transition Emit"| node2
    node2 -->|"Transition Export"| node3
    node3 -->|"Transition Render"| node4
```

## Documentation Monitoring

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Health Probe Status | Live Indicator | /health (200 OK) | Displays liveness and readiness probe status for API, DB, and cache |
| OpenTelemetry Waterfall Viewer | Click Trace | Distributed Trace | Visualizes request spans across API gateway, AstraFlow handlers, and SQL queries |
| Response Latency Histograms | Hover Graph | p95: 22ms | Plots p50, p95, and p99 response time percentiles over 1-minute windows |
| Transactional Outbox Queue | Inspect Table | 0 Pending | Monitors AstraFlow domain events queued in outbox for asynchronous dispatch |

### Documentation Monitoring

### Step 1: Documentation Monitoring

Référence architecturale et manuel opérationnel complet pour monitoring au sein de l'écosystème SCRIPE.

<!-- Step 1: Probe Readiness Status -->
```bash
scripe health --ready
```

### Step 2: Documentation Monitoring

Référence architecturale et manuel opérationnel complet pour monitoring au sein de l'écosystème SCRIPE.

<!-- Step 2: Stream Structured Logs -->
```bash
scripe logs backend --follow
```

### Step 3: Documentation Monitoring

Référence architecturale et manuel opérationnel complet pour monitoring au sein de l'écosystème SCRIPE.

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
> **Documentation Monitoring**
> 
> Référence architecturale et manuel opérationnel complet pour monitoring au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

