# AstraFlow

SCRIPE Studio 中 AstraFlow 页面导览：Workbench、Graph 查看器、Baselines 与 Doctor 标签页，以及其背后的引擎 API。

SCRIPE Studio 在一个页面 /astraflow 中提供完整的 AstraFlow CLI 集成，可从侧边栏“基础设施 > AstraFlow”进入。页面包含四个标签页：Workbench、Graph、Baselines 与 Doctor。其功能与 AstraFlow CLI 页面记载的 scripe astraflow 完全一致，因此结果与终端相同。

Studio 包版本为 5.1.0，CLI 为 5.1.0。Workbench 中会显示已固定的 AstraFlow 包家族，让你看到 install 与 update 将使用的版本。

## 页面结构

```mermaid
graph LR
    page(["/astraflow"])
    wb(["Workbench"])
    gr(["Graph"])
    bl(["Baselines"])
    dr(["Doctor"])
    page -->|"标签页"| wb
    wb -->|"标签页"| gr
    gr -->|"标签页"| bl
    bl -->|"标签页"| dr
```

## Workbench 标签页

Workbench 通过表单运行任意 scripe astraflow 命令。每个命令都有自己的表单，实时命令行会显示正在构建的确切 CLI 命令，便于复制到终端或脚本。

| 控件 | 行为 |
| --- | --- |
| 命令表单 | 每个命令一个表单，参数与 CLI 相同（路径、输出格式、详细信息、--out 等）。 |
| 实时 CLI 行 | 按实际执行形式显示命令，可一键复制。 |
| 运行 | 运行命令并在下方显示结构化结果视图，输出同时流式传送到 Studio 终端。 |
| 在终端中打开 | 用该命令打开 Studio 终端，可在其中运行或编辑。 |
| 导出包卡片 | 运行 export，把所有报告、图、scan 与 validate 文件写入同一文件夹（默认 reports/astraflow/<timestamp>）。 |
| 已固定的包家族 | 列出 Directory.Packages.props 中固定的 AstraFlow 包版本，数据与 scripe astraflow versions 相同。 |

### 结构化结果视图

报告形式的结果（含元素的分区与发现项）以卡片而非原始 JSON 呈现，原始输出始终一键可达。

| 控件 | 行为 |
| --- | --- |
| 分区卡片 | 每个报告分区一张卡片（处理器、通知、映射、投影），显示其元素数量。 |
| 搜索 | 在元素 id、来源与详情中进行自由文本搜索。 |
| 类型与模块筛选 | 将列表缩小到某一元素类型或某一模块。 |
| 分页 | 大型结果集（后端有数百个处理器）会分页显示。 |
| CSV 下载 | 将当前筛选出的元素导出为 CSV 文件。 |
| 按严重程度分组的发现项 | 发现项（代码、严重程度、主体、消息）按严重程度分组。 |
| 原始视图与下载 | 切换到未处理的输出，并可下载为文件。 |

## Graph 标签页

Graph 标签页生成处理器与映射图，并在跟随当前 Studio 主题的交互式查看器中显示。在 SCRIPE-Backend/src 上图约 972 行，因此查看器可限制每个分区绘制的元素数量。

| 控件 | 行为 |
| --- | --- |
| 生成 | 输入：路径、方向（TB 或 LR）与集群。运行 graph 命令并将结果载入查看器。 |
| 跟随主题的查看器 | 颜色跟随当前 Studio 主题，浅色与深色均清晰可读。 |
| 分区开关 | 独立显示或隐藏图的每个分区。 |
| 每分区元素上限 | 每分区可选 100、250、500 或 1000 个元素，以保持大图流畅。 |
| 缩放、平移、适应、全屏 | 通过缩放、平移、适应视图按钮和全屏模式浏览大图。 |
| 下载 | SVG、PNG、Mermaid（按当前显示内容过滤）、完整 .mmd、DOT，以及复制按钮。 |

## Baselines 标签页

Baselines 标签页是 baseline、baselines 与 compare 的可视化前端。基线存储在 .scripe/astraflow/baselines。

| 控件 | 行为 |
| --- | --- |
| 保存 | 用你选择的名称（字母、数字、点、短横线、下划线；最长 64）从当前代码保存新基线。 |
| 列表 | 显示所有已保存的基线。 |
| 下载 JSON | 将已存储的基线报告下载为 JSON 文件。 |
| 立即对比 | 对当前代码生成报告并与所选基线对比，列出新增与移除的项。 |

> [!NOTE]
> **保存**
> 
> 由于元素 id 包含行号，插入一行可能表现为一条移除加一条新增。大改动后请保存新的基线。

## Doctor 标签页

Doctor 标签页运行与 scripe astraflow doctor 相同的检查，并将每项列为 pass、warn 或 fail。若存在自动修复，该检查会提供 Run fix。

| 控件 | 行为 |
| --- | --- |
| 执行的检查 | .NET SDK；CLI 已安装且同步；包家族版本一致；中央包管理且无硬编码版本；生成器隔离（PrivateAssets=all）；遗留 MediatR/AutoMapper 引用。 |

在本仓库中，除一条警告外所有检查均通过：1 file(s) still reference MediatR or AutoMapper。

## 引擎 API

Studio 页面通过 /api 下需认证的端点与 Studio 引擎通信。这些端点封装的是同一套 CLI 功能，因此也可用于脚本。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | /api/astraflow/status | 已安装与固定的 AstraFlow CLI 版本。 |
| GET | /api/astraflow/commands | 用于构建表单的可用命令目录。 |
| POST | /api/astraflow/install | 安装 AstraFlow.Cli。 |
| POST | /api/astraflow/update | 更新 AstraFlow.Cli。 |
| POST | /api/astraflow/uninstall | 卸载 AstraFlow.Cli。 |
| POST | /api/astraflow/run | 运行命令；输出流式传送到 Studio 终端。 |
| POST | /api/astraflow/preview | 预览确切的 CLI 命令行而不执行。 |
| GET | /api/astraflow/doctor | 运行 doctor 检查。 |
| GET | /api/astraflow/baselines | 列出已保存的基线。 |
| POST | /api/astraflow/baseline | 保存基线。 |
| GET | /api/astraflow/baselines/:name | 按名称获取单个基线（JSON）。 |
| POST | /api/astraflow/compare | 将当前代码与基线对比。 |
| POST | /api/astraflow/export | 写入导出包。 |

## 快速导览

### Step 1: 打开页面

在 Studio 侧边栏选择“基础设施 > AstraFlow”（路由 /astraflow）。若缺少 CLI，请在 Workbench 中安装。

### Step 2: 运行报告

在 Workbench 中选择 report，保持默认路径，点击 Run，然后筛选分区卡片。

### Step 3: 保存基线

打开 Baselines，命名为 before-refactor 并保存。修改代码后点击 Compare now。

### Step 4: 查看图

打开 Graph，选择方向与集群并生成；若视图拥挤，请降低每分区上限。

> [!NOTE]
> **与终端结果一致**
> 
> Studio 本身不增加任何分析。行号 id、文本标记扫描、SCRIPE-Backend/src 上约 25 秒的 scan 等限制与 AstraFlow CLI 页面所述完全一致。

---

## See Also

- [AstraFlow CLI](../../technical-docs/24-dev-tools/dt-cli/dt-cli-astraflow)
- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Engine Api 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-internals)

