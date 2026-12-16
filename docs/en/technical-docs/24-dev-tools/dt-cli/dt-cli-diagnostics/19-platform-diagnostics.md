# Plat Diag

Run platform diagnostics (info, doctor), Undo Journal rollbacks, 20-theme customization, PR workflows, mobile checks, skill search, and OpenTelemetry tracing.

Deep architectural dive and developer guide for platDiag, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    probe(["Probe Node"])
    toolchain(["Toolchain Node"])
    db{{"Db Node"}}
    ready(["Ready Node"])
    probe -->|"CheckTools Transition"| toolchain
    toolchain -->|"CheckDb Transition"| db
    db -->|"Verify Transition"| ready
```

**Interactive CLI & Terminal Simulation**

#### Platform Doctor

```bash
$ scripe doctor --full
SCRIPE Engine: Executed successfully for [Doctor]. Generated artifacts verified with 0 warnings.
```

#### System Info

```bash
$ scripe info
SCRIPE Engine: Executed successfully for [Info]. Generated artifacts verified with 0 warnings.
```

#### Safe Scaffolding Undo

```bash
$ scripe undo --dry-run
SCRIPE Engine: Executed successfully for [Undo]. Generated artifacts verified with 0 warnings.
```

#### Health Probe

```bash
$ scripe health --ready
SCRIPE Engine: Executed successfully for [Health]. Generated artifacts verified with 0 warnings.
```

## Plat Diag

### Info Command

Executes platform operational workflow for Info with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe info [--json]

# Real-world usage:
$ scripe info
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output system environment, Node, .NET, pnpm, and Git versions as JSON |

### Doctor Command

Executes platform operational workflow for Doctor with type-safe parameters, verification gates, and dry-run preview support.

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

### Undo Command

Executes platform operational workflow for Undo with type-safe parameters, verification gates, and dry-run preview support.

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

### List Command

Executes platform operational workflow for List with type-safe parameters, verification gates, and dry-run preview support.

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

### Theme Command

Executes platform operational workflow for Theme with type-safe parameters, verification gates, and dry-run preview support.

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

### Health Command

Executes platform operational workflow for Health with type-safe parameters, verification gates, and dry-run preview support.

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

### Logs Command

Executes platform operational workflow for Logs with type-safe parameters, verification gates, and dry-run preview support.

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

### Trace Command

Executes platform operational workflow for Trace with type-safe parameters, verification gates, and dry-run preview support.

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
> **Plat Diag**
> 
> Run platform diagnostics (info, doctor), Undo Journal rollbacks, 20-theme customization, PR workflows, mobile checks, skill search, and OpenTelemetry tracing.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

