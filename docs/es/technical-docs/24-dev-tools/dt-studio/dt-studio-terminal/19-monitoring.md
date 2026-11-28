# Documentación de Monitoring

Referencia arquitectónica y manual operativo completo para monitoring dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para monitoring, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Trace]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Metrics]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Service"])
    node2(["Nodo Collector"])
    node3{{"Nodo Otel"}}
    node4(["Nodo Dashboard"])
    node1 -->|"Transición Emit"| node2
    node2 -->|"Transición Export"| node3
    node3 -->|"Transición Render"| node4
```

## Documentación de Monitoring

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Health Probe Status | Live Indicator | /health (200 OK) | Displays liveness and readiness probe status for API, DB, and cache |
| OpenTelemetry Waterfall Viewer | Click Trace | Distributed Trace | Visualizes request spans across API gateway, AstraFlow handlers, and SQL queries |
| Response Latency Histograms | Hover Graph | p95: 22ms | Plots p50, p95, and p99 response time percentiles over 1-minute windows |
| Transactional Outbox Queue | Inspect Table | 0 Pending | Monitors AstraFlow domain events queued in outbox for asynchronous dispatch |

### Documentación de Monitoring

### Step 1: Documentación de Monitoring

Referencia arquitectónica y manual operativo completo para monitoring dentro del ecosistema SCRIPE.

<!-- Step 1: Probe Readiness Status -->
```bash
scripe health --ready
```

### Step 2: Documentación de Monitoring

Referencia arquitectónica y manual operativo completo para monitoring dentro del ecosistema SCRIPE.

<!-- Step 2: Stream Structured Logs -->
```bash
scripe logs backend --follow
```

### Step 3: Documentación de Monitoring

Referencia arquitectónica y manual operativo completo para monitoring dentro del ecosistema SCRIPE.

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
> **Documentación de Monitoring**
> 
> Referencia arquitectónica y manual operativo completo para monitoring dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

