# Документация Quality Arch

Полное архитектурное руководство и руководство по эксплуатации для qualityArch в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для qualityArch с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Ast]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Heat]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Rules"])
    node2(["Узел Parser"])
    node3{{"Узел Gate"}}
    node4(["Узел Report"])
    node1 -->|"Переход Lint"| node2
    node2 -->|"Переход Enforce"| node3
    node3 -->|"Переход Map"| node4
```

## Документация Quality Arch

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Clean Architecture Rule Visualizer | Inspect Grid | 5 Invariants | Enforces 4-layer dependency model: Domain -> App -> Infra -> WebAPI |
| Roslyn / Oxlint Diagnostics List | Click Violation | 0 Errors | Displays prohibited imports, direct DbContext queries, and unhandled throws |
| Architectural Health Gauge | Circular Meter | 100% Score | Real-time health metric calculated from code complexity and rule compliance |
| Auto-Fix All Violations CTA | Click Button | Automated | Applies automatic code refactoring to resolve formatting and namespace rules |

### Документация Quality Arch

### Step 1: Документация Quality Arch

Полное архитектурное руководство и руководство по эксплуатации для qualityArch в экосистеме SCRIPE.

<!-- Step 1: Validate Clean Architecture -->
```bash
scripe arch-check
```

### Step 2: Документация Quality Arch

Полное архитектурное руководство и руководство по эксплуатации для qualityArch в экосистеме SCRIPE.

<!-- Step 2: Run Monorepo Linter -->
```bash
scripe lint --fix
```

### Step 3: Документация Quality Arch

Полное архитектурное руководство и руководство по эксплуатации для qualityArch в экосистеме SCRIPE.

<!-- Step 3: Verify Code Formatting -->
```bash
scripe format --check
```

<!-- Domain/Entities/QUALITYARCHSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.QUALITYARCH.Domain.Entities;

public class SampleQualityArchEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Quality Arch**
> 
> Полное архитектурное руководство и руководство по эксплуатации для qualityArch в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

