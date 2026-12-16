# 主题实验室 (Theme Lab)

交互式预览与切换 20 套 SCRIPE CLI 与 Studio 视觉主题 (/themes)。

Theme Lab (/themes) 展示全部 20 套 SCRIPE 视觉主题（含 ASCII 横幅、字符集与色板），并通过 `scripe theme set` 持久化。

```mermaid
graph LR
    catalog(["20 套主题"])
    preview(["实时预览"])
    persist(["scripe.config.json"])
    catalog -->|"选择"| preview
    preview -->|"应用"| persist
```

## 主题分类

| 分类 | 包含风格与用途 |
| --- | --- |
| 旗舰 (Flagship) | 包含基于 Signal Lime (#C6FF00) 与 Graphite Slate 的 `tri-material`。 |
| 企业 (Enterprise) | 如 `titanium-cyber` 等高对比度数据中心主题。 |
| 赛博 (Cyber) | 如 `hyper-neon` 等高饱和霓虹终端风格。 |
| 体育 (Sports) | 面向 Football Academy OS 的俱乐部遥测风格。 |
| 极简 (Minimal) | 适合长时间调试的低眩光主题。 |

<!-- Equivalent CLI Commands -->
```bash
$ scripe theme list
$ scripe theme current
$ scripe theme preview tri-material
$ scripe theme set tri-material
```

> [!NOTE]
> **CLI 与 Studio 同步**
> 
> 在 Studio 切换主题会更新 `scripe.config.json`，使 CLI 与 Studio 保持一致。

---

## See Also

- [Plat Diag 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Term Palette 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-terminal)
- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

