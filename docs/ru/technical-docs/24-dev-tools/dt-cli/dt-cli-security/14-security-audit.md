# Документация Sec Audit

Полное архитектурное руководство и руководство по эксплуатации для secAudit в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для secAudit с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    source(["Узел Source"])
    ast{{"Узел Ast"}}
    trivy(["Узел Trivy"])
    gate(["Узел Gate"])
    source -->|"Переход Scan"| ast
    ast -->|"Переход DepScan"| trivy
    trivy -->|"Переход Validate"| gate
```

**Интерактивная симуляция CLI и терминала**

#### Security Scan

```bash
$ scripe audit --strict
Движок SCRIPE: Успешно выполнено для [Audit]. Сгенерированные артефакты проверены без предупреждений.
```

#### Generate Keys

```bash
$ scripe secrets generate --length 64
Движок SCRIPE: Успешно выполнено для [Secrets]. Сгенерированные артефакты проверены без предупреждений.
```

#### Secret Scan

```bash
$ scripe secret-scan --deep
Движок SCRIPE: Успешно выполнено для [Scan]. Сгенерированные артефакты проверены без предупреждений.
```

#### Permissions Map

```bash
$ scripe permissions audit --unused
Движок SCRIPE: Успешно выполнено для [Perm]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Sec Audit

### Команда SecretsGen

Выполняет корпоративную команду SecretsGen с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда Audit

Выполняет корпоративную команду Audit с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда SecretScan

Выполняет корпоративную команду SecretScan с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда License

Выполняет корпоративную команду License с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда Cors

Выполняет корпоративную команду Cors с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe cors check [--env <env>]

# Real-world usage:
$ scripe cors check --env production
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --env <env> | string | production | Target environment configuration to verify against wildcard origin rules |

### Команда PermAudit

Выполняет корпоративную команду PermAudit с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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
> **Документация Sec Audit**
> 
> Полное архитектурное руководство и руководство по эксплуатации для secAudit в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

