# Documentación de Docker Compose

Referencia arquitectónica y manual operativo completo para dockerCompose dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para dockerCompose, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    compose(["Nodo Compose"])
    infra{{"Nodo Infra"}}
    api(["Nodo Api"])
    web(["Nodo Web"])
    compose -->|"Transición Orch"| infra
    infra -->|"Transición Deps"| api
    api -->|"Transición Upstream"| web
```

**Simulación Interactiva de CLI y Terminal**

#### Start Stack

```bash
$ scripe docker up --infra --detach
Motor SCRIPE: Ejecutado exitosamente para [Up]. Artefactos generados verificados sin advertencias.
```

#### Build Images

```bash
$ scripe docker build --tag 2.4.0 --no-cache
Motor SCRIPE: Ejecutado exitosamente para [Build]. Artefactos generados verificados sin advertencias.
```

#### Container Health

```bash
$ scripe docker status --json
Motor SCRIPE: Ejecutado exitosamente para [Status]. Artefactos generados verificados sin advertencias.
```

#### Production Bundle

```bash
$ scripe publish --target linux-x64 --self-contained
Motor SCRIPE: Ejecutado exitosamente para [Publish]. Artefactos generados verificados sin advertencias.
```

## Documentación de Docker Compose

### Comando DockerUp

Ejecuta el comando empresarial DockerUp con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando DockerDown

Ejecuta el comando empresarial DockerDown con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando DockerBuild

Ejecuta el comando empresarial DockerBuild con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando DockerLogs

Ejecuta el comando empresarial DockerLogs con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando DockerStatus

Ejecuta el comando empresarial DockerStatus con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe docker status [--json]

# Real-world usage:
$ scripe docker status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Format health, memory usage, and port mapping metrics as structured JSON |

### Comando Publish

Ejecuta el comando empresarial Publish con parámetros de tipos seguros, puertas de seguridad y vista previa.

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
> **Documentación de Docker Compose**
> 
> Referencia arquitectónica y manual operativo completo para dockerCompose dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

