# Loc Engine 架构指南

SCRIPE 平台生态中关于 locEngine 的完整架构规格、参数参考与运维实战指南。

深入解析 locEngine 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    en(["En 节点"])
    ast(["Ast 节点"])
    matrix{{"Matrix 节点"}}
    sync(["Sync 节点"])
    en -->|"Extract 流转"| ast
    ast -->|"Compare 流转"| matrix
    matrix -->|"Backfill 流转"| sync
```

**交互式命令行与终端模拟器**

#### Key Parity Gate

```bash
$ scripe validate-locales --strict
SCRIPE 引擎：[Validate] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Sync Missing Keys

```bash
$ scripe locale sync ar -m Invoicing
SCRIPE 引擎：[Sync] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Language Coverage

```bash
$ scripe locale stats --json
SCRIPE 引擎：[Stats] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Fix Undefined Values

```bash
$ scripe locale fix-undefined --dry-run
SCRIPE 引擎：[Fix] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Loc Engine 架构指南

### ValidateLocales 指令

执行企业级指令 ValidateLocales，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe validate-locales [--strict] [--docs] [--fix]

# Real-world usage:
$ scripe validate-locales --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --strict | boolean | false | Fail verification gate if any language has missing keys or empty strings |
| --docs | boolean | false | Audit documentation portal translations across all 7 supported locales |
| --fix | boolean | false | Automatically backfill missing keys from English baseline with TODO placeholder |

### LocaleAdd 指令

执行企业级指令 LocaleAdd，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe locale add <langCode> [-m <module>]

# Real-world usage:
$ scripe locale add ja -m Invoicing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <langCode> | string (ISO-639-1) | - | Two-letter language code to scaffold (e.g. ja, it, pt) |
| -m, --module <name> | string | all | Target module to receive new locale dictionary structure |

### LocaleSync 指令

执行企业级指令 LocaleSync，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe locale sync <langCode> [-m <module>] [--dry-run]

# Real-world usage:
$ scripe locale sync ar -m Invoicing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <langCode> | string (required) | - | Target language to synchronize with English baseline |
| -m, --module <name> | string | all | Target module to synchronize |
| --dry-run | boolean | false | Preview keys to add without modifying filesystem dictionary files |

### LocaleStats 指令

执行企业级指令 LocaleStats，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe locale stats [--json]

# Real-world usage:
$ scripe locale stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output completion percentages across all 7 official platform locales |

### LocaleFixUndef 指令

执行企业级指令 LocaleFixUndef，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe locale fix-undefined [--dry-run]

# Real-world usage:
$ scripe locale fix-undefined
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Report undefined/null dictionary entries without modifying files |

### LocaleExport 指令

执行企业级指令 LocaleExport，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe locale export [--format csv|xliff] [--out <dir>]

# Real-world usage:
$ scripe locale export --format xliff --out ./translations
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | csv | xliff | xliff | Export translation files for professional localization agencies |
| --out <dir> | string (filepath) | ./i18n-exports | Destination folder path for translation bundles |

> [!NOTE]
> **Loc Engine 架构指南**
> 
> SCRIPE 平台生态中关于 locEngine 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

