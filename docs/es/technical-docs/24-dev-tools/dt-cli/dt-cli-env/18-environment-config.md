# Documentación de Env Config

Referencia arquitectónica y manual operativo completo para envConfig dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para envConfig, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    env(["Nodo Env"])
    appsettings(["Nodo AppSettings"])
    validator{{"Nodo Validator"}}
    runtime(["Nodo Runtime"])
    env -->|"Transición Merge"| appsettings
    appsettings -->|"Transición Schema"| validator
    validator -->|"Transición Inject"| runtime
```

**Simulación Interactiva de CLI y Terminal**

#### Validate Configuration

```bash
$ scripe env validate --strict
Motor SCRIPE: Ejecutado exitosamente para [Validate]. Artefactos generados verificados sin advertencias.
```

#### Scaffold .env

```bash
$ scripe env init --template docker-compose
Motor SCRIPE: Ejecutado exitosamente para [Init]. Artefactos generados verificados sin advertencias.
```

#### Inspect Active Config

```bash
$ scripe config show --mask-secrets
Motor SCRIPE: Ejecutado exitosamente para [Show]. Artefactos generados verificados sin advertencias.
```

#### Set Config Key

```bash
$ scripe config set Database:Mode Multi
Motor SCRIPE: Ejecutado exitosamente para [Set]. Artefactos generados verificados sin advertencias.
```

## Documentación de Env Config

### Comando EnvInit

Ejecuta el comando empresarial EnvInit con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe env init [--template <name>] [--overwrite]

# Real-world usage:
$ scripe env init --template docker-compose
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --template <name> | string | development | Template preset: development, docker-compose, staging, production |
| --overwrite | boolean | false | Overwrite existing .env and .env.local files |

### Comando EnvValidate

Ejecuta el comando empresarial EnvValidate con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe env validate [--strict] [--file <path>]

# Real-world usage:
$ scripe env validate --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --strict | boolean | false | Verify that all required environment variables are set and non-empty |
| --file <path> | string (filepath) | .env | Specific environment file to validate against configuration schema |

### Comando EnvGen

Ejecuta el comando empresarial EnvGen con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe env generate [--provider <provider>] [--out <path>]

# Real-world usage:
$ scripe env generate --provider PostgreSql
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --provider <provider> | SqlServer | PostgreSql | Oracle | PostgreSql | Target database provider connection string template |
| --out <path> | string (filepath) | .env.generated | Target output path for generated environment file |

### Comando ConfigShow

Ejecuta el comando empresarial ConfigShow con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe config show [--mask-secrets] [--json]

# Real-world usage:
$ scripe config show --mask-secrets
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --mask-secrets | boolean | true | Redact sensitive password, token, and JWT private keys in stdout display |
| --json | boolean | false | Display effective merged appsettings configuration as structured JSON |

### Comando ConfigGet

Ejecuta el comando empresarial ConfigGet con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe config get <keyPath>

# Real-world usage:
$ scripe config get Database:Provider
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical configuration path (e.g., Database:Mode, Jwt:Issuer) |

### Comando ConfigSet

Ejecuta el comando empresarial ConfigSet con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe config set <keyPath> <value>

# Real-world usage:
$ scripe config set Database:Mode Multi
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical key identifier to modify in appsettings.json |
| <value> | string (required) | - | New configuration value to write |

### Comando ConfigReset

Ejecuta el comando empresarial ConfigReset con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe config reset [--confirm]

# Real-world usage:
$ scripe config reset --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --confirm | boolean | false | Reset appsettings.json to pristine repo boilerplate default template |

> [!NOTE]
> **Documentación de Env Config**
> 
> Referencia arquitectónica y manual operativo completo para envConfig dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

