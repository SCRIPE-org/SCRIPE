# Documentación de Dashboard

Referencia arquitectónica y manual operativo completo para dashboard dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para dashboard, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Health]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Telemetry]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Hub"])
    node2(["Nodo Metrics"])
    node3{{"Nodo Workers"}}
    node4(["Nodo Health"])
    node1 -->|"Transición Poll"| node2
    node2 -->|"Transición Stream"| node3
    node3 -->|"Transición Probe"| node4
```

## Documentación de Dashboard

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Total Modules Metric Card | Hover / Click | 14 Modules | Shows total registered modules; clicking jumps directly to Module Catalog |
| Pending Migrations Card | Hover / Click | 0 Pending (Green) | Highlights unapplied EF Core migrations; clicking opens Database Manager |
| Service Status Pill: API | Hover / Toggle | Port 5001 (Healthy) | Shows liveness status; provides quick restart and log streaming actions |
| Service Status Pill: Web | Hover / Toggle | Port 3000 (Healthy) | Shows Next.js dev server status; provides port collision detection |
| Recent Activity Stream | Scroll / Filter | Chronological | Audit log of all scaffolding events, migrations, and CLI executions |
| Quick Action Bar | Click Shortcut | Always Visible | One-click shortcuts to scaffold modules, run check, or launch migrations |

### Documentación de Dashboard

### Step 1: Documentación de Dashboard

Referencia arquitectónica y manual operativo completo para dashboard dentro del ecosistema SCRIPE.

<!-- Step 1: Run Environment Diagnostics -->
```bash
scripe doctor --full
```

### Step 2: Documentación de Dashboard

Referencia arquitectónica y manual operativo completo para dashboard dentro del ecosistema SCRIPE.

<!-- Step 2: Launch Full Development Stack -->
```bash
scripe dev all
```

### Step 3: Documentación de Dashboard

Referencia arquitectónica y manual operativo completo para dashboard dentro del ecosistema SCRIPE.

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
> **Documentación de Dashboard**
> 
> Referencia arquitectónica y manual operativo completo para dashboard dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

