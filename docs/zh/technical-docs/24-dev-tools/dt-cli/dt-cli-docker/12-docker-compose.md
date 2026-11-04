# Docker Compose 架构指南

SCRIPE 平台生态中关于 dockerCompose 的完整架构规格、参数参考与运维实战指南。

深入解析 dockerCompose 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    compose(["Compose 节点"])
    infra{{"Infra 节点"}}
    api(["Api 节点"])
    web(["Web 节点"])
    compose -->|"Orch 流转"| infra
    infra -->|"Deps 流转"| api
    api -->|"Upstream 流转"| web
```

**交互式命令行与终端模拟器**

#### Start Stack

```bash
$ scripe docker up --infra --detach
SCRIPE 引擎：[Up] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Build Images

```bash
$ scripe docker build --tag 2.4.0 --no-cache
SCRIPE 引擎：[Build] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Container Health

```bash
$ scripe docker status --json
SCRIPE 引擎：[Status] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Production Bundle

```bash
$ scripe publish --target linux-x64 --self-contained
SCRIPE 引擎：[Publish] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Docker Compose 架构指南

### DockerUp 指令

执行企业级指令 DockerUp，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe docker up [--infra] [--build] [--detach] [-m <module>]

# Real-world usage:
$ scripe docker up --infra --detach
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --infra | boolean | false | Start only foundational infrastructure containers (PostgreSQL, Redis, RabbitMQ) |
| --build | boolean | false | Force rebuild of container images before starting services |
| --detach, -d | boolean | true | Run containers in background daemon mode and print container IDs |
| -m, --module <name> | string | all | Start only the container corresponding to a specific module class library |

### DockerDown 指令

执行企业级指令 DockerDown，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe docker down [--volumes] [--remove-orphans]

# Real-world usage:
$ scripe docker down --volumes
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --volumes, -v | boolean | false | Purge persistent container volume stores and reset database state |
| --remove-orphans | boolean | true | Remove containers for services not defined in current compose manifest |

### DockerBuild 指令

执行企业级指令 DockerBuild，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe docker build [--tag <tag>] [--no-cache] [--push]

# Real-world usage:
$ scripe docker build --tag v1.0.0 --no-cache
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --tag <tag> | string | latest | Image tag identifier to stamp onto generated OCI image manifests |
| --no-cache | boolean | false | Do not use cached build layers during image compilation |
| --push | boolean | false | Push compiled images to remote registry specified in SCRIPE_DOCKER_REGISTRY |

### DockerLogs 指令

执行企业级指令 DockerLogs，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe docker logs [service] [--follow] [--tail <lines>]

# Real-world usage:
$ scripe docker logs api --follow --tail 100
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [service] | string | all | Target service name to stream logs from (e.g., api, postgres, redis) |
| --follow, -f | boolean | false | Stream real-time log outputs continuously to stdout |
| --tail <n> | integer | 50 | Number of trailing log lines to output from each service buffer |

### DockerStatus 指令

执行企业级指令 DockerStatus，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe docker status [--json]

# Real-world usage:
$ scripe docker status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Format health, memory usage, and port mapping metrics as structured JSON |

### Publish 指令

执行企业级指令 Publish，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

<!-- Syntax & Example -->
```bash
$ scripe publish [--target <rid>] [--self-contained] [--out <dir>]

# Real-world usage:
$ scripe publish --target linux-x64 --self-contained --out ./dist/release
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <rid> | string | win-x64 | linux-x64 | Target Runtime Identifier (RID) for AOT compilation |
| --self-contained | boolean | true | Bundle .NET runtime inside artifact package without host prerequisites |
| --out <dir> | string (filepath) | ./dist/publish | Destination directory path for compiled production binaries |

> [!NOTE]
> **Docker Compose 架构指南**
> 
> SCRIPE 平台生态中关于 dockerCompose 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

