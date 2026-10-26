# Code Domain 架构指南

SCRIPE 平台生态中关于 codeDomain 的完整架构规格、参数参考与运维实战指南。

深入解析 codeDomain 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    entity(["Entity 节点"])
    sm{{"Sm 节点"}}
    event(["Event 节点"])
    outbox(["Outbox 节点"])
    entity -->|"Transition 流转"| sm
    sm -->|"Raise 流转"| event
    event -->|"Capture 流转"| outbox
```

**交互式命令行与终端模拟器**

#### Domain Event

```bash
$ scripe new-event Billing InvoicePaid -p "InvoiceId:Guid,Amount:decimal"
SCRIPE 引擎：[Event] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Ardalis Specification

```bash
$ scripe new-spec Billing Invoice --filter "status,dateRange,customer"
SCRIPE 引擎：[Spec] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### State Machine DSL

```bash
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/Pay=Sent|Overdue~Paid"
SCRIPE 引擎：[Sm] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Cross-Module Contract

```bash
$ scripe new-contract Billing CustomerContract
SCRIPE 引擎：[Contract] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Code Domain 架构指南

### NewEvent 指令

构建包含事务性发件箱捕获与事件处理程序骨架的 AstraFlow 领域事件记录。

<!-- Syntax & Example -->
```bash
$ scripe new-event <module> <event> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-event Billing InvoiceIssued -p "InvoiceId:Guid,TenantId:Guid,TotalAmount:decimal"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Owning domain module |
| <event> | string (required) | - | Event record name (e.g., InvoiceIssued) |
| -p, --properties <props> | string (DSL) | - | Comma-separated Name:Type properties |
| --dry-run | boolean | false | Preview event contract without writing |

### NewSpec 指令

创建具备关键字搜索、多列排序与分页谓词的可复用 Ardalis.Specification 查询规范过滤器。

<!-- Syntax & Example -->
```bash
$ scripe new-spec <module> <entity> --filter "<filters>" [--dry-run]

# Real-world usage:
$ scripe new-spec Billing Invoice --filter "status,client,search"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for specification queries |
| --filter <filters> | string (comma-separated) | - | Filter predicates to scaffold into query specification |
| --dry-run | boolean | false | Preview specification class |

### NewValidator 指令

生成强制执行业务约束、字符串长度限制与级联失败模式的 FluentValidation 验证规则类。

<!-- Syntax & Example -->
```bash
$ scripe new-validator <module> <command> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-validator Billing CreateInvoice -p "Title:required:maxLength(200),Amount:greaterThan(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <command> | string (required) | - | Command to validate (e.g., CreateInvoice) |
| -p, --properties <props> | string (DSL) | - | Property validation rules DSL |
| --dry-run | boolean | false | Preview FluentValidation class |

### NewEnum 指令

生成具备显式整型下标与字符串 JSON 序列化特性的强类型领域枚举。

<!-- Syntax & Example -->
```bash
$ scripe new-enum <module> <name> "<values>" [--dry-run]

# Real-world usage:
$ scripe new-enum Billing InvoiceStatus "Draft,Sent,Paid,Overdue,Cancelled"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Enum type name |
| <values> | string (comma-separated) | - | Enum member identifiers |
| --dry-run | boolean | false | Preview enum declaration |

### NewStateMachine 指令

生成用于管控实体生命周期状态流转的有限状态机，支持守卫条件（Guard）与事件钩子。

<!-- Syntax & Example -->
```bash
$ scripe new-state-machine <module> <entity> --spec "<spec>" [--dry-run]

# Real-world usage:
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/MarkPaid=Sent|Overdue~Paid"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity possessing the enum state field |
| --spec <spec> | string (DSL) | - | State transition DSL: "Field:Action=From~To/Action2=From1|From2~To" |
| -p, --properties <props> | string (DSL) | - | Validate state states against entity property DSL |
| --dry-run | boolean | false | Preview state machine and generated xUnit tests |

### NewContract 指令

在 Core 核心层定义跨模块接口契约，避免引入直接的物理项目耦合依赖。

<!-- Syntax & Example -->
```bash
$ scripe new-contract <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-contract Billing CustomerReadContract
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Owning module exposing the contract |
| <name> | string (required) | - | Contract interface and summary record name |
| --dry-run | boolean | false | Preview contract files |

### EvolveEntity 指令

对现有领域实体实施向后兼容的属性添加或类型变更，并自动附带数据库迁移指引。

<!-- Syntax & Example -->
```bash
$ scripe evolve-entity <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe evolve-entity Billing Invoice -p "TaxExemptReason:string?,DiscountPercentage:decimal:default(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Target entity to evolve |
| -p, --properties <props> | string (DSL) | - | New property definitions to append to Entity & EF configuration |
| --dry-run | boolean | false | Preview AST property modifications |

> [!NOTE]
> **Code Domain 架构指南**
> 
> SCRIPE 平台生态中关于 codeDomain 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code App 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

