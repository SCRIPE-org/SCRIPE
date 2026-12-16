# Plat Diag Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für platDiag im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für platDiag mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    probe(["Probe-Knoten"])
    toolchain(["Toolchain-Knoten"])
    db{{"Db-Knoten"}}
    ready(["Ready-Knoten"])
    probe -->|"CheckTools-Übergang"| toolchain
    toolchain -->|"CheckDb-Übergang"| db
    db -->|"Verify-Übergang"| ready
```

**Interaktive CLI- & Terminal-Simulation**

#### Platform Doctor

```bash
$ scripe doctor --full
SCRIPE Engine: Erfolgreich ausgeführt für [Doctor]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### System Info

```bash
$ scripe info
SCRIPE Engine: Erfolgreich ausgeführt für [Info]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Safe Scaffolding Undo

```bash
$ scripe undo --dry-run
SCRIPE Engine: Erfolgreich ausgeführt für [Undo]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Health Probe

```bash
$ scripe health --ready
SCRIPE Engine: Erfolgreich ausgeführt für [Health]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Plat Diag Dokumentation

### Info-Befehl

Führt den Enterprise-Befehl Info mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe info [--json]

# Real-world usage:
$ scripe info
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output system environment, Node, .NET, pnpm, and Git versions as JSON |

### Doctor-Befehl

Führt den Enterprise-Befehl Doctor mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Undo-Befehl

Führt den Enterprise-Befehl Undo mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### List-Befehl

Führt den Enterprise-Befehl List mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Theme-Befehl

Führt den Enterprise-Befehl Theme mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Health-Befehl

Führt den Enterprise-Befehl Health mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Logs-Befehl

Führt den Enterprise-Befehl Logs mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Trace-Befehl

Führt den Enterprise-Befehl Trace mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Plat Diag Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für platDiag im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

