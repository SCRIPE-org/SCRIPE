# Documentación de Sec Audit

Referencia arquitectónica y manual operativo completo para secAudit dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para secAudit, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    source(["Nodo Source"])
    ast{{"Nodo Ast"}}
    trivy(["Nodo Trivy"])
    gate(["Nodo Gate"])
    source -->|"Transición Scan"| ast
    ast -->|"Transición DepScan"| trivy
    trivy -->|"Transición Validate"| gate
```

**Simulación Interactiva de CLI y Terminal**

#### Security Scan

```bash
$ scripe audit --strict
Motor SCRIPE: Ejecutado exitosamente para [Audit]. Artefactos generados verificados sin advertencias.
```

#### Generate Keys

```bash
$ scripe secrets generate --length 64
Motor SCRIPE: Ejecutado exitosamente para [Secrets]. Artefactos generados verificados sin advertencias.
```

#### Secret Scan

```bash
$ scripe secret-scan --deep
Motor SCRIPE: Ejecutado exitosamente para [Scan]. Artefactos generados verificados sin advertencias.
```

#### Permissions Map

```bash
$ scripe permissions audit --unused
Motor SCRIPE: Ejecutado exitosamente para [Perm]. Artefactos generados verificados sin advertencias.
```

## Documentación de Sec Audit

### Comando SecretsGen

Ejecuta el comando empresarial SecretsGen con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Audit

Ejecuta el comando empresarial Audit con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando SecretScan

Ejecuta el comando empresarial SecretScan con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando License

Ejecuta el comando empresarial License con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Cors

Ejecuta el comando empresarial Cors con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe cors check [--env <env>]

# Real-world usage:
$ scripe cors check --env production
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --env <env> | string | production | Target environment configuration to verify against wildcard origin rules |

### Comando PermAudit

Ejecuta el comando empresarial PermAudit con parámetros de tipos seguros, puertas de seguridad y vista previa.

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
> **Documentación de Sec Audit**
> 
> Referencia arquitectónica y manual operativo completo para secAudit dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

