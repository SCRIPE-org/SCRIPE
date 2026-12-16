# Scaff Blueprint 架构指南

SCRIPE 平台生态中关于 scaffBlueprint 的完整架构规格、参数参考与运维实战指南。

深入解析 scaffBlueprint 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    bp(["Bp 节点"])
    schema{{"Schema 节点"}}
    ast(["Ast 节点"])
    disk(["Disk 节点"])
    bp -->|"Validate 流转"| schema
    schema -->|"Compile 流转"| ast
    ast -->|"Emit 流转"| disk
```

**交互式命令行与终端模拟器**

#### Validate Blueprint

```bash
$ scripe blueprint validate ./blueprints/billing.json
SCRIPE 引擎：[Val] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reverse Engineer

```bash
$ scripe blueprint init -m Logistics
SCRIPE 引擎：[Init] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Monorepo Rebrand

```bash
$ scripe rebrand --name "SCRIPE" --confirm
SCRIPE 引擎：[Rebrand] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Codegen Gate

```bash
$ scripe verify-codegen --quick
SCRIPE 引擎：[Verify] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Scaff Blueprint 架构指南

### Validate 指令

执行企业级指令 Validate，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe blueprint validate [file] [--all]

# Real-world usage:
$ scripe blueprint validate .scripe/blueprints/venue.json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [file] | string (filepath) | - | Path to .scripe-blueprint.json file to validate |
| --all | boolean | false | Scan and validate all blueprints inside .scripe/blueprints/ |

### Init 指令

执行企业级指令 Init，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe blueprint init -m <Module>

# Real-world usage:
$ scripe blueprint init -m Logistics
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Existing module to inspect and reverse-engineer into a blueprint manifest |

### Rebrand 指令

执行企业级指令 Rebrand，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe rebrand -n <Name> [options]

# Real-world usage:
$ scripe rebrand -n "SCRIPE" --prefix "scripe" --domain "scripe.io" --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -n, --name <name> | string (required) | - | New enterprise brand name (e.g., SCRIPE) |
| --prefix <prefix> | string | lowercase name | Cookie, local-storage, and Redis key prefix |
| --domain <domain> | string | <name>.com | Default platform domain |
| --skip-rename | boolean | false | Skip renaming physical directories and .sln files |
| --dry-run | boolean | false | Preview replacement matches across all files |
| --confirm | boolean | false | Execute irreversible in-place replacement without prompt |

### Verify 指令

执行企业级指令 Verify，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe verify-codegen [--quick]
$ scripe catalog <discover|diff|sync> [-e <env>] [--dry-run]

# Real-world usage (powered by @scripe/codegen v5.0.0):
$ scripe verify-codegen --quick
$ scripe catalog diff -e development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Run @scripe/codegen BlueprintV1 validation and golden checks without slow builds |
| catalog discover | diff | sync | subcommand | - | Reconcile code-defined permissions, roles, features, editions, workspaces, and menus against DB |

> [!NOTE]
> **Scaff Blueprint 架构指南**
> 
> SCRIPE 平台生态中关于 scaffBlueprint 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [Code App 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

