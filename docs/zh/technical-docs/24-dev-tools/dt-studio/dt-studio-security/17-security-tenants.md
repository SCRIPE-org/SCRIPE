# Sec Tenants 架构指南

SCRIPE 平台生态中关于 secTenants 的完整架构规格、参数参考与运维实战指南。

深入解析 secTenants 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Isolation] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[Pbac] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Tenant 节点"])
    node2(["Roles 节点"])
    node3{{"Perms 节点"}}
    node4(["QueryFilter 节点"])
    node1 -->|"Bind 流转"| node2
    node2 -->|"Authorize 流转"| node3
    node3 -->|"Enforce 流转"| node4
```

## Sec Tenants 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Multi-Tenant Schema Inspector | Inspect Tree | Dedicated Schemas | Displays physical schema separation per module (identity, billing, venue) |
| Tenant Quota Gauges | Inspect Meters | Tier: Enterprise | Visualizes active user counts, storage capacity, and rate limit consumption |
| PBAC Permission Matrix Editor | Toggle Checkbox | Role Mappings | Maps granular permissions (e.g. CanCreateInvoice) to roles in real-time |
| RLS Query Simulator | Run Query Test | Verified | Simulates tenant queries ensuring WHERE TenantId = @TenantId is injected |

### Sec Tenants 架构指南

### Step 1: Sec Tenants 架构指南

SCRIPE 平台生态中关于 secTenants 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: List Provisioned Tenants -->
```bash
scripe tenant list --json
```

### Step 2: Sec Tenants 架构指南

SCRIPE 平台生态中关于 secTenants 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Verify Tenant Isolation & Filters -->
```bash
scripe tenant verify --strict
```

### Step 3: Sec Tenants 架构指南

SCRIPE 平台生态中关于 secTenants 的完整架构规格、参数参考与运维实战指南。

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
> **Sec Tenants 架构指南**
> 
> SCRIPE 平台生态中关于 secTenants 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

