# Code Domain Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für codeDomain im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für codeDomain mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    entity(["Entity-Knoten"])
    sm{{"Sm-Knoten"}}
    event(["Event-Knoten"])
    outbox(["Outbox-Knoten"])
    entity -->|"Transition-Übergang"| sm
    sm -->|"Raise-Übergang"| event
    event -->|"Capture-Übergang"| outbox
```

**Interaktive CLI- & Terminal-Simulation**

#### Domain Event

```bash
$ scripe new-event Billing InvoicePaid -p "InvoiceId:Guid,Amount:decimal"
SCRIPE Engine: Erfolgreich ausgeführt für [Event]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Ardalis Specification

```bash
$ scripe new-spec Billing Invoice --filter "status,dateRange,customer"
SCRIPE Engine: Erfolgreich ausgeführt für [Spec]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### State Machine DSL

```bash
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/Pay=Sent|Overdue~Paid"
SCRIPE Engine: Erfolgreich ausgeführt für [Sm]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Cross-Module Contract

```bash
$ scripe new-contract Billing CustomerContract
SCRIPE Engine: Erfolgreich ausgeführt für [Contract]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Code Domain Dokumentation

### NewEvent-Befehl

Erstellt einen AstraFlow Domain-Event-Record mit transaktionaler Outbox-Erfassung und Event-Handler-Gerüst.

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

### NewSpec-Befehl

Erstellt wiederverwendbare Ardalis.Specification-Abfragefilter mit Suche, Mehrspalten-Sortierung und Paginierung.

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

### NewValidator-Befehl

Generiert FluentValidation-Regelklassen, die Geschäftsbeschränkungen, Zeichenfolgen-Limits und Kaskadierungsmodi erzwingen.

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

### NewEnum-Befehl

Generiert typsichere Domain-Enums mit expliziten Integer-Indizes und String-JSON-Serialisierungsattributen.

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

### NewStateMachine-Befehl

Erstellt einen endlichen Zustandsautomaten zur Verwaltung von Entitäts-Lebenszyklusübergängen mit Guard-Bedingungen.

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

### NewContract-Befehl

Definiert modulübergreifende Schnittstellenverträge in Core, ohne physische Projektabhängigkeiten einzuführen.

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

### EvolveEntity-Befehl

Wendet nicht-brechende Eigenschaftserweiterungen oder Typ-Transformationen auf bestehende Domain-Entitäten an.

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
> **Code Domain Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für codeDomain im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code App Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

