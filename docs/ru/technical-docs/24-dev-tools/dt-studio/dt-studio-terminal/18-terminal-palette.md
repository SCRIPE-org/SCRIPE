# Документация Term Palette

Полное архитектурное руководство и руководство по эксплуатации для termPalette в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для termPalette с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Palette]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Macro]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Palette"])
    node2(["Узел Hotkey"])
    node3{{"Узел Fuzzy"}}
    node4(["Узел Exec"])
    node1 -->|"Переход Trigger"| node2
    node2 -->|"Переход Search"| node3
    node3 -->|"Переход Dispatch"| node4
```

## Документация Term Palette

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Command Palette Input | Ctrl + K / Cmd + K | Fuzzy Search | Instant fuzzy search across all studio views, generators, and CLI tools |
| Terminal Session Tabs | Click Tab (+ / -) | Shell 1 | Multiple concurrent shell sessions running directly within the studio interface |
| Command History Buffer | Up / Down Arrow | History Stack | Quickly recalls previously executed commands with parameter arguments |
| Quick Action Macros | Click Button | Pre-Configured | One-click macros for 'Rebuild Monorepo', 'Sync Locales', or 'Clear Cache' |

### Документация Term Palette

### Step 1: Документация Term Palette

Полное архитектурное руководство и руководство по эксплуатации для termPalette в экосистеме SCRIPE.

<!-- Step 1: Open Command Palette -->
```bash
Press Ctrl+K
```

### Step 2: Документация Term Palette

Полное архитектурное руководство и руководство по эксплуатации для termPalette в экосистеме SCRIPE.

<!-- Step 2: Filter Actions -->
```bash
Type 'Generate Feature'
```

### Step 3: Документация Term Palette

Полное архитектурное руководство и руководство по эксплуатации для termPalette в экосистеме SCRIPE.

<!-- Step 3: Execute Selected Command -->
```bash
Press Enter
```

<!-- Domain/Entities/TERMPALETTESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TERMPALETTE.Domain.Entities;

public class SampleTermPaletteEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Term Palette**
> 
> Полное архитектурное руководство и руководство по эксплуатации для termPalette в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

