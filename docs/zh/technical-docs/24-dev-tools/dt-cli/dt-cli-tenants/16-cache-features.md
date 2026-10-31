# Cache Feat 架构指南

SCRIPE 平台生态中关于 cacheFeat 的完整架构规格、参数参考与运维实战指南。

深入解析 cacheFeat 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    query(["Query 节点"])
    l1(["L1 节点"])
    redis{{"Redis 节点"}}
    db(["Db 节点"])
    query -->|"CheckL1 流转"| l1
    l1 -->|"CheckRedis 流转"| redis
    redis -->|"MissDb 流转"| db
```

**交互式命令行与终端模拟器**

#### Cache Metrics

```bash
$ scripe cache stats
SCRIPE 引擎：[Stats] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Flush Module Cache

```bash
$ scripe cache flush -m Billing --pattern 'invoices:*'
SCRIPE 引擎：[Flush] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Test Webhook

```bash
$ scripe webhook test Billing.InvoiceCreated --target http://localhost:8080/hook
SCRIPE 引擎：[Webhook] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Feature Toggle

```bash
$ scripe feature toggle Invoicing.AdvancedReports --enable
SCRIPE 引擎：[Toggle] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Cache Feat 架构指南

### CacheFlush 指令

清空租户范围或全局 L2 Redis 缓存键，同时保留系统认证令牌及活跃的分布式锁。

<!-- Syntax & Example -->
```bash
$ scripe cache flush [-m <module>] [--pattern <pattern>] [--all]

# Real-world usage:
$ scripe cache flush -m Billing --pattern 'invoices:*'
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | all | Target module namespace to invalidate |
| --pattern <pattern> | string (glob) | * | Redis key pattern filter (e.g., 'tenant:*:rates') |
| --all | boolean | false | Completely flush entire Redis database (requires confirmation) |

### CacheStats 指令

报告实时 Redis 内存占用、命中/未命中率、键总数以及连接池饱和度指标。

<!-- Syntax & Example -->
```bash
$ scripe cache stats [--json]

# Real-world usage:
$ scripe cache stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output hit/miss ratios, key counts, and memory consumption as JSON |

### WebhookTest 指令

向已注册的租户终端节点分发合成 Webhook 载荷，以检验 HMAC 签名校验与网络交付能力。

<!-- Syntax & Example -->
```bash
$ scripe webhook test <eventType> --target <url> [--secret <key>]

# Real-world usage:
$ scripe webhook test Billing.InvoiceCreated --target https://webhook.site/test
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <eventType> | string (required) | - | Domain event type identifier to simulate (e.g., Billing.InvoiceCreated) |
| --target <url> | string (URI, required) | - | HTTP endpoint destination to receive signed webhook payload |
| --secret <key> | string | auto | Shared secret used to compute X-Signature-SHA256 HMAC header |

### FeatToggle 指令

动态启闭特性标记，并通过 Redis 发布/订阅机制在运行时即时传播，无需重启服务。

<!-- Syntax & Example -->
```bash
$ scripe feature toggle <featureName> [--enable|--disable] [--tenant <id>]

# Real-world usage:
$ scripe feature toggle Billing.MultiCurrency --enable
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <featureName> | string (required) | - | Feature flag key declared in module specification |
| --enable | boolean | false | Activate the feature flag globally or for designated tenant |
| --disable | boolean | false | Deactivate the feature flag immediately |
| --tenant <id> | guid | - | Scope feature toggle to an individual tenant workspace |

### FeatList 指令

列出所有平台与模块特性标记及其当前灰度发布状态、租户级覆盖规则及配额约束。

<!-- Syntax & Example -->
```bash
$ scripe feature list [--module <name>] [--json]

# Real-world usage:
$ scripe feature list
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --module <name> | string | all | Filter feature flags by declaring module |
| --json | boolean | false | Format active/inactive feature matrix as JSON |

> [!NOTE]
> **Cache Feat 架构指南**
> 
> SCRIPE 平台生态中关于 cacheFeat 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

