# Db Ops

Run idempotent production/dev seeders, physical backups & restores, schema snapshots, SQL exports, and transactional Outbox/Inbox replay/purge.

Deep architectural dive and developer guide for dbOps, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    mutation(["Mutation Node"])
    outbox{{"Outbox Node"}}
    dispatcher(["Dispatcher Node"])
    bus(["Bus Node"])
    mutation -->|"Atomic Transition"| outbox
    outbox -->|"Poll Transition"| dispatcher
    dispatcher -->|"Publish Transition"| bus
```

**Interactive CLI & Terminal Simulation**

#### Database Seeding

```bash
$ scripe db seed --dev -m Billing
SCRIPE Engine: Executed successfully for [Seed]. Generated artifacts verified with 0 warnings.
```

#### Encrypted Backup

```bash
$ scripe db backup --all -e staging
SCRIPE Engine: Executed successfully for [Backup]. Generated artifacts verified with 0 warnings.
```

#### Point-in-Time Restore

```bash
$ scripe db restore ./backups/billing.dump -e staging
SCRIPE Engine: Executed successfully for [Restore]. Generated artifacts verified with 0 warnings.
```

#### Outbox Dispatcher

```bash
$ scripe db outbox status --all
SCRIPE Engine: Executed successfully for [Outbox]. Generated artifacts verified with 0 warnings.
```

## Db Ops

### Seed Command

Executes platform operational workflow for Seed with type-safe parameters, verification gates, and dry-run preview support.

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

### Backup Command

Executes platform operational workflow for Backup with type-safe parameters, verification gates, and dry-run preview support.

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

### ManageBackups Command

Executes platform operational workflow for ManageBackups with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe db list-backups / $ scripe db prune-backups [--keep <n>]

# Real-world usage:
$ scripe db prune-backups --keep 5
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --keep <n> | integer | 10 | Number of most recent backup archives to retain |

### Audit Command

Executes platform operational workflow for Audit with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe db compare | snapshot | history

# Real-world usage:
$ scripe db compare -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Specific module target for comparison or snapshot |

### Outbox Command

Executes platform operational workflow for Outbox with type-safe parameters, verification gates, and dry-run preview support.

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
> **Db Ops**
> 
> Run idempotent production/dev seeders, physical backups & restores, schema snapshots, SQL exports, and transactional Outbox/Inbox replay/purge.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

