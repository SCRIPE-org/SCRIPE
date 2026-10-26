# Документация Servers

Полное архитектурное руководство и руководство по эксплуатации для servers в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для servers с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Restart]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Super]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Super"])
    node2(["Узел Api"])
    node3{{"Узел Web"}}
    node4(["Узел Docs"])
    node1 -->|"Переход Watch"| node2
    node2 -->|"Переход Watch"| node3
    node3 -->|"Переход Watch"| node4
```

## Документация Servers

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Process Card: Backend API | Click Restart / Stop | Port 5001 (Running) | Controls dotnet watch process running ASP.NET Core API with hot-reload |
| Process Card: Frontend Portal | Click Restart / Stop | Port 3000 (Running) | Controls Next.js Turbopack development server with React Fast Refresh |
| Process Card: Docs Portal | Click Restart / Stop | Port 3002 (Running) | Controls Next.js documentation portal server |
| Process Card: Studio Engine | Click Restart | Port 4201 (Daemon) | Controls Node.js Studio RPC daemon and WebSocket terminal stream |
| Port Conflict Guard | Alert Banner | Automated | Detects rogue processes occupying required ports and offers one-click termination |
| Live Terminal Stream Tab | Click Tab | Console Output | Streams stdout and stderr logs for each process with pause and clear controls |

### Документация Servers

### Step 1: Документация Servers

Полное архитектурное руководство и руководство по эксплуатации для servers в экосистеме SCRIPE.

<!-- Step 1: Start Backend in Watch Mode -->
```bash
scripe dev backend
```

### Step 2: Документация Servers

Полное архитектурное руководство и руководство по эксплуатации для servers в экосистеме SCRIPE.

<!-- Step 2: Start Frontend with Turbopack -->
```bash
scripe dev frontend
```

### Step 3: Документация Servers

Полное архитектурное руководство и руководство по эксплуатации для servers в экосистеме SCRIPE.

<!-- Step 3: Launch Full Orchestrated Stack -->
```bash
scripe dev all
```

<!-- Domain/Entities/SERVERSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.SERVERS.Domain.Entities;

public class SampleServersEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Servers**
> 
> Полное архитектурное руководство и руководство по эксплуатации для servers в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

