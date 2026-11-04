# Documentación de Plat Diag

Referencia arquitectónica y manual operativo completo para platDiag dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para platDiag, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    probe(["Nodo Probe"])
    toolchain(["Nodo Toolchain"])
    db{{"Nodo Db"}}
    ready(["Nodo Ready"])
    probe -->|"Transición CheckTools"| toolchain
    toolchain -->|"Transición CheckDb"| db
    db -->|"Transición Verify"| ready
```

**Simulación Interactiva de CLI y Terminal**

#### Platform Doctor

```bash
$ scripe doctor --full
Motor SCRIPE: Ejecutado exitosamente para [Doctor]. Artefactos generados verificados sin advertencias.
```

#### System Info

```bash
$ scripe info
Motor SCRIPE: Ejecutado exitosamente para [Info]. Artefactos generados verificados sin advertencias.
```

#### Safe Scaffolding Undo

```bash
$ scripe undo --last
Motor SCRIPE: Ejecutado exitosamente para [Undo]. Artefactos generados verificados sin advertencias.
```

#### Health Probe

```bash
$ scripe health --ready
Motor SCRIPE: Ejecutado exitosamente para [Health]. Artefactos generados verificados sin advertencias.
```

## Documentación de Plat Diag

### Comando Info

Ejecuta el comando empresarial Info con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe info [--json]

# Real-world usage:
$ scripe info
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output system environment, Node, .NET, pnpm, and Git versions as JSON |

### Comando Doctor

Ejecuta el comando empresarial Doctor con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Undo

Ejecuta el comando empresarial Undo con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando List

Ejecuta el comando empresarial List con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Theme

Ejecuta el comando empresarial Theme con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe theme [default|matrix|cyberpunk|minimal]

# Real-world usage:
$ scripe theme cyberpunk
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [name] | string | default | CLI terminal aesthetic palette to activate for terminal outputs |

### Comando Health

Ejecuta el comando empresarial Health con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Logs

Ejecuta el comando empresarial Logs con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Trace

Ejecuta el comando empresarial Trace con parámetros de tipos seguros, puertas de seguridad y vista previa.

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
> **Documentación de Plat Diag**
> 
> Referencia arquitectónica y manual operativo completo para platDiag dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

