# Code App 架构指南

SCRIPE 平台生态中关于 codeApp 的完整架构规格、参数参考与运维实战指南。

深入解析 codeApp 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    ctrl(["Ctrl 节点"])
    handler(["Handler 节点"])
    repo{{"Repo 节点"}}
    db(["Db 节点"])
    ctrl -->|"Send 流转"| handler
    handler -->|"Query 流转"| repo
    repo -->|"Persist 流转"| db
```

**交互式命令行与终端模拟器**

#### Request/Response DTO

```bash
$ scripe new-dto Billing Invoice -p "Title:string,Total:decimal,Status:string"
SCRIPE 引擎：[Dto] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Repository Slice

```bash
$ scripe new-repository Billing Invoice
SCRIPE 引擎：[Repo] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### API Controller

```bash
$ scripe new-controller Billing Invoice
SCRIPE 引擎：[Ctrl] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Background Worker

```bash
$ scripe new-job Billing InvoiceCleanup -s "0 2 * * *"
SCRIPE 引擎：[Job] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Code App 架构指南

### NewDto 指令

生成带有 System.Text.Json 序列化特性与不可变性保证的请求及响应 DTO 记录类型。

<!-- Syntax & Example -->
```bash
$ scripe new-dto <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-dto Billing Invoice -p "Title:string,Amount:decimal,DueDate:datetime"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name |
| -p, --properties <props> | string (DSL) | - | Comma-separated Name:Type pairs |
| --dry-run | boolean | false | Preview DTO files |

### NewMapper 指令

生成零内存分配的高性能映射函数，用于在数据库 DTO 与充血领域实体之间进行类型转换。

<!-- Syntax & Example -->
```bash
$ scripe new-mapper <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-mapper Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity to map between DTO and Domain Entity |
| --dry-run | boolean | false | Preview mapping rules |

### NewRepo 指令

基于 EF Core DbSet 实现仓储接口，支持预编译查询缓存与全局软删除过滤。

<!-- Syntax & Example -->
```bash
$ scripe new-repository <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-repository Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for repository interface and EF implementation |
| --dry-run | boolean | false | Preview repository files |

### NewService 指令

生成领域应用服务，实现实体状态变更与发件箱事件之间的高内聚业务编排。

<!-- Syntax & Example -->
```bash
$ scripe new-service <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-service Billing TaxCalculatorService
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Application service class name |
| --dry-run | boolean | false | Preview service implementation |

### NewCtrl 指令

生成具备 REST CRUD 动词、PBAC 授权特性及 AstraFlow 分发的 ASP.NET Core API 控制器。

<!-- Syntax & Example -->
```bash
$ scripe new-controller <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-controller Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for RESTful CRUD controller |
| --dry-run | boolean | false | Preview controller code |

### NewJob 指令

生成实现 IAutoRegisteredJob 的周期性后台工作任务，支持可配置的 Cron 计划调度与取消令牌。

<!-- Syntax & Example -->
```bash
$ scripe new-job <module> <name> -s "<cron>" [--dry-run]

# Real-world usage:
$ scripe new-job Billing InactiveInvoicePruner -s "0 3 * * *"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Job name implementing IAutoRegisteredJob |
| -s, --schedule <cron> | string (cron) | 0 3 * * * | Standard 5-part cron expression for execution timing |
| --dry-run | boolean | false | Preview job class and DI registration |

### NewSeeder 指令

创建用于生产环境基础参考数据、开发环境模拟样本数据或测试夹具的数据库播种器。

<!-- Syntax & Example -->
```bash
$ scripe new-seeder <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-seeder Billing DefaultTaxRatesSeeder
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Database seeder class name implementing ICustomSeeder |
| --dry-run | boolean | false | Preview seeder class |

### NewMiddleware 指令

生成 ASP.NET Core 请求管道中间件，并在 Program.cs 中自动完成依赖注入注册。

<!-- Syntax & Example -->
```bash
$ scripe new-middleware <name> [--wire] [--stage <stage>] [--dry-run]

# Real-world usage:
$ scripe new-middleware RateLimitEnforcer --wire --stage security
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <name> | string (required) | - | Middleware class name (e.g., RateLimitEnforcer) |
| --wire | boolean | false | Automatically inject middleware into ASP.NET Core MiddlewarePipeline.cs |
| --stage <stage> | early | security | tenant | ratelimiting | routing | routing | Pipeline execution order stage |
| --dry-run | boolean | false | Preview middleware and pipeline modifications |

> [!NOTE]
> **Code App 架构指南**
> 
> SCRIPE 平台生态中关于 codeApp 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

