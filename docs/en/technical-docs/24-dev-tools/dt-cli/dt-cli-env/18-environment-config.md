# Env Config

Initialize and validate .env and appsettings configurations, generate frontend .env files, and mint cryptographic secrets and X.509 certificates.

Deep architectural dive and developer guide for envConfig, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    env(["Env Node"])
    appsettings(["AppSettings Node"])
    validator{{"Validator Node"}}
    runtime(["Runtime Node"])
    env -->|"Merge Transition"| appsettings
    appsettings -->|"Schema Transition"| validator
    validator -->|"Inject Transition"| runtime
```

**Interactive CLI & Terminal Simulation**

#### Validate Configuration

```bash
$ scripe env validate --strict
SCRIPE Engine: Executed successfully for [Validate]. Generated artifacts verified with 0 warnings.
```

#### Scaffold .env

```bash
$ scripe env init --template docker-compose
SCRIPE Engine: Executed successfully for [Init]. Generated artifacts verified with 0 warnings.
```

#### Inspect Active Config

```bash
$ scripe config show --mask-secrets
SCRIPE Engine: Executed successfully for [Show]. Generated artifacts verified with 0 warnings.
```

#### Set Config Key

```bash
$ scripe config set Database:Mode Multi
SCRIPE Engine: Executed successfully for [Set]. Generated artifacts verified with 0 warnings.
```

## Env Config

### EnvInit Command

Executes platform operational workflow for EnvInit with type-safe parameters, verification gates, and dry-run preview support.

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

### EnvValidate Command

Executes platform operational workflow for EnvValidate with type-safe parameters, verification gates, and dry-run preview support.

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

### EnvGen Command

Executes platform operational workflow for EnvGen with type-safe parameters, verification gates, and dry-run preview support.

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

### ConfigShow Command

Executes platform operational workflow for ConfigShow with type-safe parameters, verification gates, and dry-run preview support.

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

### ConfigGet Command

Executes platform operational workflow for ConfigGet with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe config get <keyPath>

# Real-world usage:
$ scripe config get Database:Provider
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical configuration path (e.g., Database:Mode, Jwt:Issuer) |

### ConfigSet Command

Executes platform operational workflow for ConfigSet with type-safe parameters, verification gates, and dry-run preview support.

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

### ConfigReset Command

Executes platform operational workflow for ConfigReset with type-safe parameters, verification gates, and dry-run preview support.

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
> **Env Config**
> 
> Initialize and validate .env and appsettings configurations, generate frontend .env files, and mint cryptographic secrets and X.509 certificates.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

