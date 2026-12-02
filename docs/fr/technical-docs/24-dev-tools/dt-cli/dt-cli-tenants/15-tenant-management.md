# Documentation Tenant Mgmt

Référence architecturale et manuel opérationnel complet pour tenantMgmt au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour tenantMgmt, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    req(["Nœud Req"])
    gate{{"Nœud Gate"}}
    filter(["Nœud Filter"])
    db(["Nœud Db"])
    req -->|"Transition Resolve"| gate
    gate -->|"Transition Scope"| filter
    filter -->|"Transition Isolate"| db
```

**Simulation Interactive de CLI & Terminal**

#### List Tenants

```bash
$ scripe tenant list --active
Moteur SCRIPE : Exécution réussie pour [List]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Verify Isolation

```bash
$ scripe tenant verify --all --leak-check
Moteur SCRIPE : Exécution réussie pour [Verify]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Clone Tenant

```bash
$ scripe tenant clone 8a1e-4bf2 --target staging-demo
Moteur SCRIPE : Exécution réussie pour [Clone]. Artefacts générés vérifiés avec 0 avertissement.
```

#### GDPR DSR Export

```bash
$ scripe tenant export 8a1e-4bf2 --format zip
Moteur SCRIPE : Exécution réussie pour [Export]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Tenant Mgmt

### Commande TenantList

Exécute la commande d'entreprise TenantList avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande TenantVerify

Exécute la commande d'entreprise TenantVerify avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande TenantClone

Exécute la commande d'entreprise TenantClone avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande TenantExport

Exécute la commande d'entreprise TenantExport avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Tenant Mgmt**
> 
> Référence architecturale et manuel opérationnel complet pour tenantMgmt au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

