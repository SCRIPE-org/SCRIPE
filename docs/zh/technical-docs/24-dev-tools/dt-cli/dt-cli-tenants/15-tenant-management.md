# Tenant Mgmt 架构指南

SCRIPE 平台生态中关于 tenantMgmt 的完整架构规格、参数参考与运维实战指南。

深入解析 tenantMgmt 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    req(["Req 节点"])
    gate{{"Gate 节点"}}
    filter(["Filter 节点"])
    db(["Db 节点"])
    req -->|"Resolve 流转"| gate
    gate -->|"Scope 流转"| filter
    filter -->|"Isolate 流转"| db
```

**交互式命令行与终端模拟器**

#### List Tenants

```bash
$ scripe tenant list --active
SCRIPE 引擎：[List] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Verify Isolation

```bash
$ scripe tenant verify --all --leak-check
SCRIPE 引擎：[Verify] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Clone Tenant

```bash
$ scripe tenant clone 8a1e-4bf2 --target staging-demo
SCRIPE 引擎：[Clone] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### GDPR DSR Export

```bash
$ scripe tenant export 8a1e-4bf2 --format zip
SCRIPE 引擎：[Export] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Tenant Mgmt 架构指南

### TenantList 指令

执行企业级指令 TenantList，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe tenant list [--active] [--status <status>] [--json]

# Real-world usage:
$ scripe tenant list --active
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --active | boolean | false | Filter output to currently active, non-suspended tenant accounts |
| --status <status> | string | all | Filter by tenant subscription lifecycle: trial, active, grace, suspended |
| --json | boolean | false | Format tenant metadata and resource allocation stats as JSON |

### TenantVerify 指令

执行企业级指令 TenantVerify，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe tenant verify [id] [--all] [--leak-check] [--strict]

# Real-world usage:
$ scripe tenant verify --all --leak-check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [id] | guid | - | Specific tenant ID to verify against cross-tenant isolation predicates |
| --all | boolean | false | Execute cross-tenant leakage matrix check across all tenant databases |
| --leak-check | boolean | true | Inject foreign keys and verify that DbContext query filters block access |
| --strict | boolean | false | Halt build pipeline if any entity query misses HasQueryFilter(TenantId) |

### TenantClone 指令

执行企业级指令 TenantClone，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe tenant clone <sourceId> --target <newIdentifier> [--anonymize]

# Real-world usage:
$ scripe tenant clone 8a1e-4bf2 --target staging-demo --anonymize
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <sourceId> | guid (required) | - | Source tenant identifier to clone data from |
| --target <name> | string (required) | - | Identifier name for newly created destination tenant workspace |
| --anonymize | boolean | false | Scramble PII data (names, emails, phone numbers) during copy pass |

### TenantExport 指令

执行企业级指令 TenantExport，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe tenant export <id> [--format json|zip] [--out <path>]

# Real-world usage:
$ scripe tenant export 8a1e-4bf2 --format zip --out ./dsr-exports
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <id> | guid (required) | - | Tenant ID to package for GDPR/CCPA data portability compliance |
| --format <fmt> | json | zip | zip | Package format: raw JSON stream or compressed archive |
| --out <path> | string (filepath) | ./exports | Destination folder for exported data archives |

> [!NOTE]
> **Tenant Mgmt 架构指南**
> 
> SCRIPE 平台生态中关于 tenantMgmt 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

