# Документация Tenant Mgmt

Полное архитектурное руководство и руководство по эксплуатации для tenantMgmt в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для tenantMgmt с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    req(["Узел Req"])
    gate{{"Узел Gate"}}
    filter(["Узел Filter"])
    db(["Узел Db"])
    req -->|"Переход Resolve"| gate
    gate -->|"Переход Scope"| filter
    filter -->|"Переход Isolate"| db
```

**Интерактивная симуляция CLI и терминала**

#### List Tenants

```bash
$ scripe tenant list --active
Движок SCRIPE: Успешно выполнено для [List]. Сгенерированные артефакты проверены без предупреждений.
```

#### Verify Isolation

```bash
$ scripe tenant verify --all --leak-check
Движок SCRIPE: Успешно выполнено для [Verify]. Сгенерированные артефакты проверены без предупреждений.
```

#### Clone Tenant

```bash
$ scripe tenant clone 8a1e-4bf2 --target staging-demo
Движок SCRIPE: Успешно выполнено для [Clone]. Сгенерированные артефакты проверены без предупреждений.
```

#### GDPR DSR Export

```bash
$ scripe tenant export 8a1e-4bf2 --format zip
Движок SCRIPE: Успешно выполнено для [Export]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Tenant Mgmt

### Команда TenantList

Выполняет корпоративную команду TenantList с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe tenant list [--active] [--status <status>] [--json]

# Real-world usage:
$ scripe tenant list --active
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --active | boolean | false | Filter output to currently active, non-suspended tenant accounts |
| --status <status> | string | all | Filter by tenant subscription lifecycle: trial, active, grace, suspended |
| --json | boolean | false | Format tenant metadata and resource allocation stats as JSON |

### Команда TenantVerify

Выполняет корпоративную команду TenantVerify с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe tenant verify [id] [--all] [--leak-check] [--strict]

# Real-world usage:
$ scripe tenant verify --all --leak-check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [id] | guid | - | Specific tenant ID to verify against cross-tenant isolation predicates |
| --all | boolean | false | Execute cross-tenant leakage matrix check across all tenant databases |
| --leak-check | boolean | true | Inject foreign keys and verify that DbContext query filters block access |
| --strict | boolean | false | Halt build pipeline if any entity query misses HasQueryFilter(TenantId) |

### Команда TenantClone

Выполняет корпоративную команду TenantClone с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe tenant clone <sourceId> --target <newIdentifier> [--anonymize]

# Real-world usage:
$ scripe tenant clone 8a1e-4bf2 --target staging-demo --anonymize
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <sourceId> | guid (required) | - | Source tenant identifier to clone data from |
| --target <name> | string (required) | - | Identifier name for newly created destination tenant workspace |
| --anonymize | boolean | false | Scramble PII data (names, emails, phone numbers) during copy pass |

### Команда TenantExport

Выполняет корпоративную команду TenantExport с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe tenant export <id> [--format json|zip] [--out <path>]

# Real-world usage:
$ scripe tenant export 8a1e-4bf2 --format zip --out ./dsr-exports
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <id> | guid (required) | - | Tenant ID to package for GDPR/CCPA data portability compliance |
| --format <fmt> | json | zip | zip | Package format: raw JSON stream or compressed archive |
| --out <path> | string (filepath) | ./exports | Destination folder for exported data archives |

> [!NOTE]
> **Документация Tenant Mgmt**
> 
> Полное архитектурное руководство и руководство по эксплуатации для tenantMgmt в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

