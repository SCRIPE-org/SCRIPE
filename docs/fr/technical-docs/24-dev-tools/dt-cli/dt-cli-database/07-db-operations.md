# Documentation Db Ops

Référence architecturale et manuel opérationnel complet pour dbOps au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour dbOps, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    mutation(["Nœud Mutation"])
    outbox{{"Nœud Outbox"}}
    dispatcher(["Nœud Dispatcher"])
    bus(["Nœud Bus"])
    mutation -->|"Transition Atomic"| outbox
    outbox -->|"Transition Poll"| dispatcher
    dispatcher -->|"Transition Publish"| bus
```

**Simulation Interactive de CLI & Terminal**

#### Database Seeding

```bash
$ scripe db seed --dev -m Billing
Moteur SCRIPE : Exécution réussie pour [Seed]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Encrypted Backup

```bash
$ scripe db backup --all -e staging
Moteur SCRIPE : Exécution réussie pour [Backup]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Point-in-Time Restore

```bash
$ scripe db restore ./backups/billing.dump -e staging
Moteur SCRIPE : Exécution réussie pour [Restore]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Outbox Dispatcher

```bash
$ scripe db outbox status --all
Moteur SCRIPE : Exécution réussie pour [Outbox]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Db Ops

### Commande Seed

Exécute la commande d'entreprise Seed avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande Backup

Exécute la commande d'entreprise Backup avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande ManageBackups

Exécute la commande d'entreprise ManageBackups avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe db list-backups / $ scripe db prune-backups [--keep <n>]

# Real-world usage:
$ scripe db prune-backups --keep 5
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --keep <n> | integer | 10 | Number of most recent backup archives to retain |

### Commande Audit

Exécute la commande d'entreprise Audit avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe db compare | snapshot | history

# Real-world usage:
$ scripe db compare -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Specific module target for comparison or snapshot |

### Commande Outbox

Exécute la commande d'entreprise Outbox avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Db Ops**
> 
> Référence architecturale et manuel opérationnel complet pour dbOps au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

