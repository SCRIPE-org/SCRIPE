# Plat Diag 架构指南

SCRIPE 平台生态中关于 platDiag 的完整架构规格、参数参考与运维实战指南。

深入解析 platDiag 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    probe(["Probe 节点"])
    toolchain(["Toolchain 节点"])
    db{{"Db 节点"}}
    ready(["Ready 节点"])
    probe -->|"CheckTools 流转"| toolchain
    toolchain -->|"CheckDb 流转"| db
    db -->|"Verify 流转"| ready
```

**交互式命令行与终端模拟器**

#### Platform Doctor

```bash
$ scripe doctor --full
SCRIPE 引擎：[Doctor] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### System Info

```bash
$ scripe info
SCRIPE 引擎：[Info] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Safe Scaffolding Undo

```bash
$ scripe undo --dry-run
SCRIPE 引擎：[Undo] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Health Probe

```bash
$ scripe health --ready
SCRIPE 引擎：[Health] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Plat Diag 架构指南

### Info 指令

执行企业级指令 Info，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe info [--json]

# Real-world usage:
$ scripe info
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output system environment, Node, .NET, pnpm, and Git versions as JSON |

### Doctor 指令

执行企业级指令 Doctor，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe doctor [--full] [--fix]

# Real-world usage:
$ scripe doctor --full
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --full | boolean | false | Inspect .NET SDK, Node, pnpm, Docker, database connections, and ports |
| --fix | boolean | false | Automatically resolve toolchain configuration issues and install missing global tools |

### Undo 指令

执行企业级指令 Undo，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe undo [--list] [--id <transactionId>] [--dry-run] [--force]

# Backups stored in .scripe/undo/<id>/manifest.json & blobs/:
$ scripe undo --list
$ scripe undo --dry-run
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --list | boolean | false | List journaled generator/scaffolding runs |
| --id <id> | string | latest | Roll back a specific journaled run ID |
| --dry-run | boolean | false | Preview files that will be deleted or restored |
| --force | boolean | false | Revert even if files were manually edited after generation |

### List 指令

执行企业级指令 List，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe list <modules|features|routes|permissions> [--json]

# Real-world usage:
$ scripe list modules
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <type> | modules | features | routes | permissions | modules | Category of platform components to introspect |
| --json | boolean | false | Format introspection listing as structured JSON |

### Theme 指令

执行企业级指令 Theme，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe theme <list|current|preview|set> [theme] [--all] [--json]

# Choose from 20 visual directions (1-20 or ID e.g. tri-material):
$ scripe theme list
$ scripe theme set tri-material
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| list | current | preview | set | subcommand | - | List all 20 themes, inspect active config, preview banners, or persist theme |

### Health 指令

执行企业级指令 Health，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe health [--ready] [--url <url>]

# Real-world usage:
$ scripe health --ready
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --ready | boolean | false | Probe readiness endpoint checking DB, Redis, and message broker health |
| --url <url> | string (URI) | http://localhost:5000 | Custom target backend host to probe |

### Logs 指令

执行企业级指令 Logs，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe logs <backend|frontend> [--follow] [--level <level>]

# Real-world usage:
$ scripe logs backend --follow --level Warning
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | backend | Subsystem to tail logs from |
| --follow, -f | boolean | false | Stream real-time log entries continuously to stdout |
| --level <level> | Verbose|Debug|Information|Warning|Error|Fatal | Information | Minimum log level filter |

### Trace 指令

执行企业级指令 Trace，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe trace [--port <port>]
$ scripe pr <create|status> [-r <repo>] [-t <title>]
$ scripe mobile check [--analyze-only|--tests-only]
$ scripe skill <list|find> [query] [--json]
$ scripe eval-agent [--suite <name>] [--json]

# Real-world usage:
$ scripe pr status
$ scripe skill find "database rls"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| trace [-p <port>] | command | 4317 | Start terminal OpenTelemetry trace viewer |
| pr <create|status> | subcommand | - | Open template-populated PRs and inspect check-run readiness across repos |
| mobile check | command | - | Run flutter analyze & unit tests in SCRIPE-Coach-App |
| skill <list|find> | subcommand | - | Discover SCRIPE skills, CLI commands, and platform rules |
| eval-agent | command | - | Run agent discovery & safety benchmark suite |

> [!NOTE]
> **Plat Diag 架构指南**
> 
> SCRIPE 平台生态中关于 platDiag 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

