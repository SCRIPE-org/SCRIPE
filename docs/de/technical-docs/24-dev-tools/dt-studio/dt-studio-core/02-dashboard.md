# Dashboard Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für dashboard im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für dashboard mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Health]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Telemetry]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Hub-Knoten"])
    node2(["Metrics-Knoten"])
    node3{{"Workers-Knoten"}}
    node4(["Health-Knoten"])
    node1 -->|"Poll-Übergang"| node2
    node2 -->|"Stream-Übergang"| node3
    node3 -->|"Probe-Übergang"| node4
```

## Dashboard Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Total Modules Metric Card | Hover / Click | 14 Modules | Shows total registered modules; clicking jumps directly to Module Catalog |
| Pending Migrations Card | Hover / Click | 0 Pending (Green) | Highlights unapplied EF Core migrations; clicking opens Database Manager |
| Service Status Pill: API | Hover / Toggle | Port 5001 (Healthy) | Shows liveness status; provides quick restart and log streaming actions |
| Service Status Pill: Web | Hover / Toggle | Port 3000 (Healthy) | Shows Next.js dev server status; provides port collision detection |
| Recent Activity Stream | Scroll / Filter | Chronological | Audit log of all scaffolding events, migrations, and CLI executions |
| Quick Action Bar | Click Shortcut | Always Visible | One-click shortcuts to scaffold modules, run check, or launch migrations |

### Dashboard Dokumentation

### Step 1: Dashboard Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für dashboard im SCRIPE-Ökosystem.

<!-- Step 1: Run Environment Diagnostics -->
```bash
scripe doctor --full
```

### Step 2: Dashboard Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für dashboard im SCRIPE-Ökosystem.

<!-- Step 2: Launch Full Development Stack -->
```bash
scripe dev all
```

### Step 3: Dashboard Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für dashboard im SCRIPE-Ökosystem.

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
> **Dashboard Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für dashboard im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

