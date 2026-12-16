# Документация Plat Diag

Полное архитектурное руководство и руководство по эксплуатации для platDiag в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для platDiag с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    probe(["Узел Probe"])
    toolchain(["Узел Toolchain"])
    db{{"Узел Db"}}
    ready(["Узел Ready"])
    probe -->|"Переход CheckTools"| toolchain
    toolchain -->|"Переход CheckDb"| db
    db -->|"Переход Verify"| ready
```

**Интерактивная симуляция CLI и терминала**

#### Platform Doctor

```bash
$ scripe doctor --full
Движок SCRIPE: Успешно выполнено для [Doctor]. Сгенерированные артефакты проверены без предупреждений.
```

#### System Info

```bash
$ scripe info
Движок SCRIPE: Успешно выполнено для [Info]. Сгенерированные артефакты проверены без предупреждений.
```

#### Safe Scaffolding Undo

```bash
$ scripe undo --dry-run
Движок SCRIPE: Успешно выполнено для [Undo]. Сгенерированные артефакты проверены без предупреждений.
```

#### Health Probe

```bash
$ scripe health --ready
Движок SCRIPE: Успешно выполнено для [Health]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Plat Diag

### Команда Info

Выполняет корпоративную команду Info с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe info [--json]

# Real-world usage:
$ scripe info
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output system environment, Node, .NET, pnpm, and Git versions as JSON |

### Команда Doctor

Выполняет корпоративную команду Doctor с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe doctor [--full] [--fix]

# Real-world usage:
$ scripe doctor --full
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --full | boolean | false | Inspect .NET SDK, Node, pnpm, Docker, database connections, and ports |
| --fix | boolean | false | Automatically resolve toolchain configuration issues and install missing global tools |

### Команда Undo

Выполняет корпоративную команду Undo с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe undo [--list] [--id <transactionId>] [--dry-run] [--force]

# Backups stored in .scripe/undo/<id>/manifest.json & blobs/:
$ scripe undo --list
$ scripe undo --dry-run
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --list | boolean | false | List journaled generator/scaffolding runs |
| --id <id> | string | latest | Roll back a specific journaled run ID |
| --dry-run | boolean | false | Preview files that will be deleted or restored |
| --force | boolean | false | Revert even if files were manually edited after generation |

### Команда List

Выполняет корпоративную команду List с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe list <modules|features|routes|permissions> [--json]

# Real-world usage:
$ scripe list modules
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <type> | modules | features | routes | permissions | modules | Category of platform components to introspect |
| --json | boolean | false | Format introspection listing as structured JSON |

### Команда Theme

Выполняет корпоративную команду Theme с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe theme <list|current|preview|set> [theme] [--all] [--json]

# Choose from 20 visual directions (1-20 or ID e.g. tri-material):
$ scripe theme list
$ scripe theme set tri-material
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| list | current | preview | set | subcommand | - | List all 20 themes, inspect active config, preview banners, or persist theme |

### Команда Health

Выполняет корпоративную команду Health с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe health [--ready] [--url <url>]

# Real-world usage:
$ scripe health --ready
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --ready | boolean | false | Probe readiness endpoint checking DB, Redis, and message broker health |
| --url <url> | string (URI) | http://localhost:5000 | Custom target backend host to probe |

### Команда Logs

Выполняет корпоративную команду Logs с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe logs <backend|frontend> [--follow] [--level <level>]

# Real-world usage:
$ scripe logs backend --follow --level Warning
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | backend | Subsystem to tail logs from |
| --follow, -f | boolean | false | Stream real-time log entries continuously to stdout |
| --level <level> | Verbose|Debug|Information|Warning|Error|Fatal | Information | Minimum log level filter |

### Команда Trace

Выполняет корпоративную команду Trace с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe trace [--port <port>]
$ scripe pr <create|status> [-r <repo>] [-t <title>]
$ scripe mobile check [--analyze-only|--tests-only]
$ scripe skill <list|find> [query] [--json]
$ scripe eval-agent [--suite <name>] [--json]

# Real-world usage:
$ scripe pr status
$ scripe skill find "database rls"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| trace [-p <port>] | command | 4317 | Start terminal OpenTelemetry trace viewer |
| pr <create|status> | subcommand | - | Open template-populated PRs and inspect check-run readiness across repos |
| mobile check | command | - | Run flutter analyze & unit tests in SCRIPE-Coach-App |
| skill <list|find> | subcommand | - | Discover SCRIPE skills, CLI commands, and platform rules |
| eval-agent | command | - | Run agent discovery & safety benchmark suite |

> [!NOTE]
> **Документация Plat Diag**
> 
> Полное архитектурное руководство и руководство по эксплуатации для platDiag в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

