# Plat Diag

Comprehensive architectural reference and operational manual for platDiag within the SCRIPE ecosystem.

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
$ scripe undo --last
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
$ scripe undo [--last] [--id <transactionId>] [--confirm]

# Real-world usage:
$ scripe undo --last
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --last | boolean | true | Roll back the most recent scaffolding operation using transaction ledger |
| --id <id> | string | - | Specific scaffolding journal transaction ID to selectively reverse |
| --confirm | boolean | false | Bypass interactive terminal confirmation before file deletions |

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
$ scripe theme [default|matrix|cyberpunk|minimal]

# Real-world usage:
$ scripe theme cyberpunk
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [name] | string | default | CLI terminal aesthetic palette to activate for terminal outputs |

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
$ scripe trace <traceId>

# Real-world usage:
$ scripe trace tr-8f92a104
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <traceId> | string (required) | - | Distributed OpenTelemetry activity trace ID to inspect across microservices |

> [!NOTE]
> **Plat Diag**
> 
> Comprehensive architectural reference and operational manual for platDiag within the SCRIPE ecosystem.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

