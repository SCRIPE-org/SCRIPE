# Documentación de Code Domain

Referencia arquitectónica y manual operativo completo para codeDomain dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para codeDomain, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    entity(["Nodo Entity"])
    sm{{"Nodo Sm"}}
    event(["Nodo Event"])
    outbox(["Nodo Outbox"])
    entity -->|"Transición Transition"| sm
    sm -->|"Transición Raise"| event
    event -->|"Transición Capture"| outbox
```

**Simulación Interactiva de CLI y Terminal**

#### Domain Event

```bash
$ scripe new-event Billing InvoicePaid -p "InvoiceId:Guid,Amount:decimal"
Motor SCRIPE: Ejecutado exitosamente para [Event]. Artefactos generados verificados sin advertencias.
```

#### Ardalis Specification

```bash
$ scripe new-spec Billing Invoice --filter "status,dateRange,customer"
Motor SCRIPE: Ejecutado exitosamente para [Spec]. Artefactos generados verificados sin advertencias.
```

#### State Machine DSL

```bash
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/Pay=Sent|Overdue~Paid"
Motor SCRIPE: Ejecutado exitosamente para [Sm]. Artefactos generados verificados sin advertencias.
```

#### Cross-Module Contract

```bash
$ scripe new-contract Billing CustomerContract
Motor SCRIPE: Ejecutado exitosamente para [Contract]. Artefactos generados verificados sin advertencias.
```

## Documentación de Code Domain

### Comando NewEvent

Genera un registro de evento de dominio AstraFlow con captura transaccional en outbox y esqueleto de manejador.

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

### Comando NewSpec

Crea filtros de consulta reutilizables Ardalis.Specification con búsqueda, ordenación de múltiples columnas y paginación.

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

### Comando NewValidator

Genera clases de reglas FluentValidation que aplican restricciones comerciales, límites de cadena y modos de fallo en cascada.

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

### Comando NewEnum

Genera enums de dominio fuertemente tipados con índices enteros explícitos y atributos de serialización JSON en cadena.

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

### Comando NewStateMachine

Genera una máquina de estados finitos que gestiona transiciones de ciclo de vida de la entidad con condiciones de guarda.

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

### Comando NewContract

Define contratos de interfaz entre módulos en Core sin introducir dependencias físicas de proyectos.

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

### Comando EvolveEntity

Aplica adiciones de propiedades sin rupturas o transformaciones de tipo a entidades de dominio existentes.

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
> **Documentación de Code Domain**
> 
> Referencia arquitectónica y manual operativo completo para codeDomain dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

