# Arch Intel 架构指南

SCRIPE 平台生态中关于 archIntel 的完整架构规格、参数参考与运维实战指南。

深入解析 archIntel 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    ast(["Ast 节点"])
    rules{{"Rules 节点"}}
    matrix(["Matrix 节点"])
    gate(["Gate 节点"])
    ast -->|"Parse 流转"| rules
    rules -->|"Evaluate 流转"| matrix
    matrix -->|"Enforce 流转"| gate
```

**交互式命令行与终端模拟器**

#### Clean Arch Verification

```bash
$ scripe arch-check --changed --base origin/development
SCRIPE 引擎：[Arch] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Module Dependency Graph

```bash
$ scripe graph --format mermaid
SCRIPE 引擎：[Graph] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Dead Code Detection

```bash
$ scripe unused --all
SCRIPE 引擎：[Unused] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### CQRS Benchmarks

```bash
$ scripe benchmark --iterations 5000
SCRIPE 引擎：[Bench] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Arch Intel 架构指南

### ArchCheck 指令

扫描代码库以验证整洁架构边界约束，确保从 Domain 层向外部层没有任何非法内向依赖。

<!-- Syntax & Example -->
```bash
$ scripe arch-check [--target all|frontend|backend|mobile] [--depth quick|standard|deep] [--rules <ids...>] [--changed] [--base <ref>] [--export html|docx|json] [--fix] [--json]

# Real-world usage (99 active rules: 50 BE, 44 FE, 5 MO):
$ scripe arch-check --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | all | frontend | backend | mobile | all | Scope audit to backend (BE-000..051), frontend (FE-001..047), or mobile (MO-001..005) |
| --depth <depth> | quick | standard | deep | deep | Scan depth from structural checks to full AST/security rules |
| --rules <rules...> | string[] | all | Run specific rules (e.g. BE-043,BE-044,BE-045,FE-037) |
| --changed / --base <ref> | boolean / string | false | Scope reported violations to PR-changed files against git base ref |
| --export <fmt> / -o <dir> | docx | html | json | - | Export compliance report or emit JSON to stdout (--json) |
| --fix | boolean | false | Auto-remediate supported frontend barrel/import findings |

### Search 指令

对所有实体、CQRS 处理程序和终端节点执行感知 AST 的语义搜索，排除生成文件的干扰。

<!-- Syntax & Example -->
```bash
$ scripe search <query> [--type entity|handler|hook|route]

# Real-world usage:
$ scripe search Invoice --type entity
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <query> | string (required) | - | Symbol or term to locate across monorepo AST index |
| --type <type> | entity | handler | hook | route | all | all | Filter results by semantic architectural symbol type |

### Graph 指令

以 Mermaid、文本或 JSON 格式生成所有 C# 程序集与 Vite + TanStack Router 前端子模块的交互式可视化依赖图谱。

<!-- Syntax & Example -->
```bash
$ scripe graph [--format mermaid|text|json] [--json]

# Real-world usage:
$ scripe graph --format mermaid
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | mermaid | text | json | mermaid | Output dependency graph diagram format |
| --json | boolean | false | Emit machine-readable adjacency graph JSON |

### Unused 指令

扫描代码库以查找死代码、未使用的导出、孤立 DTO 以及未被引用的数据库仓储。

<!-- Syntax & Example -->
```bash
$ scripe unused [--all] [--fix]

# Real-world usage:
$ scripe unused --all
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | true | Detect unused DTOs, mappers, domain events, and React hooks |
| --fix | boolean | false | Safely unregister or delete unreferenced boilerplate files |

### Benchmark 指令

在关键热点路径（如 AstraFlow 中介者、JSON 序列化、L2 缓存查找）执行微基准测试以检测性能退化。

<!-- Syntax & Example -->
```bash
$ scripe benchmark [--iterations <n>] [--profile memory|throughput]

# Real-world usage:
$ scripe benchmark --iterations 10000
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --iterations <n> | integer | 1000 | Number of operations to benchmark in tight loop execution |
| --profile <type> | memory | throughput | all | all | Performance profiling focus: allocations or RPS |

### DocsSync 指令

将 Markdown 文档与 OpenAPI 契约同步至 TypeScript 客户端模型与 Zod 校验架构。

<!-- Syntax & Example -->
```bash
$ scripe docs <sync|validate|coverage|health|stats|list|search|diff|open|new|export|clean|ci> [options]

# Sync dev-tools across all 7 languages & run CI drift gate:
$ scripe docs sync --category dev-tools --lang all
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| sync / validate / coverage / health | subcommand | - | Compile Portal TS sources to 7-language Markdown, audit quality, and score pages (0–100) |
| export --format <md|html|pdf|docx> | subcommand | - | Export single pages or full --book bundles with --toc, --cover, and --theme |
| list / search / diff / open / new / clean | subcommand | - | Browse, full-text search, diff, scaffold, or prune generated docs |
| ci --fail-on-drift | subcommand | - | CI gate exiting 1 on drift, orphans, missing coverage, or low health |

> [!NOTE]
> **Arch Intel 架构指南**
> 
> SCRIPE 平台生态中关于 archIntel 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

