# Code Ui

Generate Vite + TanStack Router MVVM hooks, @core/ui components, PBAC pages, Zod v4 schemas, Zustand v5 stores, Storybook stories, Playwright E2E specs, Flutter BLoCs/screens, and OpenAPI clients.

Deep architectural dive and developer guide for codeUi, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    swagger(["Swagger Node"])
    zod{{"Zod Node"}}
    hook(["Hook Node"])
    view(["View Node"])
    swagger -->|"Generate Transition"| zod
    zod -->|"Validate Transition"| hook
    hook -->|"Render Transition"| view
```

**Interactive CLI & Terminal Simulation**

#### TanStack Query Hook

```bash
$ scripe new-hook Billing useInvoiceStats
SCRIPE Engine: Executed successfully for [Hook]. Generated artifacts verified with 0 warnings.
```

#### shadcn/ui Component

```bash
$ scripe new-component Billing InvoiceStatusBadge --type view
SCRIPE Engine: Executed successfully for [Comp]. Generated artifacts verified with 0 warnings.
```

#### Vite + TanStack Router Route Page

```bash
$ scripe new-page invoices/manage --permission "Billing.Invoices.Manage"
SCRIPE Engine: Executed successfully for [Page]. Generated artifacts verified with 0 warnings.
```

#### Swagger API Sync

```bash
$ scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
SCRIPE Engine: Executed successfully for [Sync]. Generated artifacts verified with 0 warnings.
```

## Code Ui

### NewHook Command

Scaffolds a TanStack React Query hook (useQuery / useMutation) with automatic cache invalidation and DI injection.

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

### NewComponent Command

Scaffolds a React UI component adhering strictly to the shared design system primitives at @core/ui/*.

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

### NewPage Command

Creates Vite + TanStack Router route page with PBAC permission guards, breadcrumbs, and responsive dashboard container layout.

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

### NewZod Command

Executes platform operational workflow for NewZod with type-safe parameters, verification gates, and dry-run preview support.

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

### NewZustand Command

Executes platform operational workflow for NewZustand with type-safe parameters, verification gates, and dry-run preview support.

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

### NewStorybook Command

Executes platform operational workflow for NewStorybook with type-safe parameters, verification gates, and dry-run preview support.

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

### NewE2e Command

Generates Playwright end-to-end browser journey tests verifying critical user flows across Chromium, Firefox, and WebKit.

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

### SyncApi Command

Regenerates TypeScript types, API client services, and Zod schemas directly from the backend OpenAPI endpoint.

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

### Flutter BLoC & Screen Generators (new-bloc, new-screen)

Generate SafeBloc state-management triads and Flutter screens/widgets inside SCRIPE-Coach-App.

<!-- Flutter BLoC & Screen (SCRIPE-Coach-App) -->
```bash
$ scripe new-bloc <feature> [blocName] [--dry-run]
$ scripe new-screen <feature> [screenName] [--with-bloc] [--with-repository] [--dry-run]

# Real-world usage:
$ scripe new-screen training SessionPlanner --with-bloc --with-repository
```

> [!NOTE]
> **Code Ui**
> 
> Generate Vite + TanStack Router MVVM hooks, @core/ui components, PBAC pages, Zod v4 schemas, Zustand v5 stores, Storybook stories, Playwright E2E specs, Flutter BLoCs/screens, and OpenAPI clients.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

