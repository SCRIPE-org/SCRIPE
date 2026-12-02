# Docker Compose Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für dockerCompose im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für dockerCompose mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    compose(["Compose-Knoten"])
    infra{{"Infra-Knoten"}}
    api(["Api-Knoten"])
    web(["Web-Knoten"])
    compose -->|"Orch-Übergang"| infra
    infra -->|"Deps-Übergang"| api
    api -->|"Upstream-Übergang"| web
```

**Interaktive CLI- & Terminal-Simulation**

#### Start Stack

```bash
$ scripe docker up --infra --detach
SCRIPE Engine: Erfolgreich ausgeführt für [Up]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Build Images

```bash
$ scripe docker build --tag 2.4.0 --no-cache
SCRIPE Engine: Erfolgreich ausgeführt für [Build]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Container Health

```bash
$ scripe docker status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Status]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Production Bundle

```bash
$ scripe publish --target linux-x64 --self-contained
SCRIPE Engine: Erfolgreich ausgeführt für [Publish]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Docker Compose Dokumentation

### DockerUp-Befehl

Führt den Enterprise-Befehl DockerUp mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### DockerDown-Befehl

Führt den Enterprise-Befehl DockerDown mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### DockerBuild-Befehl

Führt den Enterprise-Befehl DockerBuild mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### DockerLogs-Befehl

Führt den Enterprise-Befehl DockerLogs mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### DockerStatus-Befehl

Führt den Enterprise-Befehl DockerStatus mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe docker status [--json]

# Real-world usage:
$ scripe docker status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Format health, memory usage, and port mapping metrics as structured JSON |

### Publish-Befehl

Führt den Enterprise-Befehl Publish mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Docker Compose Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für dockerCompose im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

