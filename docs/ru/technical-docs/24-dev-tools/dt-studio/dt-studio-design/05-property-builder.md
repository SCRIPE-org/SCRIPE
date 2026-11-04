# Документация Prop Builder

Полное архитектурное руководство и руководство по эксплуатации для propBuilder в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для propBuilder с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Dsl]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Bitwise]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Input"])
    node2(["Узел Dsl"])
    node3{{"Узел Validators"}}
    node4(["Узел Entity"])
    node1 -->|"Переход Parse"| node2
    node2 -->|"Переход Infer"| node3
    node3 -->|"Переход Emit"| node4
```

## Документация Prop Builder

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Primitive Type Dropdown | Select string/int/decimal/etc. | string | Maps selected primitive to C# CLR type, TypeScript interface, and SQL data type |
| Required Modifier Checkbox | Click Checkbox | Unchecked | Emits FluentValidation .NotEmpty(), EF .IsRequired(), and non-null TS property |
| Max / Min Bound Inputs | Enter numeric values | Empty | Sets SQL nvarchar(max) length, decimal precision(18,2), or integer range bounds |
| Enum Mode: Single vs Flags | Toggle Segment | Single | Switches between sequential values (0, 1, 2) and [Flags] bitwise powers of two (1, 2, 4, 8) |
| Auto-Sequence Token Input | Enter token pattern | Empty | Supports tokens {YYYY}, {MM}, {DD}, and {SEQ:6} for automatic reference number generation |
| Composite SQL Index Builder | Multi-Select Columns | None | Creates composite index with optional SQL filter preset like [IsDeleted] = 0 |

### Документация Prop Builder

### Step 1: Документация Prop Builder

Полное архитектурное руководство и руководство по эксплуатации для propBuilder в экосистеме SCRIPE.

<!-- Step 1: Add Constrained String -->
```bash
Title:string:required:max(120)
```

### Step 2: Документация Prop Builder

Полное архитектурное руководство и руководство по эксплуатации для propBuilder в экосистеме SCRIPE.

<!-- Step 2: Add Financial Decimal -->
```bash
Amount:decimal:required
```

### Step 3: Документация Prop Builder

Полное архитектурное руководство и руководство по эксплуатации для propBuilder в экосистеме SCRIPE.

<!-- Step 3: Add Strongly-Typed Enum -->
```bash
Status:enum(Draft=0,Sent=1,Paid=2)
```

<!-- Domain/Entities/PROPBUILDERSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.PROPBUILDER.Domain.Entities;

public class SamplePropBuilderEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Prop Builder**
> 
> Полное архитектурное руководство и руководство по эксплуатации для propBuilder в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

