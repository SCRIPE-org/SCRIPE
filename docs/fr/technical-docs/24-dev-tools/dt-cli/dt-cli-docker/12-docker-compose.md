# Documentation Docker Compose

Référence architecturale et manuel opérationnel complet pour dockerCompose au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour dockerCompose, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    compose(["Nœud Compose"])
    infra{{"Nœud Infra"}}
    api(["Nœud Api"])
    web(["Nœud Web"])
    compose -->|"Transition Orch"| infra
    infra -->|"Transition Deps"| api
    api -->|"Transition Upstream"| web
```

**Simulation Interactive de CLI & Terminal**

#### Start Stack

```bash
$ scripe docker up --infra --detach
Moteur SCRIPE : Exécution réussie pour [Up]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Build Images

```bash
$ scripe docker build --tag 2.4.0 --no-cache
Moteur SCRIPE : Exécution réussie pour [Build]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Container Health

```bash
$ scripe docker status --json
Moteur SCRIPE : Exécution réussie pour [Status]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Production Bundle

```bash
$ scripe publish --target linux-x64 --self-contained
Moteur SCRIPE : Exécution réussie pour [Publish]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Docker Compose

### Commande DockerUp

Exécute la commande d'entreprise DockerUp avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande DockerDown

Exécute la commande d'entreprise DockerDown avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande DockerBuild

Exécute la commande d'entreprise DockerBuild avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande DockerLogs

Exécute la commande d'entreprise DockerLogs avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande DockerStatus

Exécute la commande d'entreprise DockerStatus avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe docker status [--json]

# Real-world usage:
$ scripe docker status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Format health, memory usage, and port mapping metrics as structured JSON |

### Commande Publish

Exécute la commande d'entreprise Publish avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Docker Compose**
> 
> Référence architecturale et manuel opérationnel complet pour dockerCompose au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

