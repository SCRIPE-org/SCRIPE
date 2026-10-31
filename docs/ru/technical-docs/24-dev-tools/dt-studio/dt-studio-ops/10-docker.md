# Документация Docker

Полное архитектурное руководство и руководство по эксплуатации для docker в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для docker с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Topology]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Volumes]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Studio"])
    node2(["Узел Socket"])
    node3{{"Узел Compose"}}
    node4(["Узел Swarm"])
    node1 -->|"Переход Api"| node2
    node2 -->|"Переход Deploy"| node3
    node3 -->|"Переход Orch"| node4
```

## Документация Docker

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Docker Compose Grid | Inspect Cards | 6 Containers | Displays api, frontend, postgres, redis, seq, and mailhog services |
| Container State Pill | Hover Tooltip | Green (Up) | Shows container status, CPU percentage, memory consumption, and restart count |
| Port Bindings Matrix | Inspect Cell | 5432:5432, 6379:6379 | Displays exposed container ports mapped to localhost interfaces |
| Global Docker Up / Down | Click Toolbar CTA | Ready | Executes docker compose up -d or docker compose down with volume guards |
| Service Restart Action | Click Card Menu | Per Container | Restarts individual container without disrupting adjacent infrastructure |
| Live Log Stream Console | Click 'View Logs' | Streaming | Streams docker container logs with search filter, pause, and auto-scroll |

### Документация Docker

### Step 1: Документация Docker

Полное архитектурное руководство и руководство по эксплуатации для docker в экосистеме SCRIPE.

<!-- Step 1: Launch Infrastructure Containers -->
```bash
scripe docker up
```

### Step 2: Документация Docker

Полное архитектурное руководство и руководство по эксплуатации для docker в экосистеме SCRIPE.

<!-- Step 2: Inspect Live API Logs -->
```bash
scripe docker logs backend
```

### Step 3: Документация Docker

Полное архитектурное руководство и руководство по эксплуатации для docker в экосистеме SCRIPE.

<!-- Step 3: Cleanly Stop Environment -->
```bash
scripe docker down
```

<!-- Domain/Entities/DOCKERSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.DOCKER.Domain.Entities;

public class SampleDockerEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Docker**
> 
> Полное архитектурное руководство и руководство по эксплуатации для docker в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

