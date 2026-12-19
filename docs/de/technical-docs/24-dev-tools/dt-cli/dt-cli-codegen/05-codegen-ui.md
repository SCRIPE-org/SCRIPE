# Code Ui Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für codeUi im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für codeUi mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    swagger(["Swagger-Knoten"])
    zod{{"Zod-Knoten"}}
    hook(["Hook-Knoten"])
    view(["View-Knoten"])
    swagger -->|"Generate-Übergang"| zod
    zod -->|"Validate-Übergang"| hook
    hook -->|"Render-Übergang"| view
```

**Interaktive CLI- & Terminal-Simulation**

#### TanStack Query Hook

```bash
$ scripe new-hook Billing useInvoiceStats
SCRIPE Engine: Erfolgreich ausgeführt für [Hook]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### shadcn/ui Component

```bash
$ scripe new-component Billing InvoiceStatusBadge --type view
SCRIPE Engine: Erfolgreich ausgeführt für [Comp]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Vite + TanStack Router Route Page

```bash
$ scripe new-page invoices/manage --permission "Billing.Invoices.Manage"
SCRIPE Engine: Erfolgreich ausgeführt für [Page]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Swagger API Sync

```bash
$ scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
SCRIPE Engine: Erfolgreich ausgeführt für [Sync]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Code Ui Dokumentation

### NewHook-Befehl

Erstellt einen TanStack React Query-Hook (useQuery / useMutation) mit automatischer Cache-Invalidierung und DI-Injektion.

<!-- Syntax & Example -->
```bash
$ scripe new-hook <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-hook Billing useInvoices
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target sub-module directory |
| <name> | string (required) | - | Hook function name (e.g., useInvoices) |
| --dry-run | boolean | false | Preview hook file |

### NewComponent-Befehl

Erstellt eine React-UI-Komponente, die sich strikt an die Primitiven des gemeinsamen Designsystems unter @core/ui/* hält.

<!-- Syntax & Example -->
```bash
$ scripe new-component <module> <name> [-t <type>] [--dry-run]

# Real-world usage:
$ scripe new-component Billing InvoiceTable -t view
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | React component name |
| -t, --type <type> | ui | view | form | card | list | dialog | ui | Component archetype and style preset |
| --dry-run | boolean | false | Preview component file |

### NewPage-Befehl

Erstellt eine Vite + TanStack Router-Routenseite mit PBAC-Berechtigungsprüfungen, Breadcrumbs und responsivem Dashboard-Layout.

<!-- Syntax & Example -->
```bash
$ scripe new-page <route> [--permission <perm>] [--dry-run]

# Real-world usage:
$ scripe new-page billing/invoices/[id] --permission "Invoicing.View"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <route> | string (required) | - | TanStack Router path (e.g. billing/invoices/[id]) |
| --permission <perm> | string | - | PBAC permission to register manually in PAGE_PERMISSIONS |
| --dry-run | boolean | false | Preview the route file |

### NewZod-Befehl

Führt den Enterprise-Befehl NewZod mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe new-zod-schema <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-zod-schema Billing Invoice -p "Title:string:required,Amount:decimal:min(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for Zod schema |
| -p, --properties <props> | string (DSL) | - | Property definitions DSL |
| --dry-run | boolean | false | Preview Zod schema |

### NewZustand-Befehl

Führt den Enterprise-Befehl NewZustand mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe new-zustand-store <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-zustand-store Billing InvoiceSelection
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Store name (e.g., InvoiceSelection) |
| --dry-run | boolean | false | Preview store file |

### NewStorybook-Befehl

Führt den Enterprise-Befehl NewStorybook mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe new-storybook <module> <component> [--dry-run]

# Real-world usage:
$ scripe new-storybook Billing InvoiceCard
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <component> | string (required) | - | Target component name |
| --dry-run | boolean | false | Preview CSF3 story file |

### NewE2e-Befehl

Generiert Playwright-End-to-End-Browsertests zur Überprüfung kritischer Benutzerabläufe über Chromium, Firefox und WebKit.

<!-- Syntax & Example -->
```bash
$ scripe new-e2e-spec <module> <entity> [--route <route>] [--dry-run]

# Real-world usage:
$ scripe new-e2e-spec Billing Invoice --route billing/invoices
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name |
| --route <route> | string | {module}/{entity-kebab} | Frontend page route to target |
| --dry-run | boolean | false | Preview Playwright test spec |

### SyncApi-Befehl

Regeneriert TypeScript-Typen, API-Client-Dienste und Zod-Schemata direkt vom Backend-OpenAPI-Endpunkt.

<!-- Syntax & Example -->
```bash
$ scripe sync-api <url> -m <module> [options]

# Real-world usage:
scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <url> | string (URL, required) | - | Swagger/OpenAPI JSON endpoint URL |
| -m, --module <module> | string (required) | - | Target frontend module name |
| --check | boolean | false | Drift gate: exit 1 if generated files differ from spec (CI) |
| --tag <tags> | string (comma-separated) | - | Only generate clients for specified OpenAPI tags |
| --prune | boolean | false | Delete generated clients whose tag no longer exists in spec |
| --json | boolean | false | Machine-readable change report |
| --dry-run | boolean | false | Preview generated clients without disk mutation |

### Flutter BLoC & Screen-Generatoren (new-bloc, new-screen)

Erzeugt SafeBloc-Zustandstriaden und Flutter-Screens/-Widgets in SCRIPE-Coach-App.

<!-- Flutter BLoC & Screen (SCRIPE-Coach-App) -->
```bash
$ scripe new-bloc <feature> [blocName] [--dry-run]
$ scripe new-screen <feature> [screenName] [--with-bloc] [--with-repository] [--dry-run]

# Real-world usage:
$ scripe new-screen training SessionPlanner --with-bloc --with-repository
```

> [!NOTE]
> **Code Ui Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für codeUi im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

