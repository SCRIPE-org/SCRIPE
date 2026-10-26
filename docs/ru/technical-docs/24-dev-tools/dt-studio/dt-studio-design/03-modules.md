# Документация Modules

Полное архитектурное руководство и руководство по эксплуатации для modules в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для modules с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Graph]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Scaff]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Domain"])
    node2(["Узел App"])
    node3{{"Узел Infra"}}
    node4(["Узел Web"])
    node1 -->|"Переход Ddd"| node2
    node2 -->|"Переход Dispatch"| node3
    node3 -->|"Переход Impl"| node4
```

## Документация Modules

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Search Modules Filter | Typing in search bar | Empty | Filters module grid instantly by name, schema, or tags |
| Scope Dropdown Filter | Select Option | All Scopes | Filters modules by TenantOnly, PlatformOnly, or Both |
| New Module CTA Button | Click Button | Opens Wizard | Launches 4-step wizard to scaffold backend and frontend architecture |
| Layer Badges (5-Pill Stack) | Hover Tooltip | Verified | Inspects existence of Domain, Application, Infra, WebAPI, and Frontend |
| Open in Schema Canvas | Click Button | Canvas View | Loads all module entities directly onto the React Flow diagram stage |
| Unwire Module Action | Click 'Delete Module' | Confirmation Modal | Safely unbinds module from .slnx, API, and DI with full rollback guard |

### Документация Modules

### Step 1: Документация Modules

Полное архитектурное руководство и руководство по эксплуатации для modules в экосистеме SCRIPE.

<!-- Step 1: Scaffold Invoicing Domain -->
```bash
scripe new-module Invoicing --workspace billing
```

### Step 2: Документация Modules

Полное архитектурное руководство и руководство по эксплуатации для modules в экосистеме SCRIPE.

<!-- Step 2: Add Root Entity CRUD -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required,Amount:decimal"
```

### Step 3: Документация Modules

Полное архитектурное руководство и руководство по эксплуатации для modules в экосистеме SCRIPE.

<!-- Step 3: Generate Multi-DB Migrations -->
```bash
scripe db add-migration InitialInvoicing -m Invoicing
```

<!-- Domain/Entities/MODULESSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.MODULES.Domain.Entities;

public class SampleModulesEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Modules**
> 
> Полное архитектурное руководство и руководство по эксплуатации для modules в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

