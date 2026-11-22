# Документация Engine Api

Полное архитектурное руководство и руководство по эксплуатации для engineApi в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для engineApi с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Rest]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Ws]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Client"])
    node2(["Узел Rest"])
    node3{{"Узел Ws"}}
    node4(["Узел Dispatcher"])
    node1 -->|"Переход Http"| node2
    node2 -->|"Переход Bidirectional"| node3
    node3 -->|"Переход Handle"| node4
```

## Документация Engine Api

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| REST API Endpoints Table | Inspect Specs | GET/POST/PUT | Documents /api/workspace, /api/scaffold, /api/diff, and /api/process |
| WebSocket JSON-RPC 2.0 Bus | Inspect Protocol | ws://:4201/rpc | Details real-time terminal streaming, process exits, and file change events |
| X-Studio-Token Security Header | Inspect Header | Single-Use Secret | Secures local daemon communication against unauthorized browser requests |
| Virtual Filesystem Sandbox | Inspect Layer | In-Memory AST | Documents the in-memory compiler isolating changes until explicit user apply |

### Документация Engine Api

### Step 1: Документация Engine Api

Полное архитектурное руководство и руководство по эксплуатации для engineApi в экосистеме SCRIPE.

<!-- Step 1: Query Workspace State -->
```bash
curl http://localhost:4201/api/workspace
```

### Step 2: Документация Engine Api

Полное архитектурное руководство и руководство по эксплуатации для engineApi в экосистеме SCRIPE.

<!-- Step 2: Connect WebSocket RPC -->
```bash
wscat -c ws://localhost:4201/rpc
```

### Step 3: Документация Engine Api

Полное архитектурное руководство и руководство по эксплуатации для engineApi в экосистеме SCRIPE.

<!-- Step 3: Compute AST Diff -->
```bash
curl -X POST http://localhost:4201/api/diff
```

<!-- Domain/Entities/ENGINEAPISample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.ENGINEAPI.Domain.Entities;

public class SampleEngineApiEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Engine Api**
> 
> Полное архитектурное руководство и руководство по эксплуатации для engineApi в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

