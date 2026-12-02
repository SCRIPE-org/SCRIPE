# Документация Docker Compose

Полное архитектурное руководство и руководство по эксплуатации для dockerCompose в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для dockerCompose с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    compose(["Узел Compose"])
    infra{{"Узел Infra"}}
    api(["Узел Api"])
    web(["Узел Web"])
    compose -->|"Переход Orch"| infra
    infra -->|"Переход Deps"| api
    api -->|"Переход Upstream"| web
```

**Интерактивная симуляция CLI и терминала**

#### Start Stack

```bash
$ scripe docker up --infra --detach
Движок SCRIPE: Успешно выполнено для [Up]. Сгенерированные артефакты проверены без предупреждений.
```

#### Build Images

```bash
$ scripe docker build --tag 2.4.0 --no-cache
Движок SCRIPE: Успешно выполнено для [Build]. Сгенерированные артефакты проверены без предупреждений.
```

#### Container Health

```bash
$ scripe docker status --json
Движок SCRIPE: Успешно выполнено для [Status]. Сгенерированные артефакты проверены без предупреждений.
```

#### Production Bundle

```bash
$ scripe publish --target linux-x64 --self-contained
Движок SCRIPE: Успешно выполнено для [Publish]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Docker Compose

### Команда DockerUp

Выполняет корпоративную команду DockerUp с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда DockerDown

Выполняет корпоративную команду DockerDown с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда DockerBuild

Выполняет корпоративную команду DockerBuild с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда DockerLogs

Выполняет корпоративную команду DockerLogs с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда DockerStatus

Выполняет корпоративную команду DockerStatus с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe docker status [--json]

# Real-world usage:
$ scripe docker status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Format health, memory usage, and port mapping metrics as structured JSON |

### Команда Publish

Выполняет корпоративную команду Publish с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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
> **Документация Docker Compose**
> 
> Полное архитектурное руководство и руководство по эксплуатации для dockerCompose в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

