# Документация Env Config

Полное архитектурное руководство и руководство по эксплуатации для envConfig в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для envConfig с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    env(["Узел Env"])
    appsettings(["Узел AppSettings"])
    validator{{"Узел Validator"}}
    runtime(["Узел Runtime"])
    env -->|"Переход Merge"| appsettings
    appsettings -->|"Переход Schema"| validator
    validator -->|"Переход Inject"| runtime
```

**Интерактивная симуляция CLI и терминала**

#### Validate Configuration

```bash
$ scripe env validate --strict
Движок SCRIPE: Успешно выполнено для [Validate]. Сгенерированные артефакты проверены без предупреждений.
```

#### Scaffold .env

```bash
$ scripe env init --template docker-compose
Движок SCRIPE: Успешно выполнено для [Init]. Сгенерированные артефакты проверены без предупреждений.
```

#### Inspect Active Config

```bash
$ scripe config show --mask-secrets
Движок SCRIPE: Успешно выполнено для [Show]. Сгенерированные артефакты проверены без предупреждений.
```

#### Set Config Key

```bash
$ scripe config set Database:Mode Multi
Движок SCRIPE: Успешно выполнено для [Set]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Env Config

### Команда EnvInit

Выполняет корпоративную команду EnvInit с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда EnvValidate

Выполняет корпоративную команду EnvValidate с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда EnvGen

Выполняет корпоративную команду EnvGen с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда ConfigShow

Выполняет корпоративную команду ConfigShow с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда ConfigGet

Выполняет корпоративную команду ConfigGet с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe config get <keyPath>

# Real-world usage:
$ scripe config get Database:Provider
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyPath> | string (required) | - | Hierarchical configuration path (e.g., Database:Mode, Jwt:Issuer) |

### Команда ConfigSet

Выполняет корпоративную команду ConfigSet с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда ConfigReset

Выполняет корпоративную команду ConfigReset с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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
> **Документация Env Config**
> 
> Полное архитектурное руководство и руководство по эксплуатации для envConfig в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

