# Sec Tenants

Comprehensive architectural reference and operational manual for secTenants within the SCRIPE ecosystem.

Deep architectural dive and developer guide for secTenants, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Isolation]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Pbac]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Tenant Node"])
    node2(["Roles Node"])
    node3{{"Perms Node"}}
    node4(["QueryFilter Node"])
    node1 -->|"Bind Transition"| node2
    node2 -->|"Authorize Transition"| node3
    node3 -->|"Enforce Transition"| node4
```

## Sec Tenants

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Multi-Tenant Schema Inspector | Inspect Tree | Dedicated Schemas | Displays physical schema separation per module (identity, billing, venue) |
| Tenant Quota Gauges | Inspect Meters | Tier: Enterprise | Visualizes active user counts, storage capacity, and rate limit consumption |
| PBAC Permission Matrix Editor | Toggle Checkbox | Role Mappings | Maps granular permissions (e.g. CanCreateInvoice) to roles in real-time |
| RLS Query Simulator | Run Query Test | Verified | Simulates tenant queries ensuring WHERE TenantId = @TenantId is injected |

### Sec Tenants

### Step 1: Sec Tenants

Comprehensive architectural reference and operational manual for secTenants within the SCRIPE ecosystem.

<!-- Step 1: Provision New Tenant -->
```bash
scripe tenant provision --name 'Acme Sports'
```

### Step 2: Sec Tenants

Comprehensive architectural reference and operational manual for secTenants within the SCRIPE ecosystem.

<!-- Step 2: Configure Resource Quotas -->
```bash
scripe tenant quota AcmeSports --set users=500
```

### Step 3: Sec Tenants

Comprehensive architectural reference and operational manual for secTenants within the SCRIPE ecosystem.

<!-- Step 3: Apply Tenant Migrations -->
```bash
scripe tenant migrate --all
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
> **Sec Tenants**
> 
> Comprehensive architectural reference and operational manual for secTenants within the SCRIPE ecosystem.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

