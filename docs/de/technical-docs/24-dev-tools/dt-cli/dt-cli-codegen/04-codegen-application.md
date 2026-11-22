# Code App Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für codeApp im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für codeApp mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    ctrl(["Ctrl-Knoten"])
    handler(["Handler-Knoten"])
    repo{{"Repo-Knoten"}}
    db(["Db-Knoten"])
    ctrl -->|"Send-Übergang"| handler
    handler -->|"Query-Übergang"| repo
    repo -->|"Persist-Übergang"| db
```

**Interaktive CLI- & Terminal-Simulation**

#### Request/Response DTO

```bash
$ scripe new-dto Billing Invoice -p "Title:string,Total:decimal,Status:string"
SCRIPE Engine: Erfolgreich ausgeführt für [Dto]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Repository Slice

```bash
$ scripe new-repository Billing Invoice
SCRIPE Engine: Erfolgreich ausgeführt für [Repo]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### API Controller

```bash
$ scripe new-controller Billing Invoice
SCRIPE Engine: Erfolgreich ausgeführt für [Ctrl]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Background Worker

```bash
$ scripe new-job Billing InvoiceCleanup -s "0 2 * * *"
SCRIPE Engine: Erfolgreich ausgeführt für [Job]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Code App Dokumentation

### NewDto-Befehl

Generiert DTO-Records für Anfragen und Antworten mit System.Text.Json-Attributen und Unveränderlichkeitsgarantien.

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

### NewMapper-Befehl

Generiert Zero-Allocation-Mapping-Funktionen, die Datenbank-DTOs in reichhaltige Domain-Entitäten konvertieren.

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

### NewRepo-Befehl

Implementiert ein Repository-Interface mit EF Core DbSet, kompiliertem Abfrage-Caching und Soft-Delete-Filtern.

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

### NewService-Befehl

Generiert einen Domain-Application-Service, der saubere Geschäfts-Orchestrierung zwischen Entitäten und Outbox implementiert.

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

### NewCtrl-Befehl

Erstellt einen ASP.NET Core API-Controller mit REST-CRUD-Verben, PBAC-Autorisierungsattributen und AstraFlow-Dispatch.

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

### NewJob-Befehl

Emittiert einen wiederkehrenden IAutoRegisteredJob-Hintergrund-Worker mit konfigurierbarem Cron-Zeitplan und CancellationToken.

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

### NewSeeder-Befehl

Erstellt Datenbank-Seeder für Produktions-Referenzdaten, Entwicklungs-Beispieldaten oder Test-Fixtures.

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

### NewMiddleware-Befehl

Erstellt ASP.NET Core Pipeline-Middleware mit automatischer Dependency-Injection-Registrierung in Program.cs.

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
> **Code App Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für codeApp im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

