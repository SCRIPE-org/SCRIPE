# Документация Db Migrations

Полное архитектурное руководство и руководство по эксплуатации для dbMigrations в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для dbMigrations с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    model(["Узел Model"])
    pg(["Узел Pg"])
    sql{{"Узел Sql"}}
    ora(["Узел Ora"])
    model -->|"Переход Pg"| pg
    model -->|"Переход Sql"| sql
    model -->|"Переход Ora"| ora
```

**Интерактивная симуляция CLI и терминала**

#### Add Tri-Provider Migration

```bash
$ scripe db add-migration AddInvoiceLineItems -m Billing
Движок SCRIPE: Успешно выполнено для [Add]. Сгенерированные артефакты проверены без предупреждений.
```

#### Update All Modules

```bash
$ scripe db update --all
Движок SCRIPE: Успешно выполнено для [Upd]. Сгенерированные артефакты проверены без предупреждений.
```

#### Migration Status

```bash
$ scripe db status --all
Движок SCRIPE: Успешно выполнено для [Status]. Сгенерированные артефакты проверены без предупреждений.
```

#### Schema Diff

```bash
$ scripe db diff -m Billing
Движок SCRIPE: Успешно выполнено для [Diff]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Db Migrations

### Команда AddMigration

Выполняет корпоративную команду AddMigration с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db add-migration <name> -m <module> [options]

# Real-world usage:
$ scripe db add-migration AddEncryptedTaxId -m Billing -p PostgreSql
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <name> | string (required) | - | Migration name in PascalCase |
| -m, --module <module> | string (required) | - | Target backend module name |
| -p, --provider <provider> | SqlServer | Oracle | PostgreSql | All | Generate for a specific provider only (default: all 3 simultaneously) |
| -e, --env <environment> | production | development | local | local | Target environment configuration |
| --no-build | boolean | false | Use existing build outputs and skip EF Core's solution compilation |

### Команда Update

Выполняет корпоративную команду Update с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db update [-m <module> | --all] [options]

# Real-world usage:
$ scripe db update --all --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string | - | Target backend module name |
| --all | boolean | false | Update all modules across active database provider |
| -p, --provider <provider> | SqlServer | Oracle | PostgreSql | Configured | Specific database provider |
| -e, --env <environment> | production | development | local | local | Target environment |
| --confirm | boolean | false | Required when applying migrations to Production environment |
| --no-build | boolean | false | Use existing build outputs to accelerate execution |
| --show-errors | boolean | false | Display detailed diagnostic cards and stack traces on failure |
| -v, --verbose | boolean | false | Enable verbose error logs and connection telemetry |

### Команда RemoveMigration

Выполняет корпоративную команду RemoveMigration с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db remove-migration -m <module> [options]

# Real-world usage:
$ scripe db remove-migration -m Billing -p PostgreSql --force
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Target backend module name |
| -p, --provider <provider> | SqlServer | Oracle | PostgreSql | - | Specific provider to revert |
| -e, --env <environment> | string | local | Target environment |
| --force | boolean | false | Force removal and roll back an applied migration in database |
| --no-build | boolean | false | Skip EF Core project compilation |

### Команда Status

Выполняет корпоративную команду Status с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db status --all

# Real-world usage:
$ scripe db status --all
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | true | Inspect applied vs pending migrations across all registered modules |

### Команда Diff

Выполняет корпоративную команду Diff с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db diff -m <module>

# Real-world usage:
$ scripe db diff -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Target backend module name |

### Команда Reset

Выполняет корпоративную команду Reset с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db reset [-m <name> | --all] [--confirm]

# Real-world usage:
$ scripe db reset -m Billing --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Single module to roll back and reapply |
| --all | boolean | false | Reset all modules in database (destructive) |
| --confirm | boolean | false | Bypass confirmation prompt |
| --dry-run | boolean | false | Preview rollback sequence |

> [!NOTE]
> **Документация Db Migrations**
> 
> Полное архитектурное руководство и руководство по эксплуатации для dbMigrations в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

