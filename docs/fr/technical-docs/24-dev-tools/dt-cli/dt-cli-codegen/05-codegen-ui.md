# Documentation Code Ui

Référence architecturale et manuel opérationnel complet pour codeUi au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour codeUi, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    swagger(["Nœud Swagger"])
    zod{{"Nœud Zod"}}
    hook(["Nœud Hook"])
    view(["Nœud View"])
    swagger -->|"Transition Generate"| zod
    zod -->|"Transition Validate"| hook
    hook -->|"Transition Render"| view
```

**Simulation Interactive de CLI & Terminal**

#### TanStack Query Hook

```bash
$ scripe new-hook Billing useInvoiceStats
Moteur SCRIPE : Exécution réussie pour [Hook]. Artefacts générés vérifiés avec 0 avertissement.
```

#### shadcn/ui Component

```bash
$ scripe new-component Billing InvoiceStatusBadge --type view
Moteur SCRIPE : Exécution réussie pour [Comp]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Vite + TanStack Router Route Page

```bash
$ scripe new-page invoices/manage --permission "Billing.Invoices.Manage"
Moteur SCRIPE : Exécution réussie pour [Page]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Swagger API Sync

```bash
$ scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
Moteur SCRIPE : Exécution réussie pour [Sync]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Code Ui

### Commande NewHook

Génère un hook TanStack React Query (useQuery / useMutation) avec invalidation automatique du cache et injection DI.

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

### Commande NewComponent

Génère un composant d'interface utilisateur React conforme aux primitives du système de conception partagé sous @core/ui/*.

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

### Commande NewPage

Crée une page de route Vite + TanStack Router avec gardes de permission PBAC, fil d'Ariane et disposition responsive.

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

### Commande NewZod

Exécute la commande d'entreprise NewZod avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande NewZustand

Exécute la commande d'entreprise NewZustand avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande NewStorybook

Exécute la commande d'entreprise NewStorybook avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande NewE2e

Génère des tests de parcours de bout en bout Playwright vérifiant les flux utilisateurs critiques sur Chromium, Firefox et WebKit.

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

### Commande SyncApi

Régénère les types TypeScript, les services clients API et les schémas Zod directement depuis le point de terminaison OpenAPI.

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

### Générateurs Flutter BLoC & Écrans (new-bloc, new-screen)

Génère des triades SafeBloc et des écrans/widgets Flutter dans SCRIPE-Coach-App.

<!-- Flutter BLoC & Screen (SCRIPE-Coach-App) -->
```bash
$ scripe new-bloc <feature> [blocName] [--dry-run]
$ scripe new-screen <feature> [screenName] [--with-bloc] [--with-repository] [--dry-run]

# Real-world usage:
$ scripe new-screen training SessionPlanner --with-bloc --with-repository
```

> [!NOTE]
> **Documentation Code Ui**
> 
> Référence architecturale et manuel opérationnel complet pour codeUi au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

