# Documentación de Code Ui

Referencia arquitectónica y manual operativo completo para codeUi dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para codeUi, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    swagger(["Nodo Swagger"])
    zod{{"Nodo Zod"}}
    hook(["Nodo Hook"])
    view(["Nodo View"])
    swagger -->|"Transición Generate"| zod
    zod -->|"Transición Validate"| hook
    hook -->|"Transición Render"| view
```

**Simulación Interactiva de CLI y Terminal**

#### TanStack Query Hook

```bash
$ scripe new-hook Billing useInvoiceStats
Motor SCRIPE: Ejecutado exitosamente para [Hook]. Artefactos generados verificados sin advertencias.
```

#### shadcn/ui Component

```bash
$ scripe new-component Billing InvoiceStatusBadge --type view
Motor SCRIPE: Ejecutado exitosamente para [Comp]. Artefactos generados verificados sin advertencias.
```

#### Vite + TanStack Router Route Page

```bash
$ scripe new-page invoices/manage --permission "Billing.Invoices.Manage"
Motor SCRIPE: Ejecutado exitosamente para [Page]. Artefactos generados verificados sin advertencias.
```

#### Swagger API Sync

```bash
$ scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
Motor SCRIPE: Ejecutado exitosamente para [Sync]. Artefactos generados verificados sin advertencias.
```

## Documentación de Code Ui

### Comando NewHook

Genera un hook TanStack React Query (useQuery / useMutation) con invalidación automática de caché e inyección DI.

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

### Comando NewComponent

Genera un componente de interfaz de usuario de React adhiriéndose estrictamente al sistema de diseño en @core/ui/*.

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

### Comando NewPage

Crea una página de ruta Vite + TanStack Router con protección de permisos PBAC, migas de pan y diseño de contenedor adaptable.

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

### Comando NewZod

Ejecuta el comando empresarial NewZod con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando NewZustand

Ejecuta el comando empresarial NewZustand con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando NewStorybook

Ejecuta el comando empresarial NewStorybook con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando NewE2e

Genera pruebas de extremo a extremo de Playwright para verificar flujos de usuario críticos en Chromium, Firefox y WebKit.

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

### Comando SyncApi

Regenera tipos TypeScript, servicios de cliente API y esquemas Zod directamente desde el endpoint OpenAPI del backend.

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

### Generadores Flutter BLoC y Pantallas (new-bloc, new-screen)

Genera tríadas SafeBloc de gestión de estado y pantallas/widgets Flutter en SCRIPE-Coach-App.

<!-- Flutter BLoC & Screen (SCRIPE-Coach-App) -->
```bash
$ scripe new-bloc <feature> [blocName] [--dry-run]
$ scripe new-screen <feature> [screenName] [--with-bloc] [--with-repository] [--dry-run]

# Real-world usage:
$ scripe new-screen training SessionPlanner --with-bloc --with-repository
```

> [!NOTE]
> **Documentación de Code Ui**
> 
> Referencia arquitectónica y manual operativo completo para codeUi dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

