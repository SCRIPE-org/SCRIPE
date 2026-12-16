# Documentación de Sec Tenants

Referencia arquitectónica y manual operativo completo para secTenants dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para secTenants, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Isolation]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Pbac]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Tenant"])
    node2(["Nodo Roles"])
    node3{{"Nodo Perms"}}
    node4(["Nodo QueryFilter"])
    node1 -->|"Transición Bind"| node2
    node2 -->|"Transición Authorize"| node3
    node3 -->|"Transición Enforce"| node4
```

## Documentación de Sec Tenants

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Multi-Tenant Schema Inspector | Inspect Tree | Dedicated Schemas | Displays physical schema separation per module (identity, billing, venue) |
| Tenant Quota Gauges | Inspect Meters | Tier: Enterprise | Visualizes active user counts, storage capacity, and rate limit consumption |
| PBAC Permission Matrix Editor | Toggle Checkbox | Role Mappings | Maps granular permissions (e.g. CanCreateInvoice) to roles in real-time |
| RLS Query Simulator | Run Query Test | Verified | Simulates tenant queries ensuring WHERE TenantId = @TenantId is injected |

### Documentación de Sec Tenants

### Step 1: Documentación de Sec Tenants

Referencia arquitectónica y manual operativo completo para secTenants dentro del ecosistema SCRIPE.

<!-- Step 1: List Provisioned Tenants -->
```bash
scripe tenant list --json
```

### Step 2: Documentación de Sec Tenants

Referencia arquitectónica y manual operativo completo para secTenants dentro del ecosistema SCRIPE.

<!-- Step 2: Verify Tenant Isolation & Filters -->
```bash
scripe tenant verify --strict
```

### Step 3: Documentación de Sec Tenants

Referencia arquitectónica y manual operativo completo para secTenants dentro del ecosistema SCRIPE.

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
> **Documentación de Sec Tenants**
> 
> Referencia arquitectónica y manual operativo completo para secTenants dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

