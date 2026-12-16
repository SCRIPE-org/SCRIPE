# Документация Packages

Полное архитектурное руководство и руководство по эксплуатации для packages в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для packages с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Deps]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Cve]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Manifest"])
    node2(["Узел Nuget"])
    node3{{"Узел Pnpm"}}
    node4(["Узел Sbom"])
    node1 -->|"Переход ResolveDotnet"| node2
    node2 -->|"Переход ResolveNode"| node3
    node3 -->|"Переход Audit"| node4
```

## Документация Packages

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Package Manager Tabs | Click NuGet / pnpm | NuGet (.NET 10) | Toggles between backend C# package tree and frontend Node.js dependencies |
| Outdated Semver Badges | Inspect Tag | Up to Date (Green) | Highlights available patch (yellow), minor (blue), or major (red) upgrades |
| CVE Vulnerability Scanner | Click 'Scan Security' | 0 Advisories | Audits installed packages against GitHub Advisory and NIST databases |
| Add Dependency Modal | Click 'Add Package' | Search Ready | Provides live autocomplete from nuget.org and npmjs.com with version picker |
| Prune Unused Packages | Click Action | Safe Prune | Identifies unreferenced packages and removes them from project files cleanly |

### Документация Packages

### Step 1: Документация Packages

Полное архитектурное руководство и руководство по эксплуатации для packages в экосистеме SCRIPE.

<!-- Step 1: Inspect Outdated Dependencies -->
```bash
scripe outdated
```

### Step 2: Документация Packages

Полное архитектурное руководство и руководство по эксплуатации для packages в экосистеме SCRIPE.

<!-- Step 2: Install NuGet Package -->
```bash
scripe add-pkg backend AstraFlow.Mediator
```

### Step 3: Документация Packages

Полное архитектурное руководство и руководство по эксплуатации для packages в экосистеме SCRIPE.

<!-- Step 3: Resolve Security Vulnerabilities -->
```bash
scripe audit --fix
```

<!-- Domain/Entities/PACKAGESSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.PACKAGES.Domain.Entities;

public class SamplePackagesEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Документация Packages**
> 
> Полное архитектурное руководство и руководство по эксплуатации для packages в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

