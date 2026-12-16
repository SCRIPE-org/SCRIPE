# Docker Compose

Control Docker Compose stacks, monolith/observability profiles, container builds, log streaming, and health status.

Deep architectural dive and developer guide for dockerCompose, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    compose(["Compose Node"])
    infra{{"Infra Node"}}
    api(["Api Node"])
    web(["Web Node"])
    compose -->|"Orch Transition"| infra
    infra -->|"Deps Transition"| api
    api -->|"Upstream Transition"| web
```

**Interactive CLI & Terminal Simulation**

#### Start Stack

```bash
$ scripe docker up --infra --detach
SCRIPE Engine: Executed successfully for [Up]. Generated artifacts verified with 0 warnings.
```

#### Build Images

```bash
$ scripe docker build --tag 2.4.0 --no-cache
SCRIPE Engine: Executed successfully for [Build]. Generated artifacts verified with 0 warnings.
```

#### Container Health

```bash
$ scripe docker status --json
SCRIPE Engine: Executed successfully for [Status]. Generated artifacts verified with 0 warnings.
```

#### Production Bundle

```bash
$ scripe publish --target linux-x64 --self-contained
SCRIPE Engine: Executed successfully for [Publish]. Generated artifacts verified with 0 warnings.
```

## Docker Compose

### DockerUp Command

Executes platform operational workflow for DockerUp with type-safe parameters, verification gates, and dry-run preview support.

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

### DockerDown Command

Executes platform operational workflow for DockerDown with type-safe parameters, verification gates, and dry-run preview support.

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

### DockerBuild Command

Executes platform operational workflow for DockerBuild with type-safe parameters, verification gates, and dry-run preview support.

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

### DockerLogs Command

Executes platform operational workflow for DockerLogs with type-safe parameters, verification gates, and dry-run preview support.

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

### DockerStatus Command

Executes platform operational workflow for DockerStatus with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe docker status [--json]

# Real-world usage:
$ scripe docker status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Format health, memory usage, and port mapping metrics as structured JSON |

### Publish Command

Executes platform operational workflow for Publish with type-safe parameters, verification gates, and dry-run preview support.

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
> **Docker Compose**
> 
> Control Docker Compose stacks, monolith/observability profiles, container builds, log streaming, and health status.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

