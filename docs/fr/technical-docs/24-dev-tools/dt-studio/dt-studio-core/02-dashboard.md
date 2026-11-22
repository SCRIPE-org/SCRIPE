# Documentation Dashboard

Référence architecturale et manuel opérationnel complet pour dashboard au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour dashboard, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Health]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Telemetry]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Hub"])
    node2(["Nœud Metrics"])
    node3{{"Nœud Workers"}}
    node4(["Nœud Health"])
    node1 -->|"Transition Poll"| node2
    node2 -->|"Transition Stream"| node3
    node3 -->|"Transition Probe"| node4
```

## Documentation Dashboard

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Total Modules Metric Card | Hover / Click | 14 Modules | Shows total registered modules; clicking jumps directly to Module Catalog |
| Pending Migrations Card | Hover / Click | 0 Pending (Green) | Highlights unapplied EF Core migrations; clicking opens Database Manager |
| Service Status Pill: API | Hover / Toggle | Port 5001 (Healthy) | Shows liveness status; provides quick restart and log streaming actions |
| Service Status Pill: Web | Hover / Toggle | Port 3000 (Healthy) | Shows Next.js dev server status; provides port collision detection |
| Recent Activity Stream | Scroll / Filter | Chronological | Audit log of all scaffolding events, migrations, and CLI executions |
| Quick Action Bar | Click Shortcut | Always Visible | One-click shortcuts to scaffold modules, run check, or launch migrations |

### Documentation Dashboard

### Step 1: Documentation Dashboard

Référence architecturale et manuel opérationnel complet pour dashboard au sein de l'écosystème SCRIPE.

<!-- Step 1: Run Environment Diagnostics -->
```bash
scripe doctor --full
```

### Step 2: Documentation Dashboard

Référence architecturale et manuel opérationnel complet pour dashboard au sein de l'écosystème SCRIPE.

<!-- Step 2: Launch Full Development Stack -->
```bash
scripe dev all
```

### Step 3: Documentation Dashboard

Référence architecturale et manuel opérationnel complet pour dashboard au sein de l'écosystème SCRIPE.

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
> **Documentation Dashboard**
> 
> Référence architecturale et manuel opérationnel complet pour dashboard au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

