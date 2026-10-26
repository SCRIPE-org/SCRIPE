# Documentación de Tenant Mgmt

Referencia arquitectónica y manual operativo completo para tenantMgmt dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para tenantMgmt, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    req(["Nodo Req"])
    gate{{"Nodo Gate"}}
    filter(["Nodo Filter"])
    db(["Nodo Db"])
    req -->|"Transición Resolve"| gate
    gate -->|"Transición Scope"| filter
    filter -->|"Transición Isolate"| db
```

**Simulación Interactiva de CLI y Terminal**

#### List Tenants

```bash
$ scripe tenant list --active
Motor SCRIPE: Ejecutado exitosamente para [List]. Artefactos generados verificados sin advertencias.
```

#### Verify Isolation

```bash
$ scripe tenant verify --all --leak-check
Motor SCRIPE: Ejecutado exitosamente para [Verify]. Artefactos generados verificados sin advertencias.
```

#### Clone Tenant

```bash
$ scripe tenant clone 8a1e-4bf2 --target staging-demo
Motor SCRIPE: Ejecutado exitosamente para [Clone]. Artefactos generados verificados sin advertencias.
```

#### GDPR DSR Export

```bash
$ scripe tenant export 8a1e-4bf2 --format zip
Motor SCRIPE: Ejecutado exitosamente para [Export]. Artefactos generados verificados sin advertencias.
```

## Documentación de Tenant Mgmt

### Comando TenantList

Ejecuta el comando empresarial TenantList con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe tenant list [--active] [--status <status>] [--json]

# Real-world usage:
$ scripe tenant list --active
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --active | boolean | false | Filter output to currently active, non-suspended tenant accounts |
| --status <status> | string | all | Filter by tenant subscription lifecycle: trial, active, grace, suspended |
| --json | boolean | false | Format tenant metadata and resource allocation stats as JSON |

### Comando TenantVerify

Ejecuta el comando empresarial TenantVerify con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe tenant verify [id] [--all] [--leak-check] [--strict]

# Real-world usage:
$ scripe tenant verify --all --leak-check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [id] | guid | - | Specific tenant ID to verify against cross-tenant isolation predicates |
| --all | boolean | false | Execute cross-tenant leakage matrix check across all tenant databases |
| --leak-check | boolean | true | Inject foreign keys and verify that DbContext query filters block access |
| --strict | boolean | false | Halt build pipeline if any entity query misses HasQueryFilter(TenantId) |

### Comando TenantClone

Ejecuta el comando empresarial TenantClone con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe tenant clone <sourceId> --target <newIdentifier> [--anonymize]

# Real-world usage:
$ scripe tenant clone 8a1e-4bf2 --target staging-demo --anonymize
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <sourceId> | guid (required) | - | Source tenant identifier to clone data from |
| --target <name> | string (required) | - | Identifier name for newly created destination tenant workspace |
| --anonymize | boolean | false | Scramble PII data (names, emails, phone numbers) during copy pass |

### Comando TenantExport

Ejecuta el comando empresarial TenantExport con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe tenant export <id> [--format json|zip] [--out <path>]

# Real-world usage:
$ scripe tenant export 8a1e-4bf2 --format zip --out ./dsr-exports
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <id> | guid (required) | - | Tenant ID to package for GDPR/CCPA data portability compliance |
| --format <fmt> | json | zip | zip | Package format: raw JSON stream or compressed archive |
| --out <path> | string (filepath) | ./exports | Destination folder for exported data archives |

> [!NOTE]
> **Documentación de Tenant Mgmt**
> 
> Referencia arquitectónica y manual operativo completo para tenantMgmt dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

