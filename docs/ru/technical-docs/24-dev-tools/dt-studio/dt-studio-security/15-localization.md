# Документация Localization

Полное архитектурное руководство и руководство по эксплуатации для localization в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для localization с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Matrix]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Editor]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Locales"])
    node2(["Узел En"])
    node3{{"Узел Editor"}}
    node4(["Узел Parity"])
    node1 -->|"Переход Seed"| node2
    node2 -->|"Переход Sync"| node3
    node3 -->|"Переход Validate"| node4
```

## Документация Localization

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 7-Language Parity Matrix | Inspect Grid | 100% Complete | Tracks translation parity across EN, AR, DE, ES, FR, RU, and ZH |
| Untranslated / Missing Filter | Click Filter | 0 Missing | Isolates keys present in English but missing in target language catalogs |
| Sync Locales One-Click Button | Click Button | Automated | Auto-scaffolds missing key templates across all 7 language files |
| RTL / LTR Live Preview Switcher | Click Toggle | LTR (English) | Renders UI components in Right-to-Left Arabic mode to verify layout integrity |

### Документация Localization

### Step 1: Документация Localization

Полное архитектурное руководство и руководство по эксплуатации для localization в экосистеме SCRIPE.

<!-- Step 1: Audit Translation Parity -->
```bash
scripe validate-locales
```

### Step 2: Документация Localization

Полное архитектурное руководство и руководство по эксплуатации для localization в экосистеме SCRIPE.

<!-- Step 2: Sync Module Translations -->
```bash
scripe locale sync ar -m Billing
```

### Step 3: Документация Localization

Полное архитектурное руководство и руководство по эксплуатации для localization в экосистеме SCRIPE.

<!-- Step 3: Scaffold New Language -->
```bash
scripe locale add es -m Billing
```

<!-- Domain/Entities/LOCALIZATIONSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.LOCALIZATION.Domain.Entities;

public class SampleLocalizationEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Localization**
> 
> Полное архитектурное руководство и руководство по эксплуатации для localization в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

