# 目录同步 (Catalog Sync)

在 Studio (/catalog) 中将代码定义的权限、角色、功能、版本、工作区与菜单基线与数据库对齐。

Catalog Sync 页面 (/catalog) 为 `scripe catalog discover`、`diff` 与 `sync` 提供可视化界面，检测缺失、修改、重命名或孤立的基线记录。

```mermaid
graph LR
    discover(["代码发现"])
    diff(["数据库比对"])
    review{{"域过滤"}}
    sync(["目录同步"])
    discover -->|"比对"| diff
    diff -->|"筛选"| review
    review -->|"同步"| sync
```

## 页面控件

| 控件 | 行为 |
| --- | --- |
| 环境选择器 | 在 development、local 与 production 目标间切换。 |
| 域标签页 | 检查 Permissions、Roles、Features、Editions、Workspaces、Menus 及内部租户健康度。 |
| 漂移过滤器 | 按 all、missing、modified、renamed 或 orphaned 状态筛选。 |
| 孤立清理保护 | 针对生产环境时受高危确认弹窗保护。 |
| 预演与同步 | 写入数据库前先预览具体变更。 |

## 引擎 API

| 方法 | 端点 | 行为 |
| --- | --- | --- |
| GET | /api/catalog/discover | 发现代码中定义的基线目录。 |
| GET | /api/catalog/diff?env=development | 计算代码目录与数据库状态之间的漂移。 |
| POST | /api/catalog/sync | 执行 `scripe catalog sync`（支持 `--prune-orphans` 与 `--dry-run`）。 |

<!-- Equivalent CLI Commands -->
```bash
$ scripe catalog discover
$ scripe catalog diff -e development --fail-on-drift
$ scripe catalog sync -e development --dry-run
$ scripe catalog sync -e development --confirm
```

> [!WARNING]
> **生产安全限制**
> 
> 在生产环境清理孤立记录必须通过高危确认弹窗并显式传入 `--confirm`。

---

## See Also

- [Database 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-persistence)
- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)

