# توثيق Docker Compose

مرجع معماري ودليل تشغيلي شامل لـ dockerCompose ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ dockerCompose، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    compose(["عقدة Compose"])
    infra{{"عقدة Infra"}}
    api(["عقدة Api"])
    web(["عقدة Web"])
    compose -->|"انتقال Orch"| infra
    infra -->|"انتقال Deps"| api
    api -->|"انتقال Upstream"| web
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Start Stack

```bash
$ scripe docker up --infra --detach
محرك SCRIPE: تم التنفيذ بنجاح لـ [Up]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Build Images

```bash
$ scripe docker build --tag 2.4.0 --no-cache
محرك SCRIPE: تم التنفيذ بنجاح لـ [Build]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Container Health

```bash
$ scripe docker status --json
محرك SCRIPE: تم التنفيذ بنجاح لـ [Status]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Production Bundle

```bash
$ scripe publish --target linux-x64 --self-contained
محرك SCRIPE: تم التنفيذ بنجاح لـ [Publish]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Docker Compose

### أمر DockerUp

تنفيذ الأمر المؤسسي DockerUp مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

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

### أمر DockerDown

تنفيذ الأمر المؤسسي DockerDown مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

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

### أمر DockerBuild

تنفيذ الأمر المؤسسي DockerBuild مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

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

### أمر DockerLogs

تنفيذ الأمر المؤسسي DockerLogs مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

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

### أمر DockerStatus

تنفيذ الأمر المؤسسي DockerStatus مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe docker status [--json]

# Real-world usage:
$ scripe docker status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Format health, memory usage, and port mapping metrics as structured JSON |

### أمر Publish

تنفيذ الأمر المؤسسي Publish مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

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
> **توثيق Docker Compose**
> 
> مرجع معماري ودليل تشغيلي شامل لـ dockerCompose ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

