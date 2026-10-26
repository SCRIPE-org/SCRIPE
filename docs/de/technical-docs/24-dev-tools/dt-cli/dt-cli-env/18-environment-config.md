# Env Config Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für envConfig im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für envConfig mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    env(["Env-Knoten"])
    appsettings(["AppSettings-Knoten"])
    validator{{"Validator-Knoten"}}
    runtime(["Runtime-Knoten"])
    env -->|"Merge-Übergang"| appsettings
    appsettings -->|"Schema-Übergang"| validator
    validator -->|"Inject-Übergang"| runtime
```

**Interaktive CLI- & Terminal-Simulation**

#### Validate Configuration

```bash
$ scripe env validate --strict
SCRIPE Engine: Erfolgreich ausgeführt für [Validate]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Scaffold .env

```bash
$ scripe env init --template docker-compose
SCRIPE Engine: Erfolgreich ausgeführt für [Init]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Inspect Active Config

```bash
$ scripe config show --mask-secrets
SCRIPE Engine: Erfolgreich ausgeführt für [Show]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Set Config Key

```bash
$ scripe config set Database:Mode Multi
SCRIPE Engine: Erfolgreich ausgeführt für [Set]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Env Config Dokumentation

### EnvInit-Befehl

Führt den Enterprise-Befehl EnvInit mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### EnvValidate-Befehl

Führt den Enterprise-Befehl EnvValidate mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### EnvGen-Befehl

Führt den Enterprise-Befehl EnvGen mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### ConfigShow-Befehl

Führt den Enterprise-Befehl ConfigShow mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### ConfigGet-Befehl

Führt den Enterprise-Befehl ConfigGet mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe config get <keyPath>

# Real-world usage:
$ scripe config get Database:Provider
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical configuration path (e.g., Database:Mode, Jwt:Issuer) |

### ConfigSet-Befehl

Führt den Enterprise-Befehl ConfigSet mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### ConfigReset-Befehl

Führt den Enterprise-Befehl ConfigReset mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Env Config Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für envConfig im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

