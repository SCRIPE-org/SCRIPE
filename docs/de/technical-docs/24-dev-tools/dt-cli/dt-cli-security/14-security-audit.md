# Sec Audit Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für secAudit im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für secAudit mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    source(["Source-Knoten"])
    ast{{"Ast-Knoten"}}
    trivy(["Trivy-Knoten"])
    gate(["Gate-Knoten"])
    source -->|"Scan-Übergang"| ast
    ast -->|"DepScan-Übergang"| trivy
    trivy -->|"Validate-Übergang"| gate
```

**Interaktive CLI- & Terminal-Simulation**

#### Security Scan

```bash
$ scripe audit --strict
SCRIPE Engine: Erfolgreich ausgeführt für [Audit]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Generate Keys

```bash
$ scripe secrets generate --length 64
SCRIPE Engine: Erfolgreich ausgeführt für [Secrets]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Secret Scan

```bash
$ scripe secret-scan --deep
SCRIPE Engine: Erfolgreich ausgeführt für [Scan]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Permissions Map

```bash
$ scripe permissions audit --unused
SCRIPE Engine: Erfolgreich ausgeführt für [Perm]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Sec Audit Dokumentation

### SecretsGen-Befehl

Führt den Enterprise-Befehl SecretsGen mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe secrets generate [--length <n>] [--format hex|base64] [--env-file <path>]

# Real-world usage:
$ scripe secrets generate --length 32 --format base64
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --length <n> | integer | 32 | Entropy bit-length for cryptographically secure random bytes |
| --format <fmt> | hex | base64 | hex | Output encoding format for generated secret tokens |
| --env-file <path> | string (filepath) | - | Automatically inject generated keys into specified .env file |

### Audit-Befehl

Führt den Enterprise-Befehl Audit mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe audit [frontend|backend] [--fix] [--json] [--strict]

# Real-world usage:
$ scripe audit --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | all | all | Subsystem targeted for CVE vulnerability audit |
| --fix | boolean | false | Automatically update dependencies to non-vulnerable semantic versions |
| --json | boolean | false | Output vulnerabilities and CVSS scores as structured JSON |
| --strict | boolean | false | Fail immediately with exit code 1 on any Moderate or higher vulnerability |

### SecretScan-Befehl

Führt den Enterprise-Befehl SecretScan mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe secret-scan [--staged] [--deep] [--rules <path>]

# Real-world usage:
$ scripe secret-scan --staged
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --staged | boolean | false | Scan only git staged files before allowing commit execution |
| --deep | boolean | false | Scan entire git commit history for inadvertently committed tokens |
| --rules <path> | string (filepath) | - | Custom regex and entropy detection rule manifest |

### License-Befehl

Führt den Enterprise-Befehl License mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe license check [--allow <licenses>] [--json]

# Real-world usage:
$ scripe license check --allow MIT,Apache-2.0,BSD-3-Clause
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --allow <licenses> | comma-separated | MIT,Apache-2.0,BSD-3-Clause | Permitted open source license whitelist |
| --json | boolean | false | Export complete software bill of materials (SBOM) license table |

### Cors-Befehl

Führt den Enterprise-Befehl Cors mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe cors check [--env <env>]

# Real-world usage:
$ scripe cors check --env production
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --env <env> | string | production | Target environment configuration to verify against wildcard origin rules |

### PermAudit-Befehl

Führt den Enterprise-Befehl PermAudit mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe permissions audit [--unused] [--orphans]

# Real-world usage:
$ scripe permissions audit --unused
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --unused | boolean | false | Detect PBAC permissions registered in code but unreferenced in controllers |
| --orphans | boolean | false | Identify permissions in database missing from frontend route guards |

> [!NOTE]
> **Sec Audit Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für secAudit im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

