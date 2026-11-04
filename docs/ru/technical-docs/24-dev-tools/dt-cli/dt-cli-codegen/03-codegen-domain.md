# Документация Code Domain

Полное архитектурное руководство и руководство по эксплуатации для codeDomain в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для codeDomain с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    entity(["Узел Entity"])
    sm{{"Узел Sm"}}
    event(["Узел Event"])
    outbox(["Узел Outbox"])
    entity -->|"Переход Transition"| sm
    sm -->|"Переход Raise"| event
    event -->|"Переход Capture"| outbox
```

**Интерактивная симуляция CLI и терминала**

#### Domain Event

```bash
$ scripe new-event Billing InvoicePaid -p "InvoiceId:Guid,Amount:decimal"
Движок SCRIPE: Успешно выполнено для [Event]. Сгенерированные артефакты проверены без предупреждений.
```

#### Ardalis Specification

```bash
$ scripe new-spec Billing Invoice --filter "status,dateRange,customer"
Движок SCRIPE: Успешно выполнено для [Spec]. Сгенерированные артефакты проверены без предупреждений.
```

#### State Machine DSL

```bash
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/Pay=Sent|Overdue~Paid"
Движок SCRIPE: Успешно выполнено для [Sm]. Сгенерированные артефакты проверены без предупреждений.
```

#### Cross-Module Contract

```bash
$ scripe new-contract Billing CustomerContract
Движок SCRIPE: Успешно выполнено для [Contract]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Code Domain

### Команда NewEvent

Создает запись события домена AstraFlow с фиксацией в транзакционном Outbox и скелетом обработчика событий.

<!-- Syntax & Example -->
```bash
$ scripe new-event <module> <event> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-event Billing InvoiceIssued -p "InvoiceId:Guid,TenantId:Guid,TotalAmount:decimal"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Owning domain module |
| <event> | string (required) | - | Event record name (e.g., InvoiceIssued) |
| -p, --properties <props> | string (DSL) | - | Comma-separated Name:Type properties |
| --dry-run | boolean | false | Preview event contract without writing |

### Команда NewSpec

Создает переиспользуемые фильтры запросов Ardalis.Specification с предикатами поиска, сортировки и пагинации.

<!-- Syntax & Example -->
```bash
$ scripe new-spec <module> <entity> --filter "<filters>" [--dry-run]

# Real-world usage:
$ scripe new-spec Billing Invoice --filter "status,client,search"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for specification queries |
| --filter <filters> | string (comma-separated) | - | Filter predicates to scaffold into query specification |
| --dry-run | boolean | false | Preview specification class |

### Команда NewValidator

Создает классы правил FluentValidation, обеспечивающие соблюдение бизнес-ограничений и лимитов строк.

<!-- Syntax & Example -->
```bash
$ scripe new-validator <module> <command> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-validator Billing CreateInvoice -p "Title:required:maxLength(200),Amount:greaterThan(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <command> | string (required) | - | Command to validate (e.g., CreateInvoice) |
| -p, --properties <props> | string (DSL) | - | Property validation rules DSL |
| --dry-run | boolean | false | Preview FluentValidation class |

### Команда NewEnum

Создает строго типизированные перечисления домена с явными целочисленными индексами и строковой JSON-сериализацией.

<!-- Syntax & Example -->
```bash
$ scripe new-enum <module> <name> "<values>" [--dry-run]

# Real-world usage:
$ scripe new-enum Billing InvoiceStatus "Draft,Sent,Paid,Overdue,Cancelled"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Enum type name |
| <values> | string (comma-separated) | - | Enum member identifiers |
| --dry-run | boolean | false | Preview enum declaration |

### Команда NewStateMachine

Создает конечный автомат, управляющий переходами жизненного цикла сущности с условиями защиты и хуками событий.

<!-- Syntax & Example -->
```bash
$ scripe new-state-machine <module> <entity> --spec "<spec>" [--dry-run]

# Real-world usage:
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/MarkPaid=Sent|Overdue~Paid"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity possessing the enum state field |
| --spec <spec> | string (DSL) | - | State transition DSL: "Field:Action=From~To/Action2=From1|From2~To" |
| -p, --properties <props> | string (DSL) | - | Validate state states against entity property DSL |
| --dry-run | boolean | false | Preview state machine and generated xUnit tests |

### Команда NewContract

Определяет межмодульные интерфейсные контракты в Core без создания физических проектных зависимостей.

<!-- Syntax & Example -->
```bash
$ scripe new-contract <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-contract Billing CustomerReadContract
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Owning module exposing the contract |
| <name> | string (required) | - | Contract interface and summary record name |
| --dry-run | boolean | false | Preview contract files |

### Команда EvolveEntity

Применяет неразрушающие добавления свойств или преобразования типов к существующим сущностям домена.

<!-- Syntax & Example -->
```bash
$ scripe evolve-entity <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe evolve-entity Billing Invoice -p "TaxExemptReason:string?,DiscountPercentage:decimal:default(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Target entity to evolve |
| -p, --properties <props> | string (DSL) | - | New property definitions to append to Entity & EF configuration |
| --dry-run | boolean | false | Preview AST property modifications |

> [!NOTE]
> **Документация Code Domain**
> 
> Полное архитектурное руководство и руководство по эксплуатации для codeDomain в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

