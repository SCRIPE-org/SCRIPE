# Документация Database

Полное архитектурное руководство и руководство по эксплуатации для database в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для database с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Mig]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Seed]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Ui"])
    node2(["Узел Ef"])
    node3{{"Узел Pg"}}
    node4(["Узел SqlServer"])
    node1 -->|"Переход Plan"| node2
    node2 -->|"Переход Migrate"| node3
    node3 -->|"Переход Plan"| node4
```

## Документация Database

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Provider Selector | Toggle PG / MSSQL / Oracle | PostgreSQL | Switches target EF Core database engine and schema dialect |
| Migration Stepper Timeline | Scroll / Inspect | Chronological | Displays historical migrations with status (Applied green / Pending yellow) |
| Add Migration CTA | Click Button | Modal Open | Prompts for PascalCase migration name and runs dotnet ef migrations add |
| Update Database Button | Click 'Update Database' | Safety Armed | Executes scripe db update applying pending migrations with zero-downtime |
| Run Seeders Drawer | Click 'Seed Data' | Drawer Open | Triggers production system seeders, dev sample data seeders, or reset seeders |
| Backup / Restore Modal | Click 'Backup Manager' | Modal Open | Creates compressed SQL dump archive or restores snapshot with one click |

### Документация Database

### Step 1: Документация Database

Полное архитектурное руководство и руководство по эксплуатации для database в экосистеме SCRIPE.

<!-- Step 1: Scaffold Migration -->
```bash
scripe db add-migration AddInvoiceLineItems -m Billing
```

### Step 2: Документация Database

Полное архитектурное руководство и руководство по эксплуатации для database в экосистеме SCRIPE.

<!-- Step 2: Apply Pending Migration -->
```bash
scripe db update -m Billing --no-build
```

### Step 3: Документация Database

Полное архитектурное руководство и руководство по эксплуатации для database в экосистеме SCRIPE.

<!-- Step 3: Seed Development Fixtures -->
```bash
scripe db seed --dev -m Billing
```

<!-- Domain/Entities/DATABASESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.DATABASE.Domain.Entities;

public class SampleDatabaseEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Database**
> 
> Полное архитектурное руководство и руководство по эксплуатации для database в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

