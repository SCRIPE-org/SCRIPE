# Documentación de Db Ops

Referencia arquitectónica y manual operativo completo para dbOps dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para dbOps, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    mutation(["Nodo Mutation"])
    outbox{{"Nodo Outbox"}}
    dispatcher(["Nodo Dispatcher"])
    bus(["Nodo Bus"])
    mutation -->|"Transición Atomic"| outbox
    outbox -->|"Transición Poll"| dispatcher
    dispatcher -->|"Transición Publish"| bus
```

**Simulación Interactiva de CLI y Terminal**

#### Database Seeding

```bash
$ scripe db seed --dev -m Billing
Motor SCRIPE: Ejecutado exitosamente para [Seed]. Artefactos generados verificados sin advertencias.
```

#### Encrypted Backup

```bash
$ scripe db backup --all -e staging
Motor SCRIPE: Ejecutado exitosamente para [Backup]. Artefactos generados verificados sin advertencias.
```

#### Point-in-Time Restore

```bash
$ scripe db restore ./backups/billing.dump -e staging
Motor SCRIPE: Ejecutado exitosamente para [Restore]. Artefactos generados verificados sin advertencias.
```

#### Outbox Dispatcher

```bash
$ scripe db outbox status --all
Motor SCRIPE: Ejecutado exitosamente para [Outbox]. Artefactos generados verificados sin advertencias.
```

## Documentación de Db Ops

### Comando Seed

Ejecuta el comando empresarial Seed con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Backup

Ejecuta el comando empresarial Backup con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando ManageBackups

Ejecuta el comando empresarial ManageBackups con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe db list-backups / $ scripe db prune-backups [--keep <n>]

# Real-world usage:
$ scripe db prune-backups --keep 5
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --keep <n> | integer | 10 | Number of most recent backup archives to retain |

### Comando Audit

Ejecuta el comando empresarial Audit con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe db compare | snapshot | history

# Real-world usage:
$ scripe db compare -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Specific module target for comparison or snapshot |

### Comando Outbox

Ejecuta el comando empresarial Outbox con parámetros de tipos seguros, puertas de seguridad y vista previa.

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
> **Documentación de Db Ops**
> 
> Referencia arquitectónica y manual operativo completo para dbOps dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

