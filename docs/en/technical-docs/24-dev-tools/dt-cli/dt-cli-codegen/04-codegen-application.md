# Code App

Generate AstraFlow CQRS commands/queries, DTOs, mappers, controllers, validators, services, and background jobs.

Deep architectural dive and developer guide for codeApp, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    ctrl(["Ctrl Node"])
    handler(["Handler Node"])
    repo{{"Repo Node"}}
    db(["Db Node"])
    ctrl -->|"Send Transition"| handler
    handler -->|"Query Transition"| repo
    repo -->|"Persist Transition"| db
```

**Interactive CLI & Terminal Simulation**

#### Request/Response DTO

```bash
$ scripe new-dto Billing Invoice -p "Title:string,Total:decimal,Status:string"
SCRIPE Engine: Executed successfully for [Dto]. Generated artifacts verified with 0 warnings.
```

#### Repository Slice

```bash
$ scripe new-repository Billing Invoice
SCRIPE Engine: Executed successfully for [Repo]. Generated artifacts verified with 0 warnings.
```

#### API Controller

```bash
$ scripe new-controller Billing Invoice
SCRIPE Engine: Executed successfully for [Ctrl]. Generated artifacts verified with 0 warnings.
```

#### Background Worker

```bash
$ scripe new-job Billing InvoiceCleanup -s "0 2 * * *"
SCRIPE Engine: Executed successfully for [Job]. Generated artifacts verified with 0 warnings.
```

## Code App

### NewDto Command

Generates request and response DTO records with System.Text.Json attributes and immutability guarantees.

<!-- Syntax & Example -->
```bash
$ scripe new-dto <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-dto Billing Invoice -p "Title:string,Amount:decimal,DueDate:datetime"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name |
| -p, --properties <props> | string (DSL) | - | Comma-separated Name:Type pairs |
| --dry-run | boolean | false | Preview DTO files |

### NewMapper Command

Generates zero-allocation mapping functions converting database DTOs to rich domain entities and vice versa.

<!-- Syntax & Example -->
```bash
$ scripe new-mapper <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-mapper Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity to map between DTO and Domain Entity |
| --dry-run | boolean | false | Preview mapping rules |

### NewRepo Command

Implements repository interface using EF Core DbSet with compiled query caching and soft-delete filters.

<!-- Syntax & Example -->
```bash
$ scripe new-repository <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-repository Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for repository interface and EF implementation |
| --dry-run | boolean | false | Preview repository files |

### NewService Command

Generates domain application service implementing clean business orchestration between entities and outbox.

<!-- Syntax & Example -->
```bash
$ scripe new-service <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-service Billing TaxCalculatorService
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Application service class name |
| --dry-run | boolean | false | Preview service implementation |

### NewCtrl Command

Scaffolds an ASP.NET Core API controller with REST CRUD verbs, PBAC authorization attributes, and AstraFlow dispatch.

<!-- Syntax & Example -->
```bash
$ scripe new-controller <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-controller Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for RESTful CRUD controller |
| --dry-run | boolean | false | Preview controller code |

### NewJob Command

Emits an IAutoRegisteredJob recurring background worker with configurable cron schedule and cancellation token support.

<!-- Syntax & Example -->
```bash
$ scripe new-job <module> <name> -s "<cron>" [--dry-run]

# Real-world usage:
$ scripe new-job Billing InactiveInvoicePruner -s "0 3 * * *"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Job name implementing IAutoRegisteredJob |
| -s, --schedule <cron> | string (cron) | 0 3 * * * | Standard 5-part cron expression for execution timing |
| --dry-run | boolean | false | Preview job class and DI registration |

### NewSeeder Command

Creates database seeders for production reference data, development sample data, or test fixtures.

<!-- Syntax & Example -->
```bash
$ scripe new-seeder <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-seeder Billing DefaultTaxRatesSeeder
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Database seeder class name implementing ICustomSeeder |
| --dry-run | boolean | false | Preview seeder class |

### NewMiddleware Command

Scaffolds ASP.NET Core pipeline middleware with automatic dependency injection registration in Program.cs.

<!-- Syntax & Example -->
```bash
$ scripe new-middleware <name> [--wire] [--stage <stage>] [--dry-run]

# Real-world usage:
$ scripe new-middleware RateLimitEnforcer --wire --stage security
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <name> | string (required) | - | Middleware class name (e.g., RateLimitEnforcer) |
| --wire | boolean | false | Automatically inject middleware into ASP.NET Core MiddlewarePipeline.cs |
| --stage <stage> | early | security | tenant | ratelimiting | routing | routing | Pipeline execution order stage |
| --dry-run | boolean | false | Preview middleware and pipeline modifications |

> [!NOTE]
> **Code App**
> 
> Generate AstraFlow CQRS commands/queries, DTOs, mappers, controllers, validators, services, and background jobs.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

