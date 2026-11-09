# Documentation Code App

Référence architecturale et manuel opérationnel complet pour codeApp au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour codeApp, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    ctrl(["Nœud Ctrl"])
    handler(["Nœud Handler"])
    repo{{"Nœud Repo"}}
    db(["Nœud Db"])
    ctrl -->|"Transition Send"| handler
    handler -->|"Transition Query"| repo
    repo -->|"Transition Persist"| db
```

**Simulation Interactive de CLI & Terminal**

#### Request/Response DTO

```bash
$ scripe new-dto Billing Invoice -p "Title:string,Total:decimal,Status:string"
Moteur SCRIPE : Exécution réussie pour [Dto]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Repository Slice

```bash
$ scripe new-repository Billing Invoice
Moteur SCRIPE : Exécution réussie pour [Repo]. Artefacts générés vérifiés avec 0 avertissement.
```

#### API Controller

```bash
$ scripe new-controller Billing Invoice
Moteur SCRIPE : Exécution réussie pour [Ctrl]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Background Worker

```bash
$ scripe new-job Billing InvoiceCleanup -s "0 2 * * *"
Moteur SCRIPE : Exécution réussie pour [Job]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Code App

### Commande NewDto

Génère des enregistrements DTO de requête et réponse avec attributs System.Text.Json et garanties d'immuabilité.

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

### Commande NewMapper

Génère des fonctions de mappage sans allocation convertissant les DTO de base de données en entités de domaine.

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

### Commande NewRepo

Implémente l'interface de dépôt en utilisant EF Core DbSet avec mise en cache des requêtes compilées et filtres de suppression.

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

### Commande NewService

Génère un service d'application de domaine implémentant une orchestration métier propre entre entités et outbox.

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

### Commande NewCtrl

Génère un contrôleur API ASP.NET Core avec verbes REST CRUD, attributs d'autorisation PBAC et routage AstraFlow.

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

### Commande NewJob

Émet un worker d'arrière-plan récurrent IAutoRegisteredJob avec planification cron configurable et support de jeton d'annulation.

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

### Commande NewSeeder

Crée des seeders de base de données pour les données de référence de production ou les échantillons de développement.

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

### Commande NewMiddleware

Génère un middleware de pipeline ASP.NET Core avec enregistrement automatique de l'injection de dépendances dans Program.cs.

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
> **Documentation Code App**
> 
> Référence architecturale et manuel opérationnel complet pour codeApp au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

