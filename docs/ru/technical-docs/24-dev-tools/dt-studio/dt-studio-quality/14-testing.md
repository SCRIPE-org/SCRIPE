# Документация Testing

Полное архитектурное руководство и руководство по эксплуатации для testing в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для testing с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Run]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [E2e]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Runner"])
    node2(["Узел Vitest"])
    node3{{"Узел Playwright"}}
    node4(["Узел Coverage"])
    node1 -->|"Переход Unit"| node2
    node2 -->|"Переход E2e"| node3
    node3 -->|"Переход Report"| node4
```

## Документация Testing

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Test Suite Tabs | Click Suite Tab | All Tests (14) | Filters test runner by Unit Tests, Integration Tests, Vitest, or Playwright E2E |
| Run All Tests CTA | Click Button / Hotkey | Armed | Executes entire monorepo test suite with live terminal progress stream |
| Watch Mode Toggle | Click Switch | Disabled | Re-runs relevant test files automatically when saving code changes |
| Coverage Percentage Bars | Inspect Bar | 88.4% Line | Displays Line, Branch, and Method code coverage metrics per module |
| Failed Test Diagnostics Drawer | Click Error | Stack Trace | Opens detailed failure assertion with clickable file links directly to source |

### Документация Testing

### Step 1: Документация Testing

Полное архитектурное руководство и руководство по эксплуатации для testing в экосистеме SCRIPE.

<!-- Step 1: Run xUnit Backend Tests -->
```bash
scripe test backend
```

### Step 2: Документация Testing

Полное архитектурное руководство и руководство по эксплуатации для testing в экосистеме SCRIPE.

<!-- Step 2: Run Vitest Frontend Tests -->
```bash
scripe test frontend
```

### Step 3: Документация Testing

Полное архитектурное руководство и руководство по эксплуатации для testing в экосистеме SCRIPE.

<!-- Step 3: Run Playwright Browser E2E -->
```bash
scripe e2e --headed
```

<!-- Domain/Entities/TESTINGSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TESTING.Domain.Entities;

public class SampleTestingEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Testing**
> 
> Полное архитектурное руководство и руководство по эксплуатации для testing в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

