# Code Ui 架构指南

SCRIPE 平台生态中关于 codeUi 的完整架构规格、参数参考与运维实战指南。

深入解析 codeUi 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    swagger(["Swagger 节点"])
    zod{{"Zod 节点"}}
    hook(["Hook 节点"])
    view(["View 节点"])
    swagger -->|"Generate 流转"| zod
    zod -->|"Validate 流转"| hook
    hook -->|"Render 流转"| view
```

**交互式命令行与终端模拟器**

#### TanStack Query Hook

```bash
$ scripe new-hook Billing useInvoiceStats
SCRIPE 引擎：[Hook] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### shadcn/ui Component

```bash
$ scripe new-component Billing InvoiceStatusBadge --type view
SCRIPE 引擎：[Comp] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Vite + TanStack Router Route Page

```bash
$ scripe new-page invoices/manage --permission "Billing.Invoices.Manage"
SCRIPE 引擎：[Page] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Swagger API Sync

```bash
$ scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
SCRIPE 引擎：[Sync] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Code Ui 架构指南

### NewHook 指令

生成具备自动缓存失效机制与 DI 容器注入的 TanStack React Query 钩子（useQuery / useMutation）。

<!-- Syntax & Example -->
```bash
$ scripe new-hook <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-hook Billing useInvoices
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target sub-module directory |
| <name> | string (required) | - | Hook function name (e.g., useInvoices) |
| --dry-run | boolean | false | Preview hook file |

### NewComponent 指令

生成严格遵循 @core/ui/* 共享设计系统基元规范的 React UI 组件。

<!-- Syntax & Example -->
```bash
$ scripe new-component <module> <name> [-t <type>] [--dry-run]

# Real-world usage:
$ scripe new-component Billing InvoiceTable -t view
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | React component name |
| -t, --type <type> | ui | view | form | card | list | dialog | ui | Component archetype and style preset |
| --dry-run | boolean | false | Preview component file |

### NewPage 指令

创建具备 PBAC 权限守卫、面包屑导航及响应式仪表盘容器布局的 Vite + TanStack Router 路由页面。

<!-- Syntax & Example -->
```bash
$ scripe new-page <route> [--permission <perm>] [--dry-run]

# Real-world usage:
$ scripe new-page billing/invoices/[id] --permission "Invoicing.View"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <route> | string (required) | - | TanStack Router path (e.g. billing/invoices/[id]) |
| --permission <perm> | string | - | PBAC permission to register manually in PAGE_PERMISSIONS |
| --dry-run | boolean | false | Preview the route file |

### NewZod 指令

执行企业级指令 NewZod，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe new-zod-schema <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-zod-schema Billing Invoice -p "Title:string:required,Amount:decimal:min(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for Zod schema |
| -p, --properties <props> | string (DSL) | - | Property definitions DSL |
| --dry-run | boolean | false | Preview Zod schema |

### NewZustand 指令

执行企业级指令 NewZustand，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe new-zustand-store <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-zustand-store Billing InvoiceSelection
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Store name (e.g., InvoiceSelection) |
| --dry-run | boolean | false | Preview store file |

### NewStorybook 指令

执行企业级指令 NewStorybook，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe new-storybook <module> <component> [--dry-run]

# Real-world usage:
$ scripe new-storybook Billing InvoiceCard
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <component> | string (required) | - | Target component name |
| --dry-run | boolean | false | Preview CSF3 story file |

### NewE2e 指令

生成 Playwright 端到端浏览器旅程测试，跨 Chromium、Firefox 与 WebKit 验证关键用户操作流。

<!-- Syntax & Example -->
```bash
$ scripe new-e2e-spec <module> <entity> [--route <route>] [--dry-run]

# Real-world usage:
$ scripe new-e2e-spec Billing Invoice --route billing/invoices
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name |
| --route <route> | string | {module}/{entity-kebab} | Frontend page route to target |
| --dry-run | boolean | false | Preview Playwright test spec |

### SyncApi 指令

直接从后端 OpenAPI 规范端点重新生成 TypeScript 类型、API 客户端服务以及 Zod 校验 Schema。

<!-- Syntax & Example -->
```bash
$ scripe sync-api <url> -m <module> [options]

# Real-world usage:
scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <url> | string (URL, required) | - | Swagger/OpenAPI JSON endpoint URL |
| -m, --module <module> | string (required) | - | Target frontend module name |
| --check | boolean | false | Drift gate: exit 1 if generated files differ from spec (CI) |
| --tag <tags> | string (comma-separated) | - | Only generate clients for specified OpenAPI tags |
| --prune | boolean | false | Delete generated clients whose tag no longer exists in spec |
| --json | boolean | false | Machine-readable change report |
| --dry-run | boolean | false | Preview generated clients without disk mutation |

### Flutter BLoC 与页面生成器 (new-bloc, new-screen)

在 SCRIPE-Coach-App 中生成 SafeBloc 状态管理三件套与 Flutter 页面组件。

<!-- Flutter BLoC & Screen (SCRIPE-Coach-App) -->
```bash
$ scripe new-bloc <feature> [blocName] [--dry-run]
$ scripe new-screen <feature> [screenName] [--with-bloc] [--with-repository] [--dry-run]

# Real-world usage:
$ scripe new-screen training SessionPlanner --with-bloc --with-repository
```

> [!NOTE]
> **Code Ui 架构指南**
> 
> SCRIPE 平台生态中关于 codeUi 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

