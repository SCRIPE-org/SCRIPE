# Documentation Sec Audit

Référence architecturale et manuel opérationnel complet pour secAudit au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour secAudit, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    source(["Nœud Source"])
    ast{{"Nœud Ast"}}
    trivy(["Nœud Trivy"])
    gate(["Nœud Gate"])
    source -->|"Transition Scan"| ast
    ast -->|"Transition DepScan"| trivy
    trivy -->|"Transition Validate"| gate
```

**Simulation Interactive de CLI & Terminal**

#### Security Scan

```bash
$ scripe audit --strict
Moteur SCRIPE : Exécution réussie pour [Audit]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Generate Keys

```bash
$ scripe secrets generate --length 64
Moteur SCRIPE : Exécution réussie pour [Secrets]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Secret Scan

```bash
$ scripe secret-scan --deep
Moteur SCRIPE : Exécution réussie pour [Scan]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Permissions Map

```bash
$ scripe permissions audit --unused
Moteur SCRIPE : Exécution réussie pour [Perm]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Sec Audit

### Commande SecretsGen

Exécute la commande d'entreprise SecretsGen avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande Audit

Exécute la commande d'entreprise Audit avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande SecretScan

Exécute la commande d'entreprise SecretScan avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande License

Exécute la commande d'entreprise License avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande Cors

Exécute la commande d'entreprise Cors avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe cors check [--env <env>]

# Real-world usage:
$ scripe cors check --env production
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --env <env> | string | production | Target environment configuration to verify against wildcard origin rules |

### Commande PermAudit

Exécute la commande d'entreprise PermAudit avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Sec Audit**
> 
> Référence architecturale et manuel opérationnel complet pour secAudit au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

