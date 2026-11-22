# Localization 架构指南

SCRIPE 平台生态中关于 localization 的完整架构规格、参数参考与运维实战指南。

深入解析 localization 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Matrix] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Editor] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Locales 节点"])
    node2(["En 节点"])
    node3{{"Editor 节点"}}
    node4(["Parity 节点"])
    node1 -->|"Seed 流转"| node2
    node2 -->|"Sync 流转"| node3
    node3 -->|"Validate 流转"| node4
```

## Localization 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 7-Language Parity Matrix | Inspect Grid | 100% Complete | Tracks translation parity across EN, AR, DE, ES, FR, RU, and ZH |
| Untranslated / Missing Filter | Click Filter | 0 Missing | Isolates keys present in English but missing in target language catalogs |
| Sync Locales One-Click Button | Click Button | Automated | Auto-scaffolds missing key templates across all 7 language files |
| RTL / LTR Live Preview Switcher | Click Toggle | LTR (English) | Renders UI components in Right-to-Left Arabic mode to verify layout integrity |

### Localization 架构指南

### Step 1: Localization 架构指南

SCRIPE 平台生态中关于 localization 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Audit Translation Parity -->
```bash
scripe validate-locales
```

### Step 2: Localization 架构指南

SCRIPE 平台生态中关于 localization 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Sync Module Translations -->
```bash
scripe locale sync ar -m Billing
```

### Step 3: Localization 架构指南

SCRIPE 平台生态中关于 localization 的完整架构规格、参数参考与运维实战指南。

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
> **Localization 架构指南**
> 
> SCRIPE 平台生态中关于 localization 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

