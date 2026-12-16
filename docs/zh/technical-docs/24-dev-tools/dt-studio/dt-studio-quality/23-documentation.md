# 文档中心 (Documentation Hub)

在 Studio (/documentation) 中跨 7 种语言浏览、搜索、评分、校验并导出 SCRIPE 文档。

文档中心 (/documentation) 将 `scripe docs` 能力集成到 Studio：查看总字数、健康评分（0–100）、过期页面、目录树与全文搜索。

```mermaid
graph LR
    portal(["Portal TS 源码"])
    sync(["文档同步"])
    health{{"健康评分"}}
    export(["书籍 / PDF / DOCX"])
    portal -->|"渲染"| sync
    sync -->|"审计"| health
    health -->|"导出"| export
```

## 标签页与工作流

| 功能 | 行为 |
| --- | --- |
| 概览标签页 | 展示总页数、字数、平均健康分、阅读时长及 7 语言同步徽章。 |
| 健康与过期标签页 | 按 0–100 分排序并提供改进建议，标记长期未更新页面。 |
| 目录树与 Markdown 阅读器 | 支持 GFM 语法高亮的交互式文件浏览器。 |
| 全文检索 | 跨已生成 Markdown 文件检索并返回行号与上下文。 |
| 文档引擎操作 | 通过引擎流式执行 `docs sync`、`validate`、`coverage`、`diff`、`export` 与 `ci`。 |

## 引擎 API

| 方法 | 端点 | 行为 |
| --- | --- | --- |
| GET | /api/docs/tree, /file, /stats, /search | 读取文档树、文件内容、统计信息及搜索结果。 |
| GET | /api/docs/coverage, /stale, /health, /health-detail, /languages | 检查覆盖率、过期页面、健康评分与 7 语言一致性。 |
| POST | /api/docs/reconcile, /ingest | 将文档元数据同步写入 Studio SQLite (`docs_pages`)。 |
| POST | /api/actions/docs-* (sync, validate, export, new, clean, coverage, diff, list, ci) | 调度 CLI 文档操作并实时输出到终端。 |

<!-- Equivalent CLI Commands -->
```bash
$ scripe docs sync --category dev-tools --lang all
$ scripe docs validate --strict
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

> [!TIP]
> **单一事实来源**
> 
> 在 `SCRIPE-Docs-Portal` 中编辑源数据后运行 `scripe docs sync --lang all` 重新生成 Markdown。

---

## See Also

- [Localization 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Arch Intel 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

