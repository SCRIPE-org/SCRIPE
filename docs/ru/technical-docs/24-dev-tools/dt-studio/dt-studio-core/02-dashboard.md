# Документация Dashboard

Полное архитектурное руководство и руководство по эксплуатации для dashboard в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для dashboard с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Health]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Telemetry]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Hub"])
    node2(["Узел Metrics"])
    node3{{"Узел Workers"}}
    node4(["Узел Health"])
    node1 -->|"Переход Poll"| node2
    node2 -->|"Переход Stream"| node3
    node3 -->|"Переход Probe"| node4
```

## Документация Dashboard

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Total Modules Metric Card | Hover / Click | 14 Modules | Shows total registered modules; clicking jumps directly to Module Catalog |
| Pending Migrations Card | Hover / Click | 0 Pending (Green) | Highlights unapplied EF Core migrations; clicking opens Database Manager |
| Service Status Pill: API | Hover / Toggle | Port 5001 (Healthy) | Shows liveness status; provides quick restart and log streaming actions |
| Service Status Pill: Web | Hover / Toggle | Port 3000 (Healthy) | Shows Next.js dev server status; provides port collision detection |
| Recent Activity Stream | Scroll / Filter | Chronological | Audit log of all scaffolding events, migrations, and CLI executions |
| Quick Action Bar | Click Shortcut | Always Visible | One-click shortcuts to scaffold modules, run check, or launch migrations |

### Документация Dashboard

### Step 1: Документация Dashboard

Полное архитектурное руководство и руководство по эксплуатации для dashboard в экосистеме SCRIPE.

<!-- Step 1: Run Environment Diagnostics -->
```bash
scripe doctor --full
```

### Step 2: Документация Dashboard

Полное архитектурное руководство и руководство по эксплуатации для dashboard в экосистеме SCRIPE.

<!-- Step 2: Launch Full Development Stack -->
```bash
scripe dev all
```

### Step 3: Документация Dashboard

Полное архитектурное руководство и руководство по эксплуатации для dashboard в экосистеме SCRIPE.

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
> **Документация Dashboard**
> 
> Полное архитектурное руководство и руководство по эксплуатации для dashboard в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

