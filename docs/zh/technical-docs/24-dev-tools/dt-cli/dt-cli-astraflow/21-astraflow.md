# AstraFlow CLI

通过 scripe astraflow 安装、调用并自动化 dotnet 工具 AstraFlow.Cli：inspect、validate、report、diff、graph、scan、基线、CI 对比门禁、导出包与 doctor。

AstraFlow 提供 dotnet 工具 AstraFlow.Cli（命令 astraflow，版本 2.3.0），可静态检查代码中的 AstraFlow 处理器、通知、映射规则与投影。SCRIPE 将其封装为 scripe astraflow：工具版本与后端锁定，所有命令默认针对 SCRIPE-Backend，结果可保存、对比与导出。

命令分为三类：生命周期（install、update、uninstall、status、versions）、直通命令（inspect、validate、report、diff、graph、scan、run）以及 SCRIPE 工作流（baseline、baselines、compare、export、doctor）。这些功能也可在 SCRIPE Studio 的 AstraFlow 页面中可视化使用。

## 命令总览

| 命令 | 类型 | 用途 |
| --- | --- | --- |
| scripe astraflow install | 生命周期 | 将 AstraFlow.Cli 安装为全局 dotnet 工具。未指定 --tool-version 时安装 SCRIPE-Backend/Directory.Packages.props 中固定的版本。 |
| scripe astraflow update | 生命周期 | 将 AstraFlow.Cli 更新到固定版本，或通过 --tool-version 指定的版本。 |
| scripe astraflow uninstall | 生命周期 | 卸载 AstraFlow.Cli dotnet 工具。 |
| scripe astraflow status | 生命周期 | 显示已安装的 AstraFlow CLI 版本及项目固定版本。 |
| scripe astraflow versions | 生命周期 | 列出已固定的 AstraFlow 包家族版本。 |
| scripe astraflow inspect | 直通 | 检查处理器、通知、映射或投影。可传入四种类型之一和/或路径；不指定类型时输出全部分区。 |
| scripe astraflow validate | 直通 | 校验 AstraFlow 注册与映射计划。仅当路径不存在或 .json 目标不是有效 JSON 时退出码才为 1。 |
| scripe astraflow report | 直通 | 生成完整的 AstraFlow 报告：处理器、通知、映射、投影与发现项。 |
| scripe astraflow diff | 直通 | 按 section:id 集合对比两份 JSON 报告，列出新增与移除项。 |
| scripe astraflow graph | 直通 | 将处理器与映射图导出为 Mermaid（默认）或 DOT。 |
| scripe astraflow scan | 直通 | 扫描 .cs 与 .csproj 文件中可迁移到 AstraFlow 的 MediatR 与 AutoMapper 用法。 |
| scripe astraflow run | 直通 | 运行任意原始 AstraFlow CLI 命令。-- 之后的所有参数原样转发给 astraflow。 |
| scripe astraflow baseline | 工作流 | 生成 JSON 报告并保存为命名基线：.scripe/astraflow/baselines/<name>.json。 |
| scripe astraflow baselines | 工作流 | 列出已保存的基线。 |
| scripe astraflow compare | 工作流 | 生成新报告并与已保存基线对比。使用 --fail-on-change 时成为 CI 门禁：有任何新增或移除即以 1 退出。 |
| scripe astraflow export | 工作流 | 将所有报告格式（json、md、sarif、txt）、两种图格式（mmd、dot）、scan.json 与 validate.json 写入同一文件夹，默认 reports/astraflow/<timestamp>。 |
| scripe astraflow doctor | 工作流 | 检查 .NET SDK、CLI 是否已安装且同步、包家族版本是否一致、中央包管理中无硬编码版本、生成器隔离（PrivateAssets=all）以及遗留的 MediatR/AutoMapper 引用。 |

## 生命周期命令

### scripe astraflow install

将 AstraFlow.Cli 安装为全局 dotnet 工具。未指定 --tool-version 时安装 SCRIPE-Backend/Directory.Packages.props 中固定的版本。

<!-- Syntax & Example -->
```bash
$ scripe astraflow install [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow install --dry-run
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | 安装或更新到此确切版本，而非固定版本。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow update

将 AstraFlow.Cli 更新到固定版本，或通过 --tool-version 指定的版本。

<!-- Syntax & Example -->
```bash
$ scripe astraflow update [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow update --tool-version 2.4.7
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | 安装或更新到此确切版本，而非固定版本。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow uninstall

卸载 AstraFlow.Cli dotnet 工具。

<!-- Syntax & Example -->
```bash
$ scripe astraflow uninstall [--dry-run]

# Example:
$ scripe astraflow uninstall --dry-run
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow status

显示已安装的 AstraFlow CLI 版本及项目固定版本。

<!-- Syntax & Example -->
```bash
$ scripe astraflow status [--json]

# Example:
$ scripe astraflow status --json
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| --json | boolean | false | 输出机器可读的 JSON。 |

### scripe astraflow versions

列出已固定的 AstraFlow 包家族版本。

<!-- Syntax & Example -->
```bash
$ scripe astraflow versions [--json]

# Example:
$ scripe astraflow versions --json
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| --json | boolean | false | 输出机器可读的 JSON。 |

## 分析命令（直通）

### scripe astraflow inspect

检查处理器、通知、映射或投影。可传入四种类型之一和/或路径；不指定类型时输出全部分区。

<!-- Syntax & Example -->
```bash
$ scripe astraflow inspect [handlers|notifications|mappings|projections] [path] [--detail] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow inspect handlers --detail -o markdown --out handlers.md
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| [target...] | string | SCRIPE-Backend | handlers、notifications、mappings 或 projections，可后接路径。 |
| --detail | boolean | false | 在检查输出中包含详细行。 |
| -o, --output <fmt> | enum | json | 输出格式：json、markdown、sarif 或 text。AstraFlow 默认：json。 |
| --out <file> | path | - | 将输出保存到该文件。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow validate

校验 AstraFlow 注册与映射计划。仅当路径不存在或 .json 目标不是有效 JSON 时退出码才为 1。

<!-- Syntax & Example -->
```bash
$ scripe astraflow validate [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow validate -o sarif --out validate.sarif
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | 要分析的文件夹或文件。默认：SCRIPE-Backend。 |
| -o, --output <fmt> | enum | json | 输出格式：json、markdown、sarif 或 text。AstraFlow 默认：json。 |
| --out <file> | path | - | 将输出保存到该文件。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow report

生成完整的 AstraFlow 报告：处理器、通知、映射、投影与发现项。

<!-- Syntax & Example -->
```bash
$ scripe astraflow report [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow report -o json --out report.json
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | 要分析的文件夹或文件。默认：SCRIPE-Backend。 |
| -o, --output <fmt> | enum | json | 输出格式：json、markdown、sarif 或 text。AstraFlow 默认：json。 |
| --out <file> | path | - | 将输出保存到该文件。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow diff

按 section:id 集合对比两份 JSON 报告，列出新增与移除项。

<!-- Syntax & Example -->
```bash
$ scripe astraflow diff <before.json> <after.json> [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow diff before.json after.json -o markdown
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| <before> | path | - | 较早的 JSON 报告（必填）。 |
| <after> | path | - | 较新的 JSON 报告（必填）。 |
| -o, --output <fmt> | enum | json | 输出格式：json、markdown 或 text。AstraFlow 默认：json。 |
| --out <file> | path | - | 将输出保存到该文件。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow graph

将处理器与映射图导出为 Mermaid（默认）或 DOT。

<!-- Syntax & Example -->
```bash
$ scripe astraflow graph [path] [--format mermaid|dot] [--direction TB|LR] [--cluster] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow graph --format mermaid --direction LR --cluster --out graph.mmd
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | 要分析的文件夹或文件。默认：SCRIPE-Backend。 |
| --format <fmt> | enum | mermaid | 图格式：mermaid 或 dot。AstraFlow 默认：mermaid。 |
| --direction <dir> | enum | - | 布局方向：TB（自上而下）或 LR（自左向右）。 |
| --cluster | boolean | false | 按模块将图节点分组为集群。 |
| --out <file> | path | - | 将输出保存到该文件。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow scan

扫描 .cs 与 .csproj 文件中可迁移到 AstraFlow 的 MediatR 与 AutoMapper 用法。

<!-- Syntax & Example -->
```bash
$ scripe astraflow scan [path] [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow scan -o markdown --out migration-candidates.md
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | 要分析的文件夹或文件。默认：SCRIPE-Backend。 |
| -o, --output <fmt> | enum | json | 输出格式：json、markdown 或 text。AstraFlow 默认：json。 |
| --out <file> | path | - | 将输出保存到该文件。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

### scripe astraflow run

运行任意原始 AstraFlow CLI 命令。-- 之后的所有参数原样转发给 astraflow。

<!-- Syntax & Example -->
```bash
$ scripe astraflow run [--dry-run] -- <raw astraflow args>

# Example:
$ scripe astraflow run -- inspect handlers .\SCRIPE-Backend\src --detail
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| <args...> | string[] | - | 转发给 astraflow 的原始参数（必填，位于 -- 之后）。 |
| --dry-run | boolean | false | 只打印底层命令而不执行。 |

## SCRIPE 工作流命令

### scripe astraflow baseline

生成 JSON 报告并保存为命名基线：.scripe/astraflow/baselines/<name>.json。

<!-- Syntax & Example -->
```bash
$ scripe astraflow baseline [name] [path] [--json]

# Example:
$ scripe astraflow baseline before-refactor
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| [name] | string | baseline | 基线名称。字母、数字、点、短横线或下划线（最长 64）。默认：baseline。 |
| [path] | path | SCRIPE-Backend | 要分析的文件夹或文件。默认：SCRIPE-Backend。 |
| --json | boolean | false | 输出机器可读的 JSON。 |

### scripe astraflow baselines

列出已保存的基线。

<!-- Syntax & Example -->
```bash
$ scripe astraflow baselines [--json]

# Example:
$ scripe astraflow baselines --json
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| --json | boolean | false | 输出机器可读的 JSON。 |

### scripe astraflow compare

生成新报告并与已保存基线对比。使用 --fail-on-change 时成为 CI 门禁：有任何新增或移除即以 1 退出。

<!-- Syntax & Example -->
```bash
$ scripe astraflow compare [name] [path] [-o json|markdown|text] [--fail-on-change] [--json]

# Example:
$ scripe astraflow compare before-refactor --fail-on-change
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| [name] | string | baseline | 基线名称。字母、数字、点、短横线或下划线（最长 64）。默认：baseline。 |
| [path] | path | SCRIPE-Backend | 要分析的文件夹或文件。默认：SCRIPE-Backend。 |
| -o, --output <fmt> | enum | summary | 输出格式：json、markdown 或 text。省略时打印摘要。 |
| --fail-on-change | boolean | false | 与基线相比有任何新增或移除时以 1 退出（CI 门禁）。 |
| --json | boolean | false | 输出机器可读的 JSON。 |

### scripe astraflow export

将所有报告格式（json、md、sarif、txt）、两种图格式（mmd、dot）、scan.json 与 validate.json 写入同一文件夹，默认 reports/astraflow/<timestamp>。

<!-- Syntax & Example -->
```bash
$ scripe astraflow export [path] [--out <dir>] [--json]

# Example:
$ scripe astraflow export --out reports/astraflow/release-2026-11
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| [path] | path | SCRIPE-Backend | 要分析的文件夹或文件。默认：SCRIPE-Backend。 |
| --out <dir> | path | reports/astraflow/<timestamp> | 输出文件夹。默认：reports/astraflow/<timestamp>。 |
| --json | boolean | false | 输出机器可读的 JSON。 |

### scripe astraflow doctor

检查 .NET SDK、CLI 是否已安装且同步、包家族版本是否一致、中央包管理中无硬编码版本、生成器隔离（PrivateAssets=all）以及遗留的 MediatR/AutoMapper 引用。

<!-- Syntax & Example -->
```bash
$ scripe astraflow doctor [--json]

# Example:
$ scripe astraflow doctor --json
```

| 参数 / 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| --json | boolean | false | 输出机器可读的 JSON。 |

## 推荐工作流

安装一次，重构前保存基线，修改代码后运行对比，即可精确看到新增或移除了哪些处理器、通知、映射或投影，最后导出完整证据包。

```mermaid
graph LR
    install(["install"])
    baseline(["baseline"])
    change{{"修改代码"}}
    compare(["compare"])
    export(["export"])
    install -->|"固定版本"| baseline
    baseline -->|"快照已保存"| change
    change -->|"新增 / 移除"| compare
    compare -->|"证据包"| export
```

<!-- Workflow -->
```bash
$ scripe astraflow install
$ scripe astraflow baseline before-refactor
# ... change code ...
$ scripe astraflow compare before-refactor
$ scripe astraflow export
```

## 退出码

| 退出码 | 触发条件 |
| --- | --- |
| 0 | 成功。 |
| 1 | 任何直通命令：原样传递 astraflow 的退出码。 |
| 1 | validate：仅当路径不存在或 .json 目标无效时。 |
| 1 | compare --fail-on-change：报告与基线不同。基线名称无效或基线文件不存在时同样如此。 |
| 1 | export：至少一个导出条目失败。 |
| 1 | doctor：至少一项检查状态为 fail。警告不会改变退出码。 |
| 1 | baseline / compare：基线名称无效或底层报告失败。 |

## 报告 JSON 结构

AstraFlow CLI 的所有 JSON 报告结构相同，baseline、compare 与 Studio 结果视图均基于此。diff 将元素 id 作为 <section>:<id> 集合进行比较。

<!-- Report shape -->
```json
{
  "command": "report",
  "timestamp": "<ISO-8601>",
  "path": "<analyzed path>",
  "status": "<status>",
  "sections": [
    { "name": "<section>", "items": [ { "id": "File.cs:42:request-handler", "type": "<type>", "source": "<file>", "detail": "<detail>" } ] }
  ],
  "findings": [
    { "code": "<code>", "severity": "<severity>", "subject": "<subject>", "message": "<message>" }
  ]
}
```

## CI 配方

两种常见门禁：处理器集合意外变化时让流水线失败，并发布 SARIF 使发现项显示在代码扫描中。

#### Compare gate

<!-- .github/workflows/astraflow.yml -->
```yaml
- name: Install AstraFlow CLI
  run: scripe astraflow install
- name: Fail when handlers / mappings changed
  run: scripe astraflow compare main-baseline --fail-on-change
```

#### SARIF upload

<!-- .github/workflows/astraflow-sarif.yml -->
```yaml
- name: Generate SARIF
  run: scripe astraflow validate -o sarif --out astraflow.sarif
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: astraflow.sarif
```

#### Evidence bundle

<!-- .github/workflows/astraflow-export.yml -->
```yaml
- name: Export AstraFlow evidence
  run: scripe astraflow export --out reports/astraflow/ci
- uses: actions/upload-artifact@v4
  with:
    name: astraflow-evidence
    path: reports/astraflow/ci
```

> [!NOTE]
> **CI 配方**
> 
> 基线文件位于 .scripe/astraflow/baselines/。请提交它（或作为 CI 制品还原），以便 compare 有可比对象。

## 动手试试

**AstraFlow CLI 会话**

#### Status

```bash
$ scripe astraflow status --json
# 将已安装工具与 SCRIPE-Backend/Directory.Packages.props 中固定的版本对比。
# --json 为脚本输出相同数据。
```

#### Report

```bash
$ scripe astraflow report --out report.json
# 在 SCRIPE-Backend/src 上实测（约 6 秒）：
#   952 个处理器、5 个通知、6 个映射、3 个投影
# 未指定 -o 时输出 JSON；--out 将其保存为文件。
```

#### Compare

```bash
$ scripe astraflow compare before-refactor --fail-on-change
# 1) 立即生成报告。2) 与 .scripe/astraflow/baselines/before-refactor.json 对比。
# 使用 --fail-on-change 时，有任何新增或移除即以退出码 1 结束。
# 元素 id 内含行号，因此在处理器上方插入一行会表现为移除 + 新增。
```

#### Doctor

```bash
$ scripe astraflow doctor
# 在本仓库中，除一条警告外所有检查均通过：
#   WARN  1 file(s) still reference MediatR or AutoMapper
# 检查项：.NET SDK、CLI 已安装且同步、包家族版本一致、
# 中央包管理、生成器隔离、遗留 MediatR/AutoMapper 引用。
```

#### Scan

```bash
$ scripe astraflow scan -o markdown
# 查找 .cs 与 .csproj 文件中的 MediatR / AutoMapper 用法。
# 在 SCRIPE-Backend/src 上实测：约 25 秒，1 个迁移候选。
```

## 注意事项与故障排查

> [!WARNING]
> **元素 id 内含行号**
> 
> id 形如 File.cs:42:request-handler。在处理器上方插入或删除一行会改变其 id，因此 diff 与 compare 会把它报告为移除加新增，尽管处理器本身没有变化。同一文件内成对的少量新增/移除可视为噪声；大改动后请刷新基线。

> [!WARNING]
> **检查是文本扫描，而非 Roslyn**
> 
> AstraFlow CLI 搜索 IRequestHandler<、IStreamRequestHandler<、INotificationHandler<、IObjectMappingRule 与 IProjection< 这些标记，不做语义分析：动态注册的处理器、生成的代码以及注释和字符串中的标记不会被按真实含义理解。

> [!NOTE]
> **validate 退出码语义**
> 
> validate 仅在目标路径缺失或 .json 目标不是有效 JSON 时以 1 退出。报告中的发现项不会改变退出码，因此请读取 findings 数组（或使用 SARIF），不要依赖退出状态来做质量门禁。

> [!NOTE]
> **对完整后端的长时间扫描**
> 
> 在 SCRIPE-Backend/src 上，report 约需 6 秒，graph 约 4 秒（972 行），scan 约 25 秒。迭代时请将路径缩小到模块文件夹，CI 中优先使用 export 或 report，而不是反复运行 scan。

> [!NOTE]
> **默认路径不同**
> 
> scripe astraflow 命令默认使用 SCRIPE-Backend，而原始 astraflow 工具（以及 scripe astraflow run）默认使用当前目录。从其他工作目录调用 run 时请显式传入路径。

> [!TIP]
> **运行前先预览**
> 
> 生命周期和直通命令都支持 --dry-run，并会打印确切的底层命令。可用它把命令行复制到脚本，或确认 install / update 将使用的版本。

---

## See Also

- [AstraFlow](../../technical-docs/24-dev-tools/dt-studio/dt-studio-astraflow)
- [Arch Intel 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Quality Check 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-quality)

