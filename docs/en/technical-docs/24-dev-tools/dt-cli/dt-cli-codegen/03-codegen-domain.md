# Code Domain

Comprehensive architectural reference and operational manual for codeDomain within the SCRIPE ecosystem.

Deep architectural dive and developer guide for codeDomain, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    entity(["Entity Node"])
    sm{{"Sm Node"}}
    event(["Event Node"])
    outbox(["Outbox Node"])
    entity -->|"Transition Transition"| sm
    sm -->|"Raise Transition"| event
    event -->|"Capture Transition"| outbox
```

**Interactive CLI & Terminal Simulation**

#### Domain Event

```bash
$ scripe new-event Billing InvoicePaid -p "InvoiceId:Guid,Amount:decimal"
SCRIPE Engine: Executed successfully for [Event]. Generated artifacts verified with 0 warnings.
```

#### Ardalis Specification

```bash
$ scripe new-spec Billing Invoice --filter "status,dateRange,customer"
SCRIPE Engine: Executed successfully for [Spec]. Generated artifacts verified with 0 warnings.
```

#### State Machine DSL

```bash
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/Pay=Sent|Overdue~Paid"
SCRIPE Engine: Executed successfully for [Sm]. Generated artifacts verified with 0 warnings.
```

#### Cross-Module Contract

```bash
$ scripe new-contract Billing CustomerContract
SCRIPE Engine: Executed successfully for [Contract]. Generated artifacts verified with 0 warnings.
```

## Code Domain

### NewEvent Command

Executes enterprise command NewEvent with type-safe parameters, safety gates, and dry-run preview support.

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

### NewSpec Command

Executes enterprise command NewSpec with type-safe parameters, safety gates, and dry-run preview support.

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

### NewValidator Command

Executes enterprise command NewValidator with type-safe parameters, safety gates, and dry-run preview support.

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

### NewEnum Command

Executes enterprise command NewEnum with type-safe parameters, safety gates, and dry-run preview support.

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

### NewStateMachine Command

Executes enterprise command NewStateMachine with type-safe parameters, safety gates, and dry-run preview support.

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

### NewContract Command

Executes enterprise command NewContract with type-safe parameters, safety gates, and dry-run preview support.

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

### EvolveEntity Command

Executes enterprise command EvolveEntity with type-safe parameters, safety gates, and dry-run preview support.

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
> **Code Domain**
> 
> Comprehensive architectural reference and operational manual for codeDomain within the SCRIPE ecosystem.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

