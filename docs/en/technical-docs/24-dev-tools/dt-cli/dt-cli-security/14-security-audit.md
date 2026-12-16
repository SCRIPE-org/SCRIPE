# Sec Audit

Run dependency vulnerability audits, license compliance checks, source secret scans, CORS policy verification, and PBAC permission audits.

Deep architectural dive and developer guide for secAudit, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    source(["Source Node"])
    ast{{"Ast Node"}}
    trivy(["Trivy Node"])
    gate(["Gate Node"])
    source -->|"Scan Transition"| ast
    ast -->|"DepScan Transition"| trivy
    trivy -->|"Validate Transition"| gate
```

**Interactive CLI & Terminal Simulation**

#### Security Scan

```bash
$ scripe audit --strict
SCRIPE Engine: Executed successfully for [Audit]. Generated artifacts verified with 0 warnings.
```

#### Generate Keys

```bash
$ scripe secrets generate --length 64
SCRIPE Engine: Executed successfully for [Secrets]. Generated artifacts verified with 0 warnings.
```

#### Secret Scan

```bash
$ scripe secret-scan --deep
SCRIPE Engine: Executed successfully for [Scan]. Generated artifacts verified with 0 warnings.
```

#### Permissions Map

```bash
$ scripe permissions audit --unused
SCRIPE Engine: Executed successfully for [Perm]. Generated artifacts verified with 0 warnings.
```

## Sec Audit

### SecretsGen Command

Executes platform operational workflow for SecretsGen with type-safe parameters, verification gates, and dry-run preview support.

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

### Audit Command

Executes platform operational workflow for Audit with type-safe parameters, verification gates, and dry-run preview support.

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

### SecretScan Command

Executes platform operational workflow for SecretScan with type-safe parameters, verification gates, and dry-run preview support.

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

### License Command

Executes platform operational workflow for License with type-safe parameters, verification gates, and dry-run preview support.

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

### Cors Command

Executes platform operational workflow for Cors with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe cors check [--env <env>]

# Real-world usage:
$ scripe cors check --env production
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --env <env> | string | production | Target environment configuration to verify against wildcard origin rules |

### PermAudit Command

Executes platform operational workflow for PermAudit with type-safe parameters, verification gates, and dry-run preview support.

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
> **Sec Audit**
> 
> Run dependency vulnerability audits, license compliance checks, source secret scans, CORS policy verification, and PBAC permission audits.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

