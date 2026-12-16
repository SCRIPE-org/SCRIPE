# Db Ops Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für dbOps im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für dbOps mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    mutation(["Mutation-Knoten"])
    outbox{{"Outbox-Knoten"}}
    dispatcher(["Dispatcher-Knoten"])
    bus(["Bus-Knoten"])
    mutation -->|"Atomic-Übergang"| outbox
    outbox -->|"Poll-Übergang"| dispatcher
    dispatcher -->|"Publish-Übergang"| bus
```

**Interaktive CLI- & Terminal-Simulation**

#### Database Seeding

```bash
$ scripe db seed --dev -m Billing
SCRIPE Engine: Erfolgreich ausgeführt für [Seed]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Encrypted Backup

```bash
$ scripe db backup --all -e staging
SCRIPE Engine: Erfolgreich ausgeführt für [Backup]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Point-in-Time Restore

```bash
$ scripe db restore ./backups/billing.dump -e staging
SCRIPE Engine: Erfolgreich ausgeführt für [Restore]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Outbox Dispatcher

```bash
$ scripe db outbox status --all
SCRIPE Engine: Erfolgreich ausgeführt für [Outbox]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Db Ops Dokumentation

### Seed-Befehl

Führt den Enterprise-Befehl Seed mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Backup-Befehl

Führt den Enterprise-Befehl Backup mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### ManageBackups-Befehl

Führt den Enterprise-Befehl ManageBackups mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe db list-backups / $ scripe db prune-backups [--keep <n>]

# Real-world usage:
$ scripe db prune-backups --keep 5
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --keep <n> | integer | 10 | Number of most recent backup archives to retain |

### Audit-Befehl

Führt den Enterprise-Befehl Audit mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe db compare | snapshot | history

# Real-world usage:
$ scripe db compare -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Specific module target for comparison or snapshot |

### Outbox-Befehl

Führt den Enterprise-Befehl Outbox mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Db Ops Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für dbOps im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

