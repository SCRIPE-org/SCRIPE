# Dashboard

Live 0–100 platform health score with sparkline history, module overview, activity feed, and one-click quick actions.

Deep architectural dive and developer guide for dashboard, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Health]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Telemetry]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Hub Node"])
    node2(["Metrics Node"])
    node3{{"Workers Node"}}
    node4(["Health Node"])
    node1 -->|"Poll Transition"| node2
    node2 -->|"Stream Transition"| node3
    node3 -->|"Probe Transition"| node4
```

## Dashboard

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Total Modules Metric Card | Hover / Click | 14 Modules | Shows total registered modules; clicking jumps directly to Module Catalog |
| Pending Migrations Card | Hover / Click | 0 Pending (Green) | Highlights unapplied EF Core migrations; clicking opens Database Manager |
| Service Status Pill: API | Hover / Toggle | Port 5001 (Healthy) | Shows liveness status; provides quick restart and log streaming actions |
| Service Status Pill: Web | Hover / Toggle | Port 3000 (Healthy) | Shows Next.js dev server status; provides port collision detection |
| Recent Activity Stream | Scroll / Filter | Chronological | Audit log of all scaffolding events, migrations, and CLI executions |
| Quick Action Bar | Click Shortcut | Always Visible | One-click shortcuts to scaffold modules, run check, or launch migrations |

### Dashboard

### Step 1: Dashboard

Live 0–100 platform health score with sparkline history, module overview, activity feed, and one-click quick actions.

<!-- Step 1: Run Environment Diagnostics -->
```bash
scripe doctor --full
```

### Step 2: Dashboard

Live 0–100 platform health score with sparkline history, module overview, activity feed, and one-click quick actions.

<!-- Step 2: Launch Full Development Stack -->
```bash
scripe dev all
```

### Step 3: Dashboard

Live 0–100 platform health score with sparkline history, module overview, activity feed, and one-click quick actions.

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
> **Dashboard**
> 
> Live 0–100 platform health score with sparkline history, module overview, activity feed, and one-click quick actions.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

