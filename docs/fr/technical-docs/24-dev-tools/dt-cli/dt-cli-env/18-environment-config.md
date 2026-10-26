# Documentation Env Config

Référence architecturale et manuel opérationnel complet pour envConfig au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour envConfig, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    env(["Nœud Env"])
    appsettings(["Nœud AppSettings"])
    validator{{"Nœud Validator"}}
    runtime(["Nœud Runtime"])
    env -->|"Transition Merge"| appsettings
    appsettings -->|"Transition Schema"| validator
    validator -->|"Transition Inject"| runtime
```

**Simulation Interactive de CLI & Terminal**

#### Validate Configuration

```bash
$ scripe env validate --strict
Moteur SCRIPE : Exécution réussie pour [Validate]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Scaffold .env

```bash
$ scripe env init --template docker-compose
Moteur SCRIPE : Exécution réussie pour [Init]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Inspect Active Config

```bash
$ scripe config show --mask-secrets
Moteur SCRIPE : Exécution réussie pour [Show]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Set Config Key

```bash
$ scripe config set Database:Mode Multi
Moteur SCRIPE : Exécution réussie pour [Set]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Env Config

### Commande EnvInit

Exécute la commande d'entreprise EnvInit avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande EnvValidate

Exécute la commande d'entreprise EnvValidate avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande EnvGen

Exécute la commande d'entreprise EnvGen avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande ConfigShow

Exécute la commande d'entreprise ConfigShow avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande ConfigGet

Exécute la commande d'entreprise ConfigGet avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe config get <keyPath>

# Real-world usage:
$ scripe config get Database:Provider
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical configuration path (e.g., Database:Mode, Jwt:Issuer) |

### Commande ConfigSet

Exécute la commande d'entreprise ConfigSet avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande ConfigReset

Exécute la commande d'entreprise ConfigReset avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Env Config**
> 
> Référence architecturale et manuel opérationnel complet pour envConfig au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

