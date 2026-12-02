# Documentación de Code App

Referencia arquitectónica y manual operativo completo para codeApp dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para codeApp, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    ctrl(["Nodo Ctrl"])
    handler(["Nodo Handler"])
    repo{{"Nodo Repo"}}
    db(["Nodo Db"])
    ctrl -->|"Transición Send"| handler
    handler -->|"Transición Query"| repo
    repo -->|"Transición Persist"| db
```

**Simulación Interactiva de CLI y Terminal**

#### Request/Response DTO

```bash
$ scripe new-dto Billing Invoice -p "Title:string,Total:decimal,Status:string"
Motor SCRIPE: Ejecutado exitosamente para [Dto]. Artefactos generados verificados sin advertencias.
```

#### Repository Slice

```bash
$ scripe new-repository Billing Invoice
Motor SCRIPE: Ejecutado exitosamente para [Repo]. Artefactos generados verificados sin advertencias.
```

#### API Controller

```bash
$ scripe new-controller Billing Invoice
Motor SCRIPE: Ejecutado exitosamente para [Ctrl]. Artefactos generados verificados sin advertencias.
```

#### Background Worker

```bash
$ scripe new-job Billing InvoiceCleanup -s "0 2 * * *"
Motor SCRIPE: Ejecutado exitosamente para [Job]. Artefactos generados verificados sin advertencias.
```

## Documentación de Code App

### Comando NewDto

Genera registros DTO de solicitud y respuesta con atributos System.Text.Json y garantías de inmutabilidad.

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

### Comando NewMapper

Genera funciones de mapeo de asignación cero que convierten DTO de base de datos a entidades de dominio y viceversa.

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

### Comando NewRepo

Implementa interfaz de repositorio usando EF Core DbSet con caché de consultas compiladas y filtros de borrado suave.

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

### Comando NewService

Genera un servicio de aplicación de dominio que implementa una orquestación empresarial limpia entre entidades y outbox.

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

### Comando NewCtrl

Genera un controlador API de ASP.NET Core con verbos REST CRUD, atributos de autorización PBAC y despacho AstraFlow.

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

### Comando NewJob

Emite un trabajador en segundo plano recurrente IAutoRegisteredJob con programación cron configurable y token de cancelación.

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

### Comando NewSeeder

Crea sembradores de base de datos para datos de referencia de producción, datos de muestra de desarrollo o pruebas.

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

### Comando NewMiddleware

Genera middleware de tubería ASP.NET Core con registro automático de inyección de dependencias en Program.cs.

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
> **Documentación de Code App**
> 
> Referencia arquitectónica y manual operativo completo para codeApp dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

