# Sec Tenants Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für secTenants im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für secTenants mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Isolation]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Pbac]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Tenant-Knoten"])
    node2(["Roles-Knoten"])
    node3{{"Perms-Knoten"}}
    node4(["QueryFilter-Knoten"])
    node1 -->|"Bind-Übergang"| node2
    node2 -->|"Authorize-Übergang"| node3
    node3 -->|"Enforce-Übergang"| node4
```

## Sec Tenants Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Multi-Tenant Schema Inspector | Inspect Tree | Dedicated Schemas | Displays physical schema separation per module (identity, billing, venue) |
| Tenant Quota Gauges | Inspect Meters | Tier: Enterprise | Visualizes active user counts, storage capacity, and rate limit consumption |
| PBAC Permission Matrix Editor | Toggle Checkbox | Role Mappings | Maps granular permissions (e.g. CanCreateInvoice) to roles in real-time |
| RLS Query Simulator | Run Query Test | Verified | Simulates tenant queries ensuring WHERE TenantId = @TenantId is injected |

### Sec Tenants Dokumentation

### Step 1: Sec Tenants Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für secTenants im SCRIPE-Ökosystem.

<!-- Step 1: List Provisioned Tenants -->
```bash
scripe tenant list --json
```

### Step 2: Sec Tenants Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für secTenants im SCRIPE-Ökosystem.

<!-- Step 2: Verify Tenant Isolation & Filters -->
```bash
scripe tenant verify --strict
```

### Step 3: Sec Tenants Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für secTenants im SCRIPE-Ökosystem.

<!-- Step 3: Verify Multi-DB RLS & PBAC Permissions -->
```bash
scripe db rls verify --all && scripe permissions audit
```

<!-- Domain/Entities/SECTENANTSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.SECTENANTS.Domain.Entities;

public class SampleSecTenantsEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Sec Tenants Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für secTenants im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

