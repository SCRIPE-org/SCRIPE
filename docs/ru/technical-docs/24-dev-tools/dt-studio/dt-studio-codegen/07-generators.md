# Документация Generators

Полное архитектурное руководство и руководство по эксплуатации для generators в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для generators с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Catalog]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Evolve]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Wizard"])
    node2(["Узел Templates"])
    node3{{"Узел Generator"}}
    node4(["Узел Artifacts"])
    node1 -->|"Переход Select"| node2
    node2 -->|"Переход Compile"| node3
    node3 -->|"Переход Emit"| node4
```

## Документация Generators

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Generator Catalog Grid | Click Card | 26 Catalog Generators | Split-screen live preview (/api/generators/catalog, /preview, /run) via @scripe/codegen across Backend, Frontend, and Quality |
| Interactive Wizard Form | Input Fields | Default Form | Provides field validation and auto-generates CLI command preview in real-time |
| CLI Command Mirror | Select / Copy | Read-Only Preview | Displays the exact scripe command that will execute for complete auditability |
| Dry-Run Safety Toggle | Click Switch | Enabled | Runs generator in virtual AST memory to inspect preview before committing to disk |
| Execute Generator CTA | Click Button | Armed | Executes generator via Studio Engine daemon and displays terminal output stream |

### Документация Generators

### Step 1: Документация Generators

Полное архитектурное руководство и руководство по эксплуатации для generators в экосистеме SCRIPE.

<!-- Step 1: Pick Generator Template -->
```bash
Select 'CRUD Slice' Generator
```

### Step 2: Документация Generators

Полное архитектурное руководство и руководство по эксплуатации для generators в экосистеме SCRIPE.

<!-- Step 2: Specify Domain Details -->
```bash
Fill Module: Venue, Entity: Court
```

### Step 3: Документация Generators

Полное архитектурное руководство и руководство по эксплуатации для generators в экосистеме SCRIPE.

<!-- Step 3: Review In-Memory AST -->
```bash
Click 'Dry Run Preview'
```

<!-- Domain/Entities/GENERATORSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.GENERATORS.Domain.Entities;

public class SampleGeneratorsEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Generators**
> 
> Полное архитектурное руководство и руководство по эксплуатации для generators в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

