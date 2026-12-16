# توثيق Db Ops

مرجع معماري ودليل تشغيلي شامل لـ dbOps ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ dbOps، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    mutation(["عقدة Mutation"])
    outbox{{"عقدة Outbox"}}
    dispatcher(["عقدة Dispatcher"])
    bus(["عقدة Bus"])
    mutation -->|"انتقال Atomic"| outbox
    outbox -->|"انتقال Poll"| dispatcher
    dispatcher -->|"انتقال Publish"| bus
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Database Seeding

```bash
$ scripe db seed --dev -m Billing
محرك SCRIPE: تم التنفيذ بنجاح لـ [Seed]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Encrypted Backup

```bash
$ scripe db backup --all -e staging
محرك SCRIPE: تم التنفيذ بنجاح لـ [Backup]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Point-in-Time Restore

```bash
$ scripe db restore ./backups/billing.dump -e staging
محرك SCRIPE: تم التنفيذ بنجاح لـ [Restore]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Outbox Dispatcher

```bash
$ scripe db outbox status --all
محرك SCRIPE: تم التنفيذ بنجاح لـ [Outbox]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Db Ops

### أمر Seed

تنفيذ الأمر المؤسسي Seed مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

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

### أمر Backup

تنفيذ الأمر المؤسسي Backup مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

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

### أمر ManageBackups

تنفيذ الأمر المؤسسي ManageBackups مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe db list-backups / $ scripe db prune-backups [--keep <n>]

# Real-world usage:
$ scripe db prune-backups --keep 5
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --keep <n> | integer | 10 | Number of most recent backup archives to retain |

### أمر Audit

تنفيذ الأمر المؤسسي Audit مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe db compare | snapshot | history

# Real-world usage:
$ scripe db compare -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Specific module target for comparison or snapshot |

### أمر Outbox

تنفيذ الأمر المؤسسي Outbox مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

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
> **توثيق Db Ops**
> 
> مرجع معماري ودليل تشغيلي شامل لـ dbOps ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

