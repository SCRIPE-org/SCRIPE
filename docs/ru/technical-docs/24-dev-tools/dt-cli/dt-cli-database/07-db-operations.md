# Документация Db Ops

Полное архитектурное руководство и руководство по эксплуатации для dbOps в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для dbOps с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    mutation(["Узел Mutation"])
    outbox{{"Узел Outbox"}}
    dispatcher(["Узел Dispatcher"])
    bus(["Узел Bus"])
    mutation -->|"Переход Atomic"| outbox
    outbox -->|"Переход Poll"| dispatcher
    dispatcher -->|"Переход Publish"| bus
```

**Интерактивная симуляция CLI и терминала**

#### Database Seeding

```bash
$ scripe db seed --dev -m Billing
Движок SCRIPE: Успешно выполнено для [Seed]. Сгенерированные артефакты проверены без предупреждений.
```

#### Encrypted Backup

```bash
$ scripe db backup --all -e staging
Движок SCRIPE: Успешно выполнено для [Backup]. Сгенерированные артефакты проверены без предупреждений.
```

#### Point-in-Time Restore

```bash
$ scripe db restore ./backups/billing.dump -e staging
Движок SCRIPE: Успешно выполнено для [Restore]. Сгенерированные артефакты проверены без предупреждений.
```

#### Outbox Dispatcher

```bash
$ scripe db outbox status --all
Движок SCRIPE: Успешно выполнено для [Outbox]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Db Ops

### Команда Seed

Выполняет корпоративную команду Seed с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db seed [options] / $ scripe db reseed [options]

# Real-world usage:
$ scripe db seed --dev -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Execute seeders for a specific module only |
| --dev | boolean | false | Include DevSeeder fixtures (test accounts, sample invoices) |
| --verify-idempotent | boolean | false | Run seeders twice consecutively to prove 2x idempotency |
| --dry-run | boolean | false | Preview seeders that would run without inserting rows |
| -e, --env <environment> | production | development | local | local | Target environment |

### Команда Backup

Выполняет корпоративную команду Backup с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db backup [options] / $ scripe db restore <file> [options]

# Real-world usage:
$ scripe db backup --all -e staging
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | false | Backup all database schemas in active cluster |
| -m, --module <name> | string | - | Backup single module schema |
| -e, --env <env> | string | local | Environment configuration to connect to |
| <file> | string (filepath) | - | Backup archive file path for restore operation |

### Команда ManageBackups

Выполняет корпоративную команду ManageBackups с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db list-backups / $ scripe db prune-backups [--keep <n>]

# Real-world usage:
$ scripe db prune-backups --keep 5
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --keep <n> | integer | 10 | Number of most recent backup archives to retain |

### Команда Audit

Выполняет корпоративную команду Audit с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db compare | snapshot | history

# Real-world usage:
$ scripe db compare -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Specific module target for comparison or snapshot |

### Команда Outbox

Выполняет корпоративную команду Outbox с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe db outbox <status|replay|purge> [-m <name> | --all] [options]

# Real-world usage:
$ scripe db outbox status --all
$ scripe db outbox replay -m Billing
$ scripe db outbox purge --all --older-than 30 --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| status | subcommand | - | Inspect unprocessed Outbox/Inbox queue depth and schema topology |
| replay [--id <guid>] | subcommand | - | Reset dead-letter messages for automatic redelivery |
| purge --older-than <days> --confirm | subcommand (DESTRUCTIVE) | 30 | Purge processed Outbox/Inbox records past retention |

> [!NOTE]
> **Документация Db Ops**
> 
> Полное архитектурное руководство и руководство по эксплуатации для dbOps в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

