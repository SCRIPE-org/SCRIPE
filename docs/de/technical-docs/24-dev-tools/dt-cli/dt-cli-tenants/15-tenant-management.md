# Tenant Mgmt Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für tenantMgmt im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für tenantMgmt mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    req(["Req-Knoten"])
    gate{{"Gate-Knoten"}}
    filter(["Filter-Knoten"])
    db(["Db-Knoten"])
    req -->|"Resolve-Übergang"| gate
    gate -->|"Scope-Übergang"| filter
    filter -->|"Isolate-Übergang"| db
```

**Interaktive CLI- & Terminal-Simulation**

#### List Tenants

```bash
$ scripe tenant list --active
SCRIPE Engine: Erfolgreich ausgeführt für [List]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Verify Isolation

```bash
$ scripe tenant verify --all --leak-check
SCRIPE Engine: Erfolgreich ausgeführt für [Verify]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Clone Tenant

```bash
$ scripe tenant clone 8a1e-4bf2 --target staging-demo
SCRIPE Engine: Erfolgreich ausgeführt für [Clone]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### GDPR DSR Export

```bash
$ scripe tenant export 8a1e-4bf2 --format zip
SCRIPE Engine: Erfolgreich ausgeführt für [Export]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Tenant Mgmt Dokumentation

### TenantList-Befehl

Führt den Enterprise-Befehl TenantList mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### TenantVerify-Befehl

Führt den Enterprise-Befehl TenantVerify mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### TenantClone-Befehl

Führt den Enterprise-Befehl TenantClone mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### TenantExport-Befehl

Führt den Enterprise-Befehl TenantExport mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Tenant Mgmt Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für tenantMgmt im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

