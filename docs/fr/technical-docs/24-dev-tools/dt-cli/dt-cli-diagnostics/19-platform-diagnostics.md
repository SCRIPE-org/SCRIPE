# Documentation Plat Diag

Référence architecturale et manuel opérationnel complet pour platDiag au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour platDiag, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    probe(["Nœud Probe"])
    toolchain(["Nœud Toolchain"])
    db{{"Nœud Db"}}
    ready(["Nœud Ready"])
    probe -->|"Transition CheckTools"| toolchain
    toolchain -->|"Transition CheckDb"| db
    db -->|"Transition Verify"| ready
```

**Simulation Interactive de CLI & Terminal**

#### Platform Doctor

```bash
$ scripe doctor --full
Moteur SCRIPE : Exécution réussie pour [Doctor]. Artefacts générés vérifiés avec 0 avertissement.
```

#### System Info

```bash
$ scripe info
Moteur SCRIPE : Exécution réussie pour [Info]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Safe Scaffolding Undo

```bash
$ scripe undo --last
Moteur SCRIPE : Exécution réussie pour [Undo]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Health Probe

```bash
$ scripe health --ready
Moteur SCRIPE : Exécution réussie pour [Health]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Plat Diag

### Commande Info

Exécute la commande d'entreprise Info avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe info [--json]

# Real-world usage:
$ scripe info
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output system environment, Node, .NET, pnpm, and Git versions as JSON |

### Commande Doctor

Exécute la commande d'entreprise Doctor avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande Undo

Exécute la commande d'entreprise Undo avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande List

Exécute la commande d'entreprise List avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande Theme

Exécute la commande d'entreprise Theme avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe theme [default|matrix|cyberpunk|minimal]

# Real-world usage:
$ scripe theme cyberpunk
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [name] | string | default | CLI terminal aesthetic palette to activate for terminal outputs |

### Commande Health

Exécute la commande d'entreprise Health avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande Logs

Exécute la commande d'entreprise Logs avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande Trace

Exécute la commande d'entreprise Trace avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Plat Diag**
> 
> Référence architecturale et manuel opérationnel complet pour platDiag au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

