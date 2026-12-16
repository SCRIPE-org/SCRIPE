# Документация Overview

Полное архитектурное руководство и руководство по эксплуатации для overview в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для overview с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Start]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Daemon]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Ui"])
    node2(["Узел Ipc"])
    node3{{"Узел Engine"}}
    node4(["Узел Monorepo"])
    node1 -->|"Переход Ws"| node2
    node2 -->|"Переход Rpc"| node3
    node3 -->|"Переход Fs"| node4
```

## Документация Overview

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Global Command Palette | Ctrl + K / Cmd + K | Hidden | Fuzzy search across 88 static commands, generators, blueprints, and dynamic workspace modules |
| Live IDE File Search | Ctrl + P / Cmd + P | Focused | Filters AST preview file tree by relative path with nearest substring matching |
| Target Stack Tabs | Tab Click (Full/BE/FE) | Full Stack | Filters file tree to show both, backend-only (.cs), or frontend-only (.ts/.tsx) |
| Mermaid ERD Modal | Click 'View ERD' | Closed | Opens interactive zoomable entity-relationship diagram with markdown copy button |
| Auto-Layout Canvas | Shift + L | Manual | Executes Dagre layout algorithm to organize entity nodes without overlapping edges |
| Apply Changes to Disk | Click 'Apply Changes' | Safety Guarded | Flushes sandboxed in-memory AST modifications to disk with automatic git staging |

### Документация Overview

### Step 1: Документация Overview

Полное архитектурное руководство и руководство по эксплуатации для overview в экосистеме SCRIPE.

<!-- Step 1: Launch Studio Daemon & UI -->
```bash
scripe studio --dev
```

### Step 2: Документация Overview

Полное архитектурное руководство и руководство по эксплуатации для overview в экосистеме SCRIPE.

<!-- Step 2: Scaffold Initial Domain Module -->
```bash
scripe new-module Logistics --workspace logistics
```

### Step 3: Документация Overview

Полное архитектурное руководство и руководство по эксплуатации для overview в экосистеме SCRIPE.

<!-- Step 3: Universal Quality Gate Verification -->
```bash
scripe check --quick
```

<!-- Domain/Entities/OVERVIEWSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.OVERVIEW.Domain.Entities;

public class SampleOverviewEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Overview**
> 
> Полное архитектурное руководство и руководство по эксплуатации для overview в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

