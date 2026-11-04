# Документация Live Ide

Полное архитектурное руководство и руководство по эксплуатации для liveIde в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для liveIde с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Preview]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Diff]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Canvas"])
    node2(["Узел Ast"])
    node3{{"Узел Monaco"}}
    node4(["Узел Disk"])
    node1 -->|"Переход Transform"| node2
    node2 -->|"Переход Stream"| node3
    node3 -->|"Переход Persist"| node4
```

## Документация Live Ide

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Target Stack Filter Tabs | Click Full / BE / FE | Full Stack | Filters file tree to show all files, backend C# only, or frontend TypeScript only |
| Diff Mode Toggle | Click 'AST Diff' | Live Preview | Switches from full file rendering to side-by-side on-disk diff inspection |
| Fuzzy File Search Input | Ctrl + P / Focus Input | All Files | Filters file tree dynamically by typing file path substrings |
| Status Badge: + NEW | Visual Tag | Green | Indicates file does not exist on disk and will be newly scaffolded |
| Status Badge: MOD | Visual Tag | Yellow | Indicates existing file will be modified with new registrations or methods |
| Status Badge: ON DISK | Visual Tag | Neutral | Indicates file already exists on physical disk and is unmodified in this session |
| Mermaid ERD Toolbar (+, -, 100%, Reset) | Toolbar Buttons | Interactive | Allows zooming and panning across the visual entity-relationship diagram |
| Copy Mermaid Markdown | Click Copy Button | Copies to Clipboard | Copies raw Mermaid markdown block for immediate pasting into PRs or docs |

### Документация Live Ide

### Step 1: Документация Live Ide

Полное архитектурное руководство и руководство по эксплуатации для liveIde в экосистеме SCRIPE.

<!-- Step 1: Filter File Tree -->
```bash
Select Target Stack: Backend Only
```

### Step 2: Документация Live Ide

Полное архитектурное руководство и руководство по эксплуатации для liveIde в экосистеме SCRIPE.

<!-- Step 2: Jump to Entity Configuration -->
```bash
Press Ctrl+P and type 'Config'
```

### Step 3: Документация Live Ide

Полное архитектурное руководство и руководство по эксплуатации для liveIde в экосистеме SCRIPE.

<!-- Step 3: Inspect In-Memory Diff -->
```bash
Toggle AST Diff Mode
```

### Step 4: Документация Live Ide

Полное архитектурное руководство и руководство по эксплуатации для liveIde в экосистеме SCRIPE.

<!-- Step 4: Review Visual Relational Map -->
```bash
Click 'View ERD' Modal
```

<!-- Domain/Entities/LIVEIDESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.LIVEIDE.Domain.Entities;

public class SampleLiveIdeEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Live Ide**
> 
> Полное архитектурное руководство и руководство по эксплуатации для liveIde в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

