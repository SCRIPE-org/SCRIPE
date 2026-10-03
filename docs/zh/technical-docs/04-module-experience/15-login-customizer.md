# 登录页定制工作室

可视化登录页面自定义，支持22种布局、设计令牌、叠加/模糊控制、明暗主题、WCAG AA 无障碍套件以及沙盒化实时预览 — 完全零代码。

SCRIPE 登录定制工作室是一个强大的可视化编辑器，允许租户管理员在不编写任何代码的情况下完全自定义登录页面体验。工作室提供分屏界面，左侧为配置面板，右侧为沙盒化 iframe 预览，可在进行更改时提供实时视觉反馈。工作室包含 8 个配置选项卡：外观、颜色、排版、背景、叠加、品牌面板、无障碍和高级选项。所有修改基于草稿，需要明确发布才能上线。

## 工作室概览

定制工作室采用分屏架构：左侧面板包含 8 个选项卡式配置区域（外观、颜色、排版、背景、叠加、品牌面板、无障碍、高级选项），右侧面板提供沙盒化 iframe，通过 postMessage 进行实时 CSS 变量注入来渲染登录页面。设备切换按钮允许在桌面、平板和移动断点上预览。

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> 所有工作室更改都在草稿模式下运行。在您明确点击发布之前，线上登录页面永远不会受到影响。您可以安全地尝试任何设置组合。

## 22种登录布局

SCRIPE 配备22种生产就绪的登录布局，分为四个层级：T1 分屏布局（6种）在登录表单旁边提供专用品牌面板，T2 全页布局（8种）利用整个视口创建沉浸式登录体验，T3 居中布局（4种）提供紧凑的卡片式设计，T4 特殊布局（4种）提供电影级和艺术化处理。每种布局都支持独立的背景、叠加和无障碍控制。

| # | Layout | Type | Overlay | Branding Panel |
| --- | --- | --- | --- | --- |
| 1 | split-right | Split | ❌ | ✅ |
| 2 | split-left | Split | ❌ | ✅ |
| 3 | centered | Full-page | ❌ | ❌ |
| 4 | branded-full | Full-page | ✅ | ❌ |
| 5 | overlay | Full-page | ✅ | ❌ |
| 6 | simple | Full-page | ❌ | ❌ |
| 7 | magazine | Split | ❌ | ✅ |
| 8 | compact-sidebar | Split | ❌ | ✅ |
| 9 | floating-card | Full-page | ❌ | ❌ |
| 10 | immersive | Full-page | ✅ | ❌ |
| 11 | glass-morphism | Full-page | ✅ | ❌ |
| 12 | corner-card | Full-page | ✅ | ❌ |
| 13 | vertical-split | Split | ❌ | ✅ |
| 14 | diagonal-split | Split | ❌ | ✅ |

> [!NOTE]
> 分屏布局渲染 LoginBranding 组件，在品牌面板上具有独立的叠加/模糊控制。全页布局将背景和叠加应用于整个包装容器。居中和特殊布局各有自己的渲染策略。切换布局时保留所有配置 —— 仅渲染结构发生变化。

## 设计令牌管道

自定义系统基于全面的设计令牌管道构建。存储为 JSON 的租户设置被转换为语义设计令牌，然后作为 CSS 自定义属性发出并注入到实时 DOM 中。这种架构确保了所有 22 种布局的一致性和类型安全的样式设置，包括 23+ 条无障碍特定的 CSS 规则。

**Token Pipeline**

```mermaid
graph LR
    store["Tenant Settings (JSON)"]
    tokens(["Design Tokens (24)"])
    css{{"CSS Variables"}}
    dom(["Live DOM"])
    store --> tokens
    tokens --> css
    css --> dom
```

| Token | CSS Variable | Default | Controlled By |
| --- | --- | --- | --- |
| color.primary | --login-primary | hsl(var(--primary)) | Color picker |
| color.background | --login-bg | hsl(var(--background)) | Background tab |
| color.surface | --login-surface | hsl(var(--card)) | Appearance tab |
| overlay.opacity | --login-overlay-opacity | 0.5 | Overlay slider |
| overlay.color | --login-overlay-color | #000000 | Overlay color picker |
| overlay.blur | --login-overlay-blur | 0px | Overlay blur slider |
| spacing.formWidth | --login-form-width | 420px | Spacing controls |
| spacing.cardPadding | --login-card-padding | 32px | Spacing controls |
| radius.card | --login-radius-card | 16px | Radius slider |
| bg.gradient | --login-bg-gradient | none | Background tab |
| bg.image | --login-bg-image | none | Background upload |

## 背景与叠加控制

背景和叠加控制根据所选布局类型进行适配。全页布局将背景和叠加应用于包装容器，而分屏布局将背景限制在品牌面板内，并具有独立的表单区域叠加。叠加控制包括颜色、不透明度（0–100%）和模糊度（0–20px）。

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> 对于分屏布局，叠加分别限定在表单区域和品牌面板上。值为0的 CSS 变量（如不透明度）可正确发出 —— 系统使用 != null 检查而非真值检查，以防止丢弃有效的零值。

## 明暗主题架构

登录定制器支持明暗模式的独立配置。启用暗模式时，会为暗色面板发出单独的 CSS 变量集 (--login-dark-*)，控制表单背景、文本颜色、输入样式和叠加。外观面板中的暗模式切换允许完全控制暗主题而不影响亮色配置。

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## 品牌面板

品牌面板（在分屏布局中可见）为登录页面的品牌侧提供专用控制。支持自定义标志、公司名称、标题文本、副标题以及独立的背景/叠加控制。品牌面板叠加使用自己的 CSS 变量集 (--login-panel-overlay-*) 进行与表单区域分离的精细控制。

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## 草稿 / 发布 / 回滚

工作室实现了安全的 草稿 → 预览 → 发布 工作流程，使用乐观并发控制。所有更改保存为草稿 (DraftBrandingJson)，直到管理员明确发布。发布会递增 SettingsVersion 计数器 —— 其他管理员的并发发布将被拒绝（409 冲突）。任何已发布的版本都可以从审计日志快照中回滚。

**Publish Workflow**

```mermaid
graph TD
    edit["Edit in Studio (Draft)"]
    preview(["Live Preview (iframe)"])
    save{{"Save Draft (API)"}}
    publish(["Publish (version++)"])
    rollback["Rollback (any snapshot)"]
    edit --> preview
    preview --> save
    save --> publish
    publish -->|"If needed"| rollback
```

> [!NOTE]
> 乐观并发控制可防止同时编辑造成的数据丢失。如果其他管理员在您编辑时发布，您的发布将被拒绝（409），您需要刷新并合并更改。

## 安全模式

安全模式是一种紧急回退机制，绕过所有租户品牌自定义并恢复登录页面的平台默认值。当 TenantSettings 中的 IsSafeMode 设为 true 时，无论任何自定义配置，登录页面都会以 SCRIPE 默认主题渲染。这确保了即使品牌配置损坏也能保证正常的登录体验。

## 访问控制

登录自定义遵循 SCRIPE 基于角色的访问控制模型。打开定制工作室需要 branding.manage 权限。拥有相应权限的系统管理员和租户管理员可以编辑和发布。普通管理员只能切换个人偏好设置（如明暗模式）。安全模式的激活仅限系统管理员。

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## 模块架构

登录定制器遵循 SCRIPE 标准的模块化清洁架构，包含领域层、数据层和展示层。展示层包含 StylePanel 组件（配置 UI）、LoginPreviewShell（iframe 管理）、AccessibilityPanel（WCAG 设置和配置文件）以及 useLoginBrandingTokens hook（令牌到 CSS 管道）。组件被提取到模块级别以防止 React 重新渲染导致的焦点丢失问题。

<!-- Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── data/              # API services, repositories
│   ├── domain/            # Entities, types, interfaces
│   └── presentation/
│       ├── components/
│       │   ├── StylePanel.tsx        # Main config panels
│       │   ├── LoginPreviewShell.tsx  # Live preview iframe
│       │   └── ...
│       ├── hooks/
│       │   ├── useLoginBrandingTokens.ts  # Token → CSS pipeline
│       │   └── ...
│       └── views/
│           └── CustomizerView.tsx    # Studio layout
```

> [!TIP]
> BgControls 和 PresetDots 组件被故意定义在模块级别（而非内联），以防止 React 在重新渲染期间卸载/重新挂载输入字段，否则会在每次按键时导致焦点丢失。

## Logo 路径与分辨率

租户徽标资产存储在专用的本地或云存储目录中（默认：'FileHost/TenantLogos/'），通过 'tenant-logo' 文件存储方案进行结构化。存储的文件命名为 '{TenantCode}_logo.{extension}'，以防止命名冲突并强制执行租户隔离。服务的徽标请求路径通过 '/api/files/tenant-logos/{filename}' 进行路由，该路径验证媒体扩展名（JPG、PNG、WEBP、GIF、SVG）并强制执行 10MB 的文件大小限制。

## 实时 CSS 预览管道

Customizer Studio 中的实时预览框架通过使用 useStudioBridge 钩子的安全、经过源验证的 postMessage 通道进行通信。当管理员更改侧边栏面板中的任何设计令牌时，父窗口会推送一个包含完整序列化 StudioDraft 对象的实时 postMessage 事件。预览 iframe（例如 LoginPreviewShell）拦截该消息并调用 useLoginBrandingTokens，以立即更新文档 :root 元素上的 CSS 自定义变量（--login-*），从而提供零延迟的 DOM 重绘，而无需触发全页刷新。

---

## See Also

- [多租户 (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [身份验证 (Authentication)](../../technical-docs/03-module-identity)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Multi-Page Branding](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)

