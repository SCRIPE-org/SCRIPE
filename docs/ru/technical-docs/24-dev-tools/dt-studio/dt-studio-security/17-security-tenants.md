# Документация Sec Tenants

Полное архитектурное руководство и руководство по эксплуатации для secTenants в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для secTenants с описанием рабочих процессов, параметров и проверок.

**Интерактивная симуляция CLI и терминала**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Движок SCRIPE: Успешно выполнено для [Isolation]. Сгенерированные артефакты проверены без предупреждений.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Движок SCRIPE: Успешно выполнено для [Pbac]. Сгенерированные артефакты проверены без предупреждений.
```

```mermaid
graph TD
    node1(["Узел Tenant"])
    node2(["Узел Roles"])
    node3{{"Узел Perms"}}
    node4(["Узел QueryFilter"])
    node1 -->|"Переход Bind"| node2
    node2 -->|"Переход Authorize"| node3
    node3 -->|"Переход Enforce"| node4
```

## Документация Sec Tenants

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Multi-Tenant Schema Inspector | Inspect Tree | Dedicated Schemas | Displays physical schema separation per module (identity, billing, venue) |
| Tenant Quota Gauges | Inspect Meters | Tier: Enterprise | Visualizes active user counts, storage capacity, and rate limit consumption |
| PBAC Permission Matrix Editor | Toggle Checkbox | Role Mappings | Maps granular permissions (e.g. CanCreateInvoice) to roles in real-time |
| RLS Query Simulator | Run Query Test | Verified | Simulates tenant queries ensuring WHERE TenantId = @TenantId is injected |

### Документация Sec Tenants

### Step 1: Документация Sec Tenants

Полное архитектурное руководство и руководство по эксплуатации для secTenants в экосистеме SCRIPE.

<!-- Step 1: List Provisioned Tenants -->
```bash
scripe tenant list --json
```

### Step 2: Документация Sec Tenants

Полное архитектурное руководство и руководство по эксплуатации для secTenants в экосистеме SCRIPE.

<!-- Step 2: Verify Tenant Isolation & Filters -->
```bash
scripe tenant verify --strict
```

### Step 3: Документация Sec Tenants

Полное архитектурное руководство и руководство по эксплуатации для secTenants в экосистеме SCRIPE.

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
> **Документация Sec Tenants**
> 
> Полное архитектурное руководство и руководство по эксплуатации для secTenants в экосистеме SCRIPE.

---

## See Also

- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

