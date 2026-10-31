# Tenant Mgmt

Comprehensive architectural reference and operational manual for tenantMgmt within the SCRIPE ecosystem.

Deep architectural dive and developer guide for tenantMgmt, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    req(["Req Node"])
    gate{{"Gate Node"}}
    filter(["Filter Node"])
    db(["Db Node"])
    req -->|"Resolve Transition"| gate
    gate -->|"Scope Transition"| filter
    filter -->|"Isolate Transition"| db
```

**Interactive CLI & Terminal Simulation**

#### List Tenants

```bash
$ scripe tenant list --active
SCRIPE Engine: Executed successfully for [List]. Generated artifacts verified with 0 warnings.
```

#### Verify Isolation

```bash
$ scripe tenant verify --all --leak-check
SCRIPE Engine: Executed successfully for [Verify]. Generated artifacts verified with 0 warnings.
```

#### Clone Tenant

```bash
$ scripe tenant clone 8a1e-4bf2 --target staging-demo
SCRIPE Engine: Executed successfully for [Clone]. Generated artifacts verified with 0 warnings.
```

#### GDPR DSR Export

```bash
$ scripe tenant export 8a1e-4bf2 --format zip
SCRIPE Engine: Executed successfully for [Export]. Generated artifacts verified with 0 warnings.
```

## Tenant Mgmt

### TenantList Command

Executes platform operational workflow for TenantList with type-safe parameters, verification gates, and dry-run preview support.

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

### TenantVerify Command

Executes platform operational workflow for TenantVerify with type-safe parameters, verification gates, and dry-run preview support.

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

### TenantClone Command

Executes platform operational workflow for TenantClone with type-safe parameters, verification gates, and dry-run preview support.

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

### TenantExport Command

Executes platform operational workflow for TenantExport with type-safe parameters, verification gates, and dry-run preview support.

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
> **Tenant Mgmt**
> 
> Comprehensive architectural reference and operational manual for tenantMgmt within the SCRIPE ecosystem.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

