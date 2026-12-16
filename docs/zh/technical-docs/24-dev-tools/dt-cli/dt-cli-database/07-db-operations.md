# Db Ops 架构指南

SCRIPE 平台生态中关于 dbOps 的完整架构规格、参数参考与运维实战指南。

深入解析 dbOps 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    mutation(["Mutation 节点"])
    outbox{{"Outbox 节点"}}
    dispatcher(["Dispatcher 节点"])
    bus(["Bus 节点"])
    mutation -->|"Atomic 流转"| outbox
    outbox -->|"Poll 流转"| dispatcher
    dispatcher -->|"Publish 流转"| bus
```

**交互式命令行与终端模拟器**

#### Database Seeding

```bash
$ scripe db seed --dev -m Billing
SCRIPE 引擎：[Seed] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Encrypted Backup

```bash
$ scripe db backup --all -e staging
SCRIPE 引擎：[Backup] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Point-in-Time Restore

```bash
$ scripe db restore ./backups/billing.dump -e staging
SCRIPE 引擎：[Restore] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Outbox Dispatcher

```bash
$ scripe db outbox status --all
SCRIPE 引擎：[Outbox] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Db Ops 架构指南

### Seed 指令

执行企业级指令 Seed，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe db seed [options] / $ scripe db reseed [options]

# Real-world usage:
$ scripe db seed --dev -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Execute seeders for a specific module only |
| --dev | boolean | false | Include DevSeeder fixtures (test accounts, sample invoices) |
| --verify-idempotent | boolean | false | Run seeders twice consecutively to prove 2x idempotency |
| --dry-run | boolean | false | Preview seeders that would run without inserting rows |
| -e, --env <environment> | production | development | local | local | Target environment |

### Backup 指令

执行企业级指令 Backup，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe db backup [options] / $ scripe db restore <file> [options]

# Real-world usage:
$ scripe db backup --all -e staging
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | false | Backup all database schemas in active cluster |
| -m, --module <name> | string | - | Backup single module schema |
| -e, --env <env> | string | local | Environment configuration to connect to |
| <file> | string (filepath) | - | Backup archive file path for restore operation |

### ManageBackups 指令

执行企业级指令 ManageBackups，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe db list-backups / $ scripe db prune-backups [--keep <n>]

# Real-world usage:
$ scripe db prune-backups --keep 5
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --keep <n> | integer | 10 | Number of most recent backup archives to retain |

### Audit 指令

执行企业级指令 Audit，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe db compare | snapshot | history

# Real-world usage:
$ scripe db compare -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Specific module target for comparison or snapshot |

### Outbox 指令

执行企业级指令 Outbox，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe db outbox <status|replay|purge> [-m <name> | --all] [options]

# Real-world usage:
$ scripe db outbox status --all
$ scripe db outbox replay -m Billing
$ scripe db outbox purge --all --older-than 30 --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| status | subcommand | - | Inspect unprocessed Outbox/Inbox queue depth and schema topology |
| replay [--id <guid>] | subcommand | - | Reset dead-letter messages for automatic redelivery |
| purge --older-than <days> --confirm | subcommand (DESTRUCTIVE) | 30 | Purge processed Outbox/Inbox records past retention |

> [!NOTE]
> **Db Ops 架构指南**
> 
> SCRIPE 平台生态中关于 dbOps 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

