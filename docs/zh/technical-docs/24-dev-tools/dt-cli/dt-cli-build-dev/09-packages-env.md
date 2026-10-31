# Packages Env 架构指南

SCRIPE 平台生态中关于 packagesEnv 的完整架构规格、参数参考与运维实战指南。

深入解析 packagesEnv 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    root(["Root 节点"])
    nuget(["Nuget 节点"])
    pnpm{{"Pnpm 节点"}}
    cache(["Cache 节点"])
    root -->|"RestoreBe 流转"| nuget
    root -->|"RestoreFe 流转"| pnpm
    pnpm -->|"Cache 流转"| cache
```

**交互式命令行与终端模拟器**

#### Restore Monorepo

```bash
$ scripe restore --frozen
SCRIPE 引擎：[Restore] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Deep Cleanup

```bash
$ scripe clean --deep
SCRIPE 引擎：[Clean] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Layered Package Add

```bash
$ scripe add backend FluentValidation -m Billing -l Application
SCRIPE 引擎：[Add] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Outdated Audit

```bash
$ scripe outdated --json
SCRIPE 引擎：[Outdated] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Packages Env 架构指南

### Restore 指令

执行企业级指令 Restore，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe install [target] / $ scripe restore [target] [--frozen]

# Real-world usage:
$ scripe restore --frozen
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Subsystem to restore |
| --frozen | boolean | false | Enforce frozen lockfile check in CI pipeline |

### Clean 指令

执行企业级指令 Clean，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe clean [target] [--deep] [--dry-run]

# Real-world usage:
$ scripe clean --deep
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | backend | frontend | docs | docker | all | Target cleanup area |
| --deep | boolean | false | Also purge node_modules and global NuGet caches |
| --dry-run | boolean | false | Preview directories and total megabytes that would be deleted |

### AddPkg 指令

执行企业级指令 AddPkg，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe add <target> <packages...> [options] / $ scripe remove-pkg <target> <packages...>

# Real-world usage:
$ scripe add backend Polly -m Billing -l Infrastructure
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | frontend | backend | cli | - | Target platform subsystem |
| <packages...> | string (space-separated) | - | Package names to add or remove |
| -D, --dev | boolean | false | Install as devDependency (frontend only) |
| -m, --module <name> | string | - | Target backend module (required for backend) |
| -l, --layer <layer> | Domain | Application | Infrastructure | Application | Specific Clean Architecture layer csproj to mutate |
| --dry-run | boolean | false | Preview dependency mutations |

### Outdated 指令

执行企业级指令 Outdated，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe outdated [target] [--json] / $ scripe deps [target] [--tree]

# Real-world usage:
$ scripe deps backend -m Billing --tree
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | cli | docs | all | Target scope |
| --json | boolean | false | Machine-readable JSON output for CI pipeline |
| --tree | boolean | false | Render hierarchical visual dependency tree in terminal |

> [!NOTE]
> **Packages Env 架构指南**
> 
> SCRIPE 平台生态中关于 packagesEnv 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

