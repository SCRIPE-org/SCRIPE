# Documentation Code Domain

Référence architecturale et manuel opérationnel complet pour codeDomain au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour codeDomain, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    entity(["Nœud Entity"])
    sm{{"Nœud Sm"}}
    event(["Nœud Event"])
    outbox(["Nœud Outbox"])
    entity -->|"Transition Transition"| sm
    sm -->|"Transition Raise"| event
    event -->|"Transition Capture"| outbox
```

**Simulation Interactive de CLI & Terminal**

#### Domain Event

```bash
$ scripe new-event Billing InvoicePaid -p "InvoiceId:Guid,Amount:decimal"
Moteur SCRIPE : Exécution réussie pour [Event]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Ardalis Specification

```bash
$ scripe new-spec Billing Invoice --filter "status,dateRange,customer"
Moteur SCRIPE : Exécution réussie pour [Spec]. Artefacts générés vérifiés avec 0 avertissement.
```

#### State Machine DSL

```bash
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/Pay=Sent|Overdue~Paid"
Moteur SCRIPE : Exécution réussie pour [Sm]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Cross-Module Contract

```bash
$ scripe new-contract Billing CustomerContract
Moteur SCRIPE : Exécution réussie pour [Contract]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Code Domain

### Commande NewEvent

Génère un enregistrement d'événement de domaine AstraFlow avec capture transactionnelle d'outbox et gestionnaire.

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

### Commande NewSpec

Crée des filtres de requête Ardalis.Specification réutilisables avec prédicats de recherche, tri multi-colonnes et pagination.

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

### Commande NewValidator

Génère des classes de règles FluentValidation appliquant des contraintes métier, limites de chaînes et modes de défaillance.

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

### Commande NewEnum

Génère des énumérations de domaine fortement typées avec indices entiers explicites et attributs de sérialisation JSON.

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

### Commande NewStateMachine

Génère une machine à états finis gérant les transitions du cycle de vie de l'entité avec conditions de garde.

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

### Commande NewContract

Définit des contrats d'interface inter-modules dans Core sans introduire de dépendances de projet physiques.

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

### Commande EvolveEntity

Applique des ajouts de propriétés non destructifs ou des transformations de type aux entités de domaine existantes.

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
> **Documentation Code Domain**
> 
> Référence architecturale et manuel opérationnel complet pour codeDomain au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

