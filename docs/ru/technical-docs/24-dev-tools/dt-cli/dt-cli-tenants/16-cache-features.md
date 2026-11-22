# Документация Cache Feat

Полное архитектурное руководство и руководство по эксплуатации для cacheFeat в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для cacheFeat с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    query(["Узел Query"])
    l1(["Узел L1"])
    redis{{"Узел Redis"}}
    db(["Узел Db"])
    query -->|"Переход CheckL1"| l1
    l1 -->|"Переход CheckRedis"| redis
    redis -->|"Переход MissDb"| db
```

**Интерактивная симуляция CLI и терминала**

#### Cache Metrics

```bash
$ scripe cache stats
Движок SCRIPE: Успешно выполнено для [Stats]. Сгенерированные артефакты проверены без предупреждений.
```

#### Flush Module Cache

```bash
$ scripe cache flush -m Billing --pattern 'invoices:*'
Движок SCRIPE: Успешно выполнено для [Flush]. Сгенерированные артефакты проверены без предупреждений.
```

#### Test Webhook

```bash
$ scripe webhook test Billing.InvoiceCreated --target http://localhost:8080/hook
Движок SCRIPE: Успешно выполнено для [Webhook]. Сгенерированные артефакты проверены без предупреждений.
```

#### Feature Toggle

```bash
$ scripe feature toggle Invoicing.AdvancedReports --enable
Движок SCRIPE: Успешно выполнено для [Toggle]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Cache Feat

### Команда CacheFlush

Очищает ключи L2 Redis для арендатора или глобально, сохраняя системные токены авторизации и распределенные блокировки.

<!-- Syntax & Example -->
```bash
$ scripe cache flush [-m <module>] [--pattern <pattern>] [--all]

# Real-world usage:
$ scripe cache flush -m Billing --pattern 'invoices:*'
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | all | Target module namespace to invalidate |
| --pattern <pattern> | string (glob) | * | Redis key pattern filter (e.g., 'tenant:*:rates') |
| --all | boolean | false | Completely flush entire Redis database (requires confirmation) |

### Команда CacheStats

Сообщает в реальном времени об использовании памяти Redis, коэффициентах попаданий/промахов и метриках пула подключений.

<!-- Syntax & Example -->
```bash
$ scripe cache stats [--json]

# Real-world usage:
$ scripe cache stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output hit/miss ratios, key counts, and memory consumption as JSON |

### Команда WebhookTest

Отправляет тестовый вебхук на зарегистрированные эндпоинты арендатора для проверки подписи HMAC и доставки.

<!-- Syntax & Example -->
```bash
$ scripe webhook test <eventType> --target <url> [--secret <key>]

# Real-world usage:
$ scripe webhook test Billing.InvoiceCreated --target https://webhook.site/test
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <eventType> | string (required) | - | Domain event type identifier to simulate (e.g., Billing.InvoiceCreated) |
| --target <url> | string (URI, required) | - | HTTP endpoint destination to receive signed webhook payload |
| --secret <key> | string | auto | Shared secret used to compute X-Signature-SHA256 HMAC header |

### Команда FeatToggle

Динамически переключает функциональные флаги с мгновенным распространением через Redis pub/sub без перезапуска.

<!-- Syntax & Example -->
```bash
$ scripe feature toggle <featureName> [--enable|--disable] [--tenant <id>]

# Real-world usage:
$ scripe feature toggle Billing.MultiCurrency --enable
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <featureName> | string (required) | - | Feature flag key declared in module specification |
| --enable | boolean | false | Activate the feature flag globally or for designated tenant |
| --disable | boolean | false | Deactivate the feature flag immediately |
| --tenant <id> | guid | - | Scope feature toggle to an individual tenant workspace |

### Команда FeatList

Выводит список всех функциональных флагов платформы и модулей с текущим состоянием развертывания и квотами.

<!-- Syntax & Example -->
```bash
$ scripe feature list [--module <name>] [--json]

# Real-world usage:
$ scripe feature list
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --module <name> | string | all | Filter feature flags by declaring module |
| --json | boolean | false | Format active/inactive feature matrix as JSON |

> [!NOTE]
> **Документация Cache Feat**
> 
> Полное архитектурное руководство и руководство по эксплуатации для cacheFeat в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

