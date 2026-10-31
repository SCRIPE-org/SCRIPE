# Env Config 架构指南

SCRIPE 平台生态中关于 envConfig 的完整架构规格、参数参考与运维实战指南。

深入解析 envConfig 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    env(["Env 节点"])
    appsettings(["AppSettings 节点"])
    validator{{"Validator 节点"}}
    runtime(["Runtime 节点"])
    env -->|"Merge 流转"| appsettings
    appsettings -->|"Schema 流转"| validator
    validator -->|"Inject 流转"| runtime
```

**交互式命令行与终端模拟器**

#### Validate Configuration

```bash
$ scripe env validate --strict
SCRIPE 引擎：[Validate] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Scaffold .env

```bash
$ scripe env init --template docker-compose
SCRIPE 引擎：[Init] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Inspect Active Config

```bash
$ scripe config show --mask-secrets
SCRIPE 引擎：[Show] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Set Config Key

```bash
$ scripe config set Database:Mode Multi
SCRIPE 引擎：[Set] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Env Config 架构指南

### EnvInit 指令

执行企业级指令 EnvInit，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe env init [--template <name>] [--overwrite]

# Real-world usage:
$ scripe env init --template docker-compose
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --template <name> | string | development | Template preset: development, docker-compose, staging, production |
| --overwrite | boolean | false | Overwrite existing .env and .env.local files |

### EnvValidate 指令

执行企业级指令 EnvValidate，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe env validate [--strict] [--file <path>]

# Real-world usage:
$ scripe env validate --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --strict | boolean | false | Verify that all required environment variables are set and non-empty |
| --file <path> | string (filepath) | .env | Specific environment file to validate against configuration schema |

### EnvGen 指令

执行企业级指令 EnvGen，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe env generate [--provider <provider>] [--out <path>]

# Real-world usage:
$ scripe env generate --provider PostgreSql
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --provider <provider> | SqlServer | PostgreSql | Oracle | PostgreSql | Target database provider connection string template |
| --out <path> | string (filepath) | .env.generated | Target output path for generated environment file |

### ConfigShow 指令

执行企业级指令 ConfigShow，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe config show [--mask-secrets] [--json]

# Real-world usage:
$ scripe config show --mask-secrets
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --mask-secrets | boolean | true | Redact sensitive password, token, and JWT private keys in stdout display |
| --json | boolean | false | Display effective merged appsettings configuration as structured JSON |

### ConfigGet 指令

执行企业级指令 ConfigGet，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe config get <keyPath>

# Real-world usage:
$ scripe config get Database:Provider
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical configuration path (e.g., Database:Mode, Jwt:Issuer) |

### ConfigSet 指令

执行企业级指令 ConfigSet，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe config set <keyPath> <value>

# Real-world usage:
$ scripe config set Database:Mode Multi
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical key identifier to modify in appsettings.json |
| <value> | string (required) | - | New configuration value to write |

### ConfigReset 指令

执行企业级指令 ConfigReset，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe config reset [--confirm]

# Real-world usage:
$ scripe config reset --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --confirm | boolean | false | Reset appsettings.json to pristine repo boilerplate default template |

> [!NOTE]
> **Env Config 架构指南**
> 
> SCRIPE 平台生态中关于 envConfig 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

